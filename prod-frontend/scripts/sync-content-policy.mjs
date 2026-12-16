import { readFile, writeFile } from "node:fs/promises";

const source = new URL("../../../multi-module-project/common/utils/src/main/resources/content/profanity-tokens.txt", import.meta.url);
const target = new URL("../src/constants/profanityTokens.json", import.meta.url);
const tokens = (await readFile(source, "utf8")).split(/\r?\n/)
  .map((line) => line.trim()).filter((line) => line && !line.startsWith("#"));
const generated = `${JSON.stringify(tokens, null, 2)}\n`;
if (process.argv.includes("--check")) {
  if (await readFile(target, "utf8") !== generated) {
    throw new Error("금칙어 사전이 다릅니다. node scripts/sync-content-policy.mjs를 실행하세요.");
  }
  console.log("프론트·백엔드 금칙어 사전 일치");
} else {
  await writeFile(target, generated, "utf8");
  console.log(`금칙어 ${tokens.length}개 동기화`);
}
