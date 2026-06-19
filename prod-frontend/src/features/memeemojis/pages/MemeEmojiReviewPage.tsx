import { useParams } from "react-router-dom";
import SiteLayout from "../../../components/SiteLayout";
import MemeEmojiReviewForm, { type MemeEmojiReviewMode } from "../components/MemeEmojiReviewForm";
import { getMemeEmojiReviewItem } from "../data/memeEmojiReviewItems";

type Props = {
  mode: MemeEmojiReviewMode;
};

export default function MemeEmojiReviewPage({ mode }: Props) {
  const { reviewId } = useParams();

  return (
    <SiteLayout>
      <MemeEmojiReviewForm item={getMemeEmojiReviewItem(reviewId)} mode={mode} />
    </SiteLayout>
  );
}
