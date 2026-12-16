import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { fileURLToPath } from "node:url";

const result = await build({ entryPoints: [fileURLToPath(new URL("./chatHistory.ts", import.meta.url))], bundle: true,
  write: false, format: "esm", platform: "node" });
const { chatHistoryKey, readChatHistory, saveChatHistory } = await import(
  `data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString("base64")}`);
const response = { answer: "주문 내역을 확인해 주세요.", kind: "GUIDE", products: [], sources: ["이용 안내"] };
const storage = () => {
  const values = new Map();
  return { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
};

test("restores completed replies and keeps account histories separate", () => {
  const store = storage();
  const turns = [{ id: "1", question: "주문 어디서 봐요?", response, waiting: false }];
  saveChatHistory(chatHistoryKey("a"), turns, store);
  assert.deepEqual(readChatHistory(chatHistoryKey("a"), store), turns);
  assert.deepEqual(readChatHistory(chatHistoryKey("b"), store), []);
});

test("interrupted requests can be retried without an endless loading indicator", () => {
  const store = storage();
  saveChatHistory("history", [{ id: "1", question: "문의", waiting: true }], store);
  const [turn] = readChatHistory("history", store);
  assert.equal(turn.waiting, false);
  assert.match(turn.error, /다시/);
});

test("retains only the most recent 100 turns and can clear them", () => {
  const store = storage();
  saveChatHistory("history", Array.from({ length: 105 }, (_, id) => ({ id: String(id), question: "문의", response, waiting: false })), store);
  assert.equal(readChatHistory("history", store).length, 100);
  assert.equal(readChatHistory("history", store)[0].id, "5");
  saveChatHistory("history", [], store);
  assert.deepEqual(readChatHistory("history", store), []);
});

test("invalid storage and catalog responses are not restored into support chat", () => {
  const store = storage();
  store.setItem("history", "invalid json");
  assert.deepEqual(readChatHistory("history", store), []);
  store.setItem("history", JSON.stringify([{ id: "1", question: "안녕", response: { ...response, kind: "CATALOG" }, waiting: false }]));
  assert.deepEqual(readChatHistory("history", store), []);
  const blocked = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); } };
  assert.deepEqual(readChatHistory("history", blocked), []);
  assert.doesNotThrow(() => saveChatHistory("history", [], blocked));
});


test("recommendation histories restore product cards and remain separate from support", () => {
  const store = storage();
  const product = { id: "p1", sourceType: "PRODUCT", title: "후드", price: "12000", thumbnailImageKey: "", detailPath: "/products/p1", category: "HOODIE", tags: ["CUTE"], colors: [], sizes: [] };
  const turns = [{ id: "r1", question: "귀여운 후드", response: { answer: "추천", kind: "CATALOG", products: [product], sources: [] }, waiting: false, nextCursor: "next+/=" }];
  const key = chatHistoryKey("a", "recommendation");
  assert.notEqual(key, chatHistoryKey("a"));
  saveChatHistory(key, turns, store);
  assert.deepEqual(readChatHistory(key, store, "recommendation"), turns);
  assert.deepEqual(readChatHistory(key, store), []);
  assert.deepEqual(readChatHistory(chatHistoryKey("a"), store), []);
  store.setItem(key, JSON.stringify([{ ...turns[0], response: { ...turns[0].response, products: [{}] } }]));
  assert.deepEqual(readChatHistory(key, store, "recommendation"), []);
});

test("structured recommendation filters survive reload for next-page requests", () => {
  const store = storage();
  const recommendation = { name: "고양이", description: "큐트한", type: "mememoji", category: "DIGITAL", tags: ["CUTE"] };
  const turns = [{ id: "structured", question: "조건", recommendation, waiting: false, nextCursor: "same+/=",
    response: { answer: "추천", kind: "CATALOG", products: [], sources: [] } }];
  saveChatHistory("history", turns, store);
  assert.deepEqual(readChatHistory("history", store, "recommendation"), turns);
  store.setItem("history", JSON.stringify([{ ...turns[0], recommendation: { ...recommendation, type: "unknown" } }]));
  assert.deepEqual(readChatHistory("history", store, "recommendation"), []);
});
