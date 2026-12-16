import { validateContentText } from "../utils/contentTextPolicy";

type ContentTextFeedbackProps = {
  value: string;
  fieldName: string;
  description?: boolean;
};

export default function ContentTextFeedback({ value, fieldName, description = false }: ContentTextFeedbackProps) {
  const error = validateContentText(value, fieldName, description);
  return error ? <span className="promotion-form-message" role="alert">{error}</span> : null;
}
