import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const result = await build({
  stdin: { contents: `import React from "react"; import { renderToStaticMarkup } from "react-dom/server";
    import AnswerText from "./ChatbotAnswerText";
    export const render = (text) => renderToStaticMarkup(React.createElement(AnswerText, { text }));`,
    resolveDir: fileURLToPath(new URL(".", import.meta.url)), loader: "tsx" },
  bundle: true, write: false, format: "esm", platform: "node", jsx: "automatic",
});
globalThis.require = createRequire(import.meta.url);
const { render } = await import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString("base64")}`);

test("renders separate paragraphs and readable numbered steps with inline emphasis", () => {
  const html = render("프로모션 준비 방법이에요.\n\n1. **대상 상품**을 확인해 주세요.\n2. 기간을 선택해 주세요.\n\n최종 금액을 확인하세요.");
  assert.match(html, /<p>프로모션 준비 방법이에요\.<\/p><ol start="1">/);
  assert.match(html, /<li><strong>대상 상품<\/strong>을 확인해 주세요\.<\/li>/);
  assert.equal((html.match(/<li>/g) ?? []).length, 2);
  assert.doesNotMatch(html, /\*\*/);
});

test("formats previously saved answers with flattened numbered headings", () => {
  const html = render("준비 사항입니다: 1. **상품 확인**: 내 상품 확인. 2. **기간 확인**: 판매 기간 확인. 3. **비용 확인**: 금액 확인.");
  assert.equal((html.match(/<li>/g) ?? []).length, 3);
  assert.match(html, /<strong>기간 확인<\/strong>/);
});

test("preserves decimals and renders bullet lists and paths", () => {
  const html = render("비율은 1.5입니다.\n\n- **로그인**하기\n- `/login`에서 확인하기");
  assert.match(html, /비율은 1\.5입니다/);
  assert.match(html, /<ul><li><strong>로그인<\/strong>하기<\/li>/);
  assert.match(html, /<code>\/login<\/code>/);
});

test("escapes model HTML instead of creating executable elements or links", () => {
  const html = render('<script>alert(1)</script>\n\n**<img src=x onerror=alert(1)>**\n\n[링크](javascript:alert(1))');
  assert.doesNotMatch(html, /<script|<img|<a /);
  assert.match(html, /&lt;script&gt;/);
  assert.match(html, /<strong>&lt;img/);
});
