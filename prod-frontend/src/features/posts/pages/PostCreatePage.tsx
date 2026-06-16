import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import postIcon from "../../../asset/icon/hub/post.svg";
import CommerceSelect, { type CommerceSelectOption } from "../../../components/CommerceSelect";
import FileUploadBox, { splitCsv } from "../../../components/FileUploadBox";
import FormSection from "../../../components/FormSection";
import SiteLayout from "../../../components/SiteLayout";
import { createPost } from "../api/createPost";

const postTypes: CommerceSelectOption[] = [
  { label: "일반", value: "GENERAL" },
  { label: "구매 후기", value: "REVIEW" },
  { label: "질문", value: "QUESTION" },
];

const accessLevelOptions: CommerceSelectOption[] = [
  { label: "공개", value: "PUBLIC" },
  { label: "비공개", value: "PRIVATE" },
];

export default function PostCreatePage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [type, setType] = useState(postTypes[0].value);
  const [accessLevel, setAccessLevel] = useState(accessLevelOptions[0].value);
  const [imageKeys, setImageKeys] = useState("");
  const [pinned, setPinned] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setMessage("");

    try {
      const response = await createPost({
        accessLevel,
        content: content.trim(),
        imageKeyList,
        pinned,
        representativeImageKey: imageKeyList[0],
        title: title.trim(),
        type,
      });
      navigate(response.id ? `/posts/${response.id}` : "/posts/my");
    } catch {
      setMessage("게시글 등록에 실패했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setIsSubmitting(false);
    }
  };
  const imageKeyList = splitCsv(imageKeys);
  const previewTitle = title.trim() || "게시글 제목을 입력해 주세요";
  const previewContent = content.trim() || "본문을 입력하면 게시글 요약에 반영됩니다.";
  const selectedPostType = postTypes.find((option) => option.value === type)?.label ?? type;
  const selectedAccessLevel = accessLevelOptions.find((option) => option.value === accessLevel)?.label ?? accessLevel;

  return (
    <SiteLayout>
      <section className="promotion-create-page post-create-page" aria-labelledby="post-create-page-title">
        <header className="promotion-create-header">
          <div>
            <p>게시글 &gt; 새 게시글 작성</p>
            <div className="promotion-create-title-row">
              <h1 id="post-create-page-title">새 게시글 작성</h1>
            </div>
          </div>
        </header>

        <form className="promotion-create-layout" onSubmit={handleSubmit}>
          <div className="promotion-create-fields">
            <FormSection number={1} title="기본 정보">
              <label className="promotion-create-field">
                <span>게시글 제목 <b>*</b></span>
                <div className="promotion-create-input-count">
                  <input required maxLength={100} type="text" value={title} onChange={(event) => setTitle(event.target.value)} />
                  <small>{title.length} / 100</small>
                </div>
              </label>
              <div className="product-form-two-column">
                <label>
                  <span>게시글 유형</span>
                  <CommerceSelect ariaLabel="게시글 유형" options={postTypes} value={type} onChange={setType} />
                </label>
                <label>
                  <span>공개 범위</span>
                  <CommerceSelect ariaLabel="공개 범위" options={accessLevelOptions} value={accessLevel} onChange={setAccessLevel} />
                </label>
              </div>
              <label className="post-create-checkbox">
                <input type="checkbox" checked={pinned} onChange={(event) => setPinned(event.target.checked)} />
                <span>상단 고정</span>
              </label>
            </FormSection>

            <FormSection number={2} title="이미지">
              <div className="product-form-upload-grid post-create-upload-grid">
                <FileUploadBox
                  accept="image/png,image/jpeg,image/webp"
                  emptyText="PNG, JPG, WEBP 파일을 선택하세요."
                  files={imageKeys}
                  label="게시글 이미지"
                  onFilesChange={setImageKeys}
                />
              </div>
              <div className="promotion-create-product-preview">
                <img src={postIcon} alt="" aria-hidden="true" />
                <div>
                  <strong>{imageKeyList[0] || "이미지 파일을 업로드해 주세요"}</strong>
                  <span>{imageKeyList.length ? `${imageKeyList.length}개 이미지가 선택되었습니다.` : "게시글 대표 이미지와 본문 이미지를 선택할 수 있습니다."}</span>
                </div>
                <span className="promotion-create-selected-count">{imageKeyList.length ? `${imageKeyList.length}개` : "선택 전"}</span>
              </div>
            </FormSection>

            <FormSection number={3} title="본문">
              <label className="promotion-create-field">
                <span>게시글 내용 <b>*</b></span>
                <div className="promotion-create-input-count">
                  <textarea required maxLength={5000} rows={10} value={content} onChange={(event) => setContent(event.target.value)} />
                  <small>{content.length} / 5000</small>
                </div>
              </label>
            </FormSection>
          </div>

          <aside className="promotion-create-sidebar">
            <section className="promotion-create-preview">
              <h2>게시글 요약</h2>
              <div className="product-form-preview-visual post-create-preview-visual">
                <img src={postIcon} alt="" aria-hidden="true" />
                <strong>{previewTitle}</strong>
                <span>{selectedPostType}</span>
              </div>
              <dl>
                <div><dt>제목</dt><dd>{previewTitle}</dd></div>
                <div><dt>유형</dt><dd>{selectedPostType}</dd></div>
                <div><dt>공개 범위</dt><dd>{selectedAccessLevel}</dd></div>
                <div><dt>대표 이미지</dt><dd>{imageKeyList[0] || "입력 전"}</dd></div>
                <div><dt>첨부 이미지</dt><dd>{imageKeyList.length ? `${imageKeyList.length}개` : "입력 전"}</dd></div>
                <div><dt>상단 고정</dt><dd>{pinned ? "사용" : "미사용"}</dd></div>
              </dl>
              <p className="promotion-create-notice">{previewContent}</p>
            </section>
            <button className="promotion-create-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "등록 중" : "등록"}
            </button>
            <Link className="product-form-secondary-action" to="/posts">취소</Link>
            {message ? (
              <p className="promotion-form-message" role="status">
                {message}
              </p>
            ) : null}
          </aside>
        </form>
      </section>
    </SiteLayout>
  );
}
