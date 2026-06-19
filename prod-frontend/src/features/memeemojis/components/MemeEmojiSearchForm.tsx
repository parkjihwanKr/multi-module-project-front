import searchIcon from "../../../asset/icon/common/search.svg";

type MemeEmojiSearchFormProps = {
  ariaLabel: string;
  placeholder: string;
  value: string;
  onValueChange: (value: string) => void;
};

export default function MemeEmojiSearchForm({
  ariaLabel,
  placeholder,
  value,
  onValueChange,
}: MemeEmojiSearchFormProps) {
  return (
    <form
      className="meme-emoji-search-form"
      aria-label={ariaLabel}
      onSubmit={(event) => event.preventDefault()}
    >
      <label>
        <span className="sr-only">{ariaLabel}</span>
        <input
          type="search"
          value={value}
          placeholder={placeholder}
          onChange={(event) => onValueChange(event.target.value)}
        />
      </label>
      <button className="meme-emoji-search-button" type="submit" aria-label={`${ariaLabel} 실행`}>
        <img className="header-search-icon" src={searchIcon} alt="" aria-hidden="true" />
      </button>
    </form>
  );
}
