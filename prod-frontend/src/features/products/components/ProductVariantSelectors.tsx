import { useId } from "react";
import type { ProductCategoryCode, ProductColorCode, ProductSizeCode } from "../constants/types";
import { productColors } from "../constants/productColors";
import { colorOptions, shoeSizeOptions, sizeOptions } from "./ProductFormShared";

type SelectorProps<T extends string> = {
  values: T[];
  onChange: (values: T[]) => void;
  disabled?: boolean;
  singleSelection?: boolean;
  hideLabel?: boolean;
};

function VariantSelector<T extends string>({
  label, options, values, onChange, disabled = false, singleSelection = false, hideLabel = false,
}: SelectorProps<T> & {
  label: string;
  options: { value: T; label: string; swatch?: string }[];
}) {
  const helpId = useId();
  const invalid = !disabled && values.length === 0;

  const toggle = (value: T) => {
    const selected = values.includes(value) ? values.filter((item) => item !== value) : singleSelection ? [value] : [...values, value];
    onChange(options.filter((option) => selected.includes(option.value)).map((option) => option.value));
  };

  return (
    <fieldset className="product-variant-selector product-form-full-width" disabled={disabled}
      aria-label={hideLabel ? label : undefined} aria-describedby={helpId} aria-invalid={invalid}>
      <legend>
        {hideLabel ? null : <>{label} <b aria-hidden="true">*</b></>}
        <span id={helpId} className={`product-variant-help${invalid ? " is-error" : ""}`} role={invalid ? "alert" : undefined}>
          {disabled ? "이모지 상품은 기본 옵션을 사용합니다." : singleSelection ? "옵션을 하나 선택해 주세요." : `최소 1개 이상, 모든 옵션을 선택할 수 있습니다. (현재 ${values.length}개 선택)`}
        </span>
      </legend>
      {!disabled && !singleSelection ? (
        <div className="product-variant-actions">
          <button type="button" aria-label={`${label} 전체 선택`} disabled={options.every((option) => values.includes(option.value))}
            onClick={() => onChange(options.map((option) => option.value))}>
            전체 선택
          </button>
        </div>
      ) : null}
      <div className="product-variant-options">
        {options.map((option) => (
          <label key={option.value} className={`product-variant-option${values.includes(option.value) ? " is-selected" : ""}`}>
            <input type="checkbox" name={label === "색상" ? "color" : "size"} value={option.value}
              checked={values.includes(option.value)} onChange={() => toggle(option.value)} />
            {option.swatch ? <span className="product-variant-swatch" style={{ backgroundColor: option.swatch }} aria-hidden="true" /> : null}
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function ProductColorSelector(props: SelectorProps<ProductColorCode>) {
  return <VariantSelector {...props} label="색상" options={colorOptions.map(({ value }) => ({ value, ...productColors[value] }))} />;
}

export function ProductSizeSelector({ category, options, ...props }: SelectorProps<ProductSizeCode> & {
  category?: ProductCategoryCode;
  options?: { value: ProductSizeCode; label: string }[];
}) {
  return <VariantSelector {...props} label="사이즈" options={options ?? (category === "SHOES" ? shoeSizeOptions : sizeOptions)} />;
}
