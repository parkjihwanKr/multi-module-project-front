import assert from "node:assert/strict";
import test from "node:test";
import { build } from "esbuild";
import { fileURLToPath } from "node:url";

const bundle = await build({
  entryPoints: [fileURLToPath(new URL("./uploadProductDraftFiles.ts", import.meta.url))],
  bundle: true, write: false, platform: "node", format: "esm",
  plugins: [{ name: "upload-fixtures", setup(builder) {
    builder.onResolve({ filter: /presignUploads$|resizeSquareImages$/ }, ({ path }) => ({ path, namespace: "fixture" }));
    builder.onLoad({ filter: /.*/, namespace: "fixture" }, ({ path }) => ({ contents:
      path.endsWith("presignUploads") ? `
        export async function presignUploads(token, request) {
          globalThis.draftUploadEvents.push({ type: "presign", request });
          return request.files.map(() => ({}));
        }
        export async function uploadPresignedFile() {
          globalThis.draftUploadEvents.push({ type: "upload" });
        }
      ` : `
        export async function resizeSquareImages(files) {
          globalThis.draftUploadEvents.push({ type: "resize" });
          return files;
        }
      ` }));
  } }],
});
const { uploadEmojiDraftFiles, uploadProductDraftFiles } = await import(
  `data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString("base64")}`
);
const file = { name: "draft.png", type: "image/png", size: 12 };
const archive = { name: "emoji.zip", type: "application/x-zip-compressed", size: 120 };
const workflow = {
  name: "이모지-1", description: "이모지-1 테스트 설명입니다",
  isDerivative: false, price: "199", searchable: true, tags: ["CUTE"],
  saleStartAt: "2026-10-28T00:00:00Z", saleEndAt: "2026-10-28T23:59:59Z",
};

test("product and emoji drafts reject invalid text before resizing, presigning or uploading", async () => {
  globalThis.draftUploadEvents = [];
  try {
    const invalidInputs = [
      { name: "이모지.1" },
      { description: "이모지-1 테스트 설명입니다?" },
      { name: "씨-발" },
      { description: "숨은\u200b문자" },
    ];
    for (const invalid of invalidInputs) {
      const input = { ...workflow, ...invalid };
      await assert.rejects(() => uploadEmojiDraftFiles("token", input, file, archive), /문자|비속어/);
      await assert.rejects(() => uploadProductDraftFiles("token", {
        ...input, productId: "product-1", productTags: ["CUTE"], isCertificateVisible: false,
      }, [file], [file], []), /문자|비속어/);
    }
    assert.deepEqual(globalThis.draftUploadEvents, []);
  } finally {
    delete globalThis.draftUploadEvents;
  }
});

test("valid emoji text and allowed description symbols are preserved in the workflow", async () => {
  globalThis.draftUploadEvents = [];
  try {
    const input = { ...workflow, name: "이모지-1 (테스트)", description: "이모지-1 (테스트), 설명입니다. 좋아요!\n100% / 30℃" };
    await assert.rejects(() => uploadEmojiDraftFiles("token", input, file, file), /ZIP/);
    assert.deepEqual(globalThis.draftUploadEvents, []);
    await uploadEmojiDraftFiles("token", input, file, archive);
    const events = globalThis.draftUploadEvents;
    const request = events.find(event => event.type === "presign").request;
    assert.equal(request.workflowType, "EMOJI_DRAFT_CREATE");
    const payload = JSON.parse(request.workflowPayload);
    assert.equal(payload.name, input.name);
    assert.equal(payload.description, input.description);
    assert.deepEqual(request.files.map(({ type }) => type), ["emoji-draft-image", "emoji-image-archive"]);
    assert.equal(request.files[1].mimeType, "application/zip");
    assert.equal(payload.coverImageClientFileId, request.files[0].clientFileId);
    assert.equal(payload.archiveClientFileId, request.files[1].clientFileId);
    assert.equal(events.filter(event => event.type === "upload").length, 2);
  } finally {
    delete globalThis.draftUploadEvents;
  }
});
