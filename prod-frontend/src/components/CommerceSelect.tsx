export type CommerceSelectOption<T extends string = string> = {
  label: string;
  value: T;
};

type CommerceSelectProps<T extends string = string> = {
  ariaLabel: string;
  className?: string;
  disabled?: boolean;
  options: CommerceSelectOption<T>[];
  value: T;
  onChange: (value: T) => void;
};

export default function CommerceSelect<T extends string = string>({
  ariaLabel,
  className = "",
  disabled = false,
  options,
  value,
  onChange,
}: CommerceSelectProps<T>) {
  return (
    <select
      aria-label={ariaLabel}
      className={`commerce-select${className ? ` ${className}` : ""}`}
      disabled={disabled}
      value={value}
      onChange={(event) => onChange(event.target.value as T)}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}
