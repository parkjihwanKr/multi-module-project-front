type CatalogRatingStarsProps = {
  rating: number;
  onChange?: (rating: number) => void;
};

export default function CatalogRatingStars({ rating, onChange }: CatalogRatingStarsProps) {
  if (!onChange) {
    return (
      <span className="catalog-rating-stars" role="img" aria-label={`평점 ${rating}점 / 5점`}>
        {[1, 2, 3, 4, 5].map((point) => (
          <span className={point <= rating ? "is-filled" : ""} aria-hidden="true" key={point}>★</span>
        ))}
      </span>
    );
  }
  return (
    <div className="catalog-rating-stars is-editable" role="group" aria-label="평점 선택">
      {[1, 2, 3, 4, 5].map((point) => (
        <button className={point <= rating ? "is-filled" : ""} type="button"
          aria-label={`${point}점`} aria-pressed={rating === point} key={point}
          onClick={() => onChange(point)}>★</button>
      ))}
      <span className="catalog-rating-value">{rating}점</span>
    </div>
  );
}
