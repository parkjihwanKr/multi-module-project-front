import { forwardRef } from "react";

const CommentForm = forwardRef<HTMLFormElement, {
  buttonLabel: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  placeholder: string;
  value: string;
}>(function CommentForm({
  buttonLabel,
  onChange,
  onSubmit,
  placeholder,
  value,
}, ref) {
  return (
    <form
      className="comment-inline-form comment-compose-form"
      ref={ref}
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <input maxLength={200} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
      <button type="submit">{buttonLabel}</button>
    </form>
  );
});

export default CommentForm;
