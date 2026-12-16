import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useLocation, useParams, useSearchParams } from "react-router-dom";
import HeaderModal from "../../../components/header/HeaderModal";
import SiteLayout from "../../../components/SiteLayout";
import { useAuth } from "../../auth/hooks/useAuth";
import {
  getCustomEmojiResourceDetail,
  replacePrimaryEmojiImage,
  type MyEmojiPackDetail,
} from "../api/getMyEmojiPacks";

export default function MemeEmojiPackPage() {
  const { packId } = useParams();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const { authStatus, authorize } = useAuth();
  const [pack, setPack] = useState<MyEmojiPackDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isPrimaryPreviewOpen, setIsPrimaryPreviewOpen] = useState(false);
  const [isPrimaryReplaceOpen, setIsPrimaryReplaceOpen] = useState(false);
  const [selectedReplacementId, setSelectedReplacementId] = useState("");
  const [isReplacing, setIsReplacing] = useState(false);
  const [message, setMessage] = useState("");
  const resourceType = searchParams.get("type") === "meme-emoji" ? "meme-emoji" : "emoji";

  useEffect(() => {
    if (authStatus !== "authenticated" || !packId) return;

    setIsLoading(true);
    setMessage("");
    void authorize((accessToken) => getCustomEmojiResourceDetail(accessToken, resourceType, packId))
      .then(setPack)
      .catch(() => setMessage("이모지 정보를 불러오지 못했습니다."))
      .finally(() => setIsLoading(false));
  }, [authStatus, authorize, packId, resourceType]);

  const primaryImage = useMemo(() => pack?.images.find((image) => image.primary) ?? null, [pack]);
  const replacementCandidates = useMemo(
    () => pack?.images.filter((image) => !image.primary) ?? [],
    [pack],
  );

  const openPrimaryReplace = () => {
    setIsMenuOpen(false);
    setSelectedReplacementId(replacementCandidates[0]?.id ?? "");
    setIsPrimaryReplaceOpen(true);
  };

  const submitPrimaryReplace = async () => {
    if (!pack || !primaryImage || !selectedReplacementId) return;
    setIsReplacing(true);
    try {
      const result = await authorize((accessToken) => replacePrimaryEmojiImage(
        accessToken,
        pack.id,
        primaryImage.id,
        selectedReplacementId,
      ));
      setPack((current) => current ? {
        ...current,
        images: current.images.map((image) => ({ ...image, primary: image.id === result.primaryImageId })),
      } : current);
      setIsPrimaryReplaceOpen(false);
    } finally {
      setIsReplacing(false);
    }
  };

  if (authStatus === "checking") return <p role="status">로그인 상태를 확인하고 있습니다.</p>;
  if (authStatus === "guest") return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  return (
    <SiteLayout>
      <section className="my-meme-page" aria-labelledby="meme-pack-title">
        <header className="my-meme-header">
          <span aria-hidden="true" />
          <h1 id="meme-pack-title">팩 전체 보기</h1>
          <div className="my-meme-header-menu">
            <button
              className="my-meme-header-more"
              type="button"
              aria-label="팩 관리 메뉴"
              aria-expanded={isMenuOpen}
              onClick={() => setIsMenuOpen((open) => !open)}
            >•••</button>
            {isMenuOpen ? (
              <div className="my-meme-dropdown" role="menu">
                <button type="button" role="menuitem" onClick={() => { setIsMenuOpen(false); setIsPrimaryPreviewOpen(true); }}>대표 이미지 보기</button>
                <button type="button" role="menuitem" onClick={openPrimaryReplace} disabled={resourceType !== "emoji" || !replacementCandidates.length}>대표 이미지 수정하기</button>
                <Link role="menuitem" to={`/custom-emojis/my/${packId}/refund?name=${encodeURIComponent(pack?.name ?? "이모지 팩")}`}>환불하기</Link>
                <button type="button" role="menuitem" onClick={() => { setIsMenuOpen(false); setMessage("삭제 기능은 준비 중입니다."); }}>삭제</button>
              </div>
            ) : null}
          </div>
        </header>

        {isLoading ? <p className="products-status" role="status">이모지 정보를 불러오는 중입니다.</p> : null}
        {message ? <p className="promotion-form-message" role="alert">{message}</p> : null}
        {pack ? (
          <>
            <section className="my-meme-summary" aria-label="이모지 정보">
              <div>
                <span>{resourceType === "emoji" ? "이모지 팩" : "밈모지 팩"}</span>
                <strong>{pack.name}</strong>
                <p>{pack.description || "등록된 설명이 없습니다."}</p>
              </div>
            </section>
            <ul className="my-meme-grid">
              {pack.images.map((image) => (
                <li key={image.id}>
                  {image.url ? <img src={image.url} alt={image.originalFilename || pack.name} /> : <span className="my-meme-image-placeholder">이미지 없음</span>}
                  <strong>{image.primary ? "대표 이미지" : image.originalFilename || "이모지 이미지"}</strong>
                  <time>{image.status || "-"}</time>
                </li>
              ))}
              {!pack.images.length ? <li className="my-meme-empty">등록된 이미지가 없습니다.</li> : null}
            </ul>
          </>
        ) : null}
      </section>

      {isPrimaryPreviewOpen ? (
        <HeaderModal className="emoji-primary-image-modal" labelledBy="emoji-primary-preview-title" onClose={() => setIsPrimaryPreviewOpen(false)}>
          <header className="header-modal-header">
            <h2 id="emoji-primary-preview-title">대표 이미지</h2>
            <button type="button" onClick={() => setIsPrimaryPreviewOpen(false)} aria-label="닫기">×</button>
          </header>
          <div className="emoji-primary-image-modal-content">
            {primaryImage?.url ? <img src={primaryImage.url} alt={`${pack?.name ?? "이모지"} 대표 이미지`} /> : <p>대표 이미지가 없습니다.</p>}
            <strong>{primaryImage?.originalFilename || pack?.name}</strong>
          </div>
        </HeaderModal>
      ) : null}

      {isPrimaryReplaceOpen ? (
        <HeaderModal className="emoji-primary-image-modal" labelledBy="emoji-primary-replace-title" onClose={() => !isReplacing && setIsPrimaryReplaceOpen(false)}>
          <header className="header-modal-header">
            <h2 id="emoji-primary-replace-title">대표 이미지 수정</h2>
            <button type="button" disabled={isReplacing} onClick={() => setIsPrimaryReplaceOpen(false)} aria-label="닫기">×</button>
          </header>
          <div className="emoji-primary-image-modal-content">
            <p>새 대표 이미지로 사용할 이모지를 선택해 주세요.</p>
            <div className="emoji-primary-image-options">
              {replacementCandidates.map((image) => (
                <label className={selectedReplacementId === image.id ? "is-selected" : ""} key={image.id}>
                  <input type="radio" name="primary-image" value={image.id} checked={selectedReplacementId === image.id} onChange={() => setSelectedReplacementId(image.id)} />
                  {image.url ? <img src={image.url} alt={image.originalFilename || "이모지 이미지"} /> : <span>이미지 없음</span>}
                  <small>{image.originalFilename || "이모지 이미지"}</small>
                </label>
              ))}
            </div>
            <button className="emoji-primary-image-submit" type="button" disabled={!selectedReplacementId || isReplacing} onClick={() => void submitPrimaryReplace()}>
              {isReplacing ? "수정 중..." : "대표 이미지로 변경"}
            </button>
          </div>
        </HeaderModal>
      ) : null}
    </SiteLayout>
  );
}
