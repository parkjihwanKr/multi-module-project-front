import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { fileURLToPath } from "node:url";

const result = await build({ entryPoints: [fileURLToPath(new URL("./chatbotApi.ts", import.meta.url))],
  bundle: true, write: false, format: "esm", platform: "node",
  plugins: [{ name: "support-api-contract", setup(builder) {
    builder.onResolve({ filter: /StandardResponseErrorModal|HttpError|authConfig|standardResponse|authConstants$/ },
      ({ path }) => ({ path, namespace: "stub" }));
    builder.onLoad({ filter: /.*/, namespace: "stub" }, ({ path }) => ({ contents:
      path.endsWith("authConfig") ? 'export const API_GATEWAY = "https://support-api.invalid";'
      : path.endsWith("authConstants") ? 'export const REQUEST_CREDENTIALS = { INCLUDE: "include" };'
      : path.endsWith("standardResponse") ? 'export async function readStandardResponse(r) { if (!r.ok) throw new Error("failed"); return (await r.json()).data; }'
      : path.endsWith("HttpError") ? 'export class HttpError extends Error {}'
      : 'export function showStandardResponseError() {}' }));
  } }] });
const { createSupportChatbotMessage } = await import(
  `data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString("base64")}`);

test("support conversation uses the backend GUIDE contract without product filters", async () => {
  const original = globalThis.fetch;
  const answer = { answer: "이용 안내", kind: "GUIDE", products: [], sources: [] };
  try {
    globalThis.fetch = async (url, options) => {
      assert.equal(url.pathname, "/v1/chatbots/support/messages");
      assert.equal(options.method, "POST");
      assert.deepEqual(JSON.parse(options.body), { message: "안녕", mode: "GUIDE" });
      return Response.json({ data: answer });
    };
    assert.deepEqual(await createSupportChatbotMessage("안녕"), answer);
    globalThis.fetch = async () => Response.json({ data: { ...answer, kind: "CATALOG" } });
    await assert.rejects(() => createSupportChatbotMessage("안녕"));
    globalThis.fetch = async () => Response.json({ data: { ...answer, products: [{ id: "unrelated" }] } });
    await assert.rejects(() => createSupportChatbotMessage("안녕"));
  } finally { globalThis.fetch = original; }
});
