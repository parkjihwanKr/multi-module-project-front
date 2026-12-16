import { useEffect, useState } from "react";
import HeaderModal from "../../../components/header/HeaderModal";
import { useAuth } from "../../auth/hooks/useAuth";
import { commerceCatalogApi } from "../../products/api/commerceCatalogApi";
import { EMOJI_INFO_MODAL_TITLE } from "../constants/memeEmojiResourcePanel";
import type { EmojiItem } from "../types";
import { getEmojiInfoImages, getEmojiInfoImageUrl } from "../utils/emojiInfo";

type EmojiInfoModalProps = {
  emoji: EmojiItem;
  onClose: () => void;
};

type CommerceCatalogItem = {
  id?: string | null;
  sourceId?: string | null;
  name?: string | null;
  description?: string | null;
  status?: string | null;
  ownerNickname?: string | null;
  thumbnailImageKey?: string | null;
  imageKeyList?: string[] | null;
  certificatesToString?: string[] | null;
};

export default function EmojiInfoModal({ emoji, onClose }: EmojiInfoModalProps) {
  const { authorize } = useAuth();
  const [catalogItem, setCatalogItem] = useState<CommerceCatalogItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasLoadError, setHasLoadError] = useState(false);
  const detailEmoji: EmojiItem = {
    ...emoji,
    id: catalogItem?.sourceId || emoji.id,
    label: catalogItem?.name?.trim() || emoji.label,
    description: catalogItem?.description?.trim() || emoji.description,
    entitlementStatus: catalogItem?.status || emoji.entitlementStatus,
    ownerNickname: catalogItem?.ownerNickname?.trim() || emoji.ownerNickname,
    coverImageKey: catalogItem?.thumbnailImageKey || emoji.coverImageKey,
    imageKeys: catalogItem?.imageKeyList ?? emoji.imageKeys,
  };
  const { additionalImageKeys, coverImageKey, coverImageUrl } = getEmojiInfoImages(detailEmoji);
  const emojiImageKeys = [...new Set([coverImageKey, ...additionalImageKeys].filter((imageKey): imageKey is string => Boolean(imageKey)))];

  useEffect(() => {
    let isActive = true;

    setIsLoading(true);
    setHasLoadError(false);
    void authorize((accessToken) => commerceCatalogApi.getItem<CommerceCatalogItem>(accessToken, `EMOJI#${emoji.id}`))
      .then((item) => {
        if (isActive) setCatalogItem(item);
      })
      .catch(() => {
        if (isActive) setHasLoadError(true);
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [authorize, emoji.id]);

  return (
    <HeaderModal className="meme-emoji-emoji-info-modal" labelledBy="emoji-preview-title" onClose={onClose}>
      <header className="header-modal-header">
        <h2 id="emoji-preview-title">{EMOJI_INFO_MODAL_TITLE}</h2>
        <button type="button" aria-label="닫기" onClick={onClose}>×</button>
      </header>
      <div className="meme-emoji-emoji-info-modal-content">
        <section className="meme-emoji-emoji-summary" aria-label="이모지 기본 정보">
          <div className="meme-emoji-emoji-preview-panel">
            <div className="meme-emoji-emoji-cover">
              {coverImageUrl ? <img src={coverImageUrl} alt={`${detailEmoji.label} 대표 이미지`} /> : <span>{detailEmoji.symbol}</span>}
            </div>
            <p className="meme-emoji-emoji-status"><span aria-hidden="true" />{toEntitlementStatus(detailEmoji.entitlementStatus)}</p>
          </div>
          <div className="meme-emoji-emoji-details">
            <h3>{detailEmoji.label}</h3>
            <p>{detailEmoji.description || "내가 보유한 커스텀 이모지입니다."}</p>
            <dl>
              <div><dt>이모지 ID</dt><dd>{detailEmoji.id}</dd></div>
              <div><dt>권한 상태</dt><dd>{toEntitlementStatus(detailEmoji.entitlementStatus)}</dd></div>
              <div><dt>제작자</dt><dd>{detailEmoji.ownerNickname || "정보 없음"}</dd></div>
              <div><dt>이미지 수</dt><dd>{detailEmoji.imageKeys.length}개</dd></div>
              <div><dt>구매일</dt><dd>{detailEmoji.purchasedAt || "정보 없음"}</dd></div>
            </dl>
          </div>
        </section>

        {isLoading ? <p className="meme-emoji-empty">이모지 상세 정보를 불러오는 중입니다.</p> : null}
        {hasLoadError ? <p className="meme-emoji-empty">이모지 상세 정보를 불러오지 못했습니다.</p> : null}

        <section className="meme-emoji-emoji-images" aria-label="이모지 이미지">
          <h3>이미지</h3>
          <div className="meme-emoji-emoji-image-groups">
            <article>
              <h4>이모티콘 이미지</h4>
              {emojiImageKeys.length > 0 ? (
                <div className="meme-emoji-additional-images">
                  {emojiImageKeys.map((imageKey) => (
                    <img key={imageKey} src={getEmojiInfoImageUrl(imageKey)} alt={`${detailEmoji.label} 이모티콘 이미지`} />
                  ))}
                </div>
              ) : <p>이미지가 없습니다.</p>}
            </article>
          </div>
        </section>
        <section className="meme-emoji-emoji-certificates" aria-label="인증서">
          <h3>인증서</h3>
          {catalogItem?.certificatesToString?.length ? <ul>{catalogItem.certificatesToString.map((certificate) => <li key={certificate}>{certificate}</li>)}</ul> : <p>등록된 인증서가 없습니다.</p>}
        </section>
      </div>
      <footer className="meme-emoji-emoji-info-modal-actions">
        <button className="meme-emoji-modal-close-button" type="button" onClick={onClose}>닫기</button>
      </footer>
    </HeaderModal>
  );
}

function toEntitlementStatus(status?: string) {
  if (status === "ACTIVE") return "이용 가능";
  if (status === "REFUNDED") return "환불 완료";
  if (status === "REFUND_REQUESTED") return "환불 요청";
  return status || "보유 중";
}
