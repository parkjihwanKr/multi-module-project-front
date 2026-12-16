import assert from "node:assert/strict";
import { test } from "node:test";
import { build } from "esbuild";
import { fileURLToPath } from "node:url";

const bundle = await build({
  entryPoints: [fileURLToPath(new URL("./contentTextPolicy.ts", import.meta.url))],
  bundle: true, write: false, platform: "node", format: "esm",
});
const policy = await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString("base64")}`);

test("title whitelist preserves valid Unicode and every allowed symbol", () => {
  for (const value of ["고양이 티셔츠 (화이트), [세트]-_ / 2", "한글 English 日本語 123", "e\u0301"]) {
    assert.equal(policy.validateContentText(value, "이름"), null);
  }
});

test("descriptions accept sentence punctuation and preserve existing allowed symbols", () => {
  assert.equal(policy.validateContentText("이모지 (테스트), 설명입니다. 좋아요! 면 100%\n30°C 이하\r\n-5℃ / 86℉", "설명", true), null);
  for (const extra of [".", "!", "\n", "\r", "%", "°", "℃", "℉"]) {
    assert.ok(policy.validateContentText(`제목${extra}`, "제목"));
  }
});

test("unlisted punctuation, injection markup and invisible characters are rejected", () => {
  for (const value of ["a+b", "name#", "a:b", "a;b", "a&b", "a=b",
    "<script>alert(1)</script>", "' OR 1=1 --", 'a"b', "a\\b", "a\tb", "a\u0000b",
    "a\u200bb", "a\u200db", "a\ufeffb", "a\ufe0fb", "\u3164", "상품🐱", "＜script＞", "name\u00a0text"]) {
    assert.match(policy.validateContentText(value, "이름"), /해당 특수 문자는 입력이 제한되는 문자입니다\./, value);
    assert.match(policy.validateContentText(value, "설명", true), /해당 특수 문자는 입력이 제한되는 문자입니다\./, value);
  }
});

test("profanity and allowed-separator evasions are rejected before submission", () => {
  for (const value of ["씨발", "씨-발", "병_신", "개/새끼", "ㅅㅂ", "F U C K", "f00bar", "sh1t"]) {
    assert.match(policy.validateDraftContent(value, "설명"), /비속어/);
    assert.match(policy.validateContentText(value, "요청 사항", true), /비속어/);
  }
});

test("emoji catalog description from the failed outbox is now allowed without changing the input", () => {
  const description = "이모지-1 테스트 설명입니다.";
  assert.equal(policy.validateDraftContent("이모지-1", description, "이모지명"), null);
  assert.equal(description, "이모지-1 테스트 설명입니다.");
  assert.equal(policy.validateDraftContent("이모지-1", "이모지-1 테스트 설명입니다", "이모지명"), null);
});
