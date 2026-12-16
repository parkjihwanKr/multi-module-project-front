import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { fileURLToPath } from "node:url";

const result = await build({
  stdin: { contents: `import React from "react"; import { renderToStaticMarkup } from "react-dom/server";
    import Conversation from "./ChatbotConversation";
    export function render(mode) { return renderToStaticMarkup(React.createElement(Conversation, { historyKey: "test", active: false, mode, onNavigate() {} })); }`,
    resolveDir: fileURLToPath(new URL(".", import.meta.url)), loader: "tsx" },
  bundle: true, write: false, format: "esm", platform: "node", jsx: "automatic",
  loader: { ".svg": "dataurl" }, define: { "import.meta.env": "{}" },
  plugins: [{ name: "conversation-api", setup(builder) {
    builder.onResolve({ filter: /api\/(chatbotApi|recommendProducts)$/ }, ({ path }) => ({ path, namespace: "stub" }));
    builder.onLoad({ filter: /.*/, namespace: "stub" }, () => ({ contents: "export async function createSupportChatbotMessage() { throw new Error('unexpected request'); } export async function recommendProducts() { throw new Error('unexpected request'); }" }));
  } }],
});
// Node builtins used by the server renderer resolve through the local module context.
const { createRequire } = await import("node:module");
globalThis.require = createRequire(import.meta.url);
const { render } = await import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString("base64")}`);

test("support welcome includes history notice and keeps the support composer without clear control", () => {
  const html = render("support");
  assert.match(html, /로그인, 구매 절차/);
  assert.match(html, /이 탭은 최근 100개까지 보관돼요/);
  assert.match(html, /고객센터에 궁금한 내용을 입력해 주세요/);
  assert.doesNotMatch(html, /대화 지우기/);
});

test("recommendation welcome and composer describe product intent", () => {
  const html = render("recommendation");
  assert.match(html, /상품명·설명·카테고리·태그/);
  assert.match(html, /찾고 싶은 상품의 특징이나 용도/);
  assert.match(html, /이 탭은 최근 100개까지 보관돼요/);
  assert.doesNotMatch(html, /대화 지우기/);
});
