import { useState } from "react";
import CommerceSelect from "../../../components/CommerceSelect";
import { ProductColorSelector, ProductSizeSelector } from "./ProductVariantSelectors";
import { isSizeAllowed, productOptionPolicyFor, productSizeLabel, sizeCodesForKind, sizeKindLabels, type SizeKind } from "../constants/productOptionPolicies";
import type { ProductCategoryCode, ProductColorCode, ProductSizeCode } from "../constants/types";

type Props = {
  category: ProductCategoryCode;
  colors: ProductColorCode[];
  sizes: ProductSizeCode[];
  onColorsChange: (values: ProductColorCode[]) => void;
  onSizesChange: (values: ProductSizeCode[]) => void;
  singleSelection?: boolean;
  hideLengthHeading?: boolean;
  hideOptionHeadings?: boolean;
};

export default function ProductOptionFields({ category, colors, sizes, onColorsChange: changeColors, onSizesChange: changeSizes, singleSelection = false, hideLengthHeading = false, hideOptionHeadings = false }: Props) {
  const policy = productOptionPolicyFor(category);
  const [kind, setKind] = useState<SizeKind>(policy.sizeKinds.find(value => sizes.some(size => sizeCodesForKind(value).includes(size)
    || (value === "LENGTH" && size.startsWith("LENGTH_")) || (value === "DIMENSIONS" && size.startsWith("DIMENSIONS_")))) ?? policy.sizeKinds[0] ?? "CLOTHING");
  const onColorsChange = (values: ProductColorCode[]) => changeColors(singleSelection ? values.slice(-1) : values);
  const onSizesChange = (values: ProductSizeCode[]) => changeSizes(singleSelection ? values.slice(-1) : values);
  const [length, setLength] = useState("");
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");
  const [depth, setDepth] = useState("");
  const [error, setError] = useState("");
  const colorEnabled = !colors.includes("DEFAULT");
  const sizeEnabled = !sizes.includes("ONE_SIZE");
  const customKind = kind === "LENGTH" || kind === "DIMENSIONS";

  const addSize = () => {
    const code = (kind === "LENGTH" ? `LENGTH_${length}_CM`
      : `DIMENSIONS_${width}X${height}${depth ? `X${depth}` : ""}_MM`) as ProductSizeCode;
    if (!isSizeAllowed(category, code)) {
      setError(kind === "LENGTH" ? "길이는 1~999cm의 정수로 입력해 주세요." : "치수는 각 1~9999mm의 정수로 입력해 주세요.");
      return;
    }
    if (sizes.includes(code)) { setError("이미 등록한 규격입니다."); return; }
    onSizesChange([...sizes, code]);
    setError("");
  };

  const options = (customKind ? sizes : sizeCodesForKind(kind)).map(value => ({ value, label: productSizeLabel(value) }));

  return <>
    <div className="product-form-full-width">
      {policy.colorUsage === "OPTIONAL" ? <label>
        <input type="checkbox" checked={colorEnabled} onChange={event => onColorsChange(event.target.checked ? [] : ["DEFAULT"])} /> 색상 옵션 사용
      </label> : null}
      {policy.colorUsage !== "NOT_APPLICABLE" && colorEnabled
        ? <ProductColorSelector values={colors} onChange={onColorsChange} singleSelection={singleSelection} hideLabel={hideOptionHeadings} />
        : <p className="promotion-create-help">색상 선택 없이 기본 옵션으로 재고를 관리합니다.</p>}
    </div>
    <div className="product-form-full-width">
      {policy.sizeUsage === "OPTIONAL" ? <label>
        <input type="checkbox" checked={sizeEnabled} onChange={event => onSizesChange(event.target.checked ? [] : ["ONE_SIZE"])} /> 사이즈 옵션 사용
      </label> : null}
      {policy.sizeUsage === "NOT_APPLICABLE" || !sizeEnabled
        ? <p className="promotion-create-help">이 카테고리는 사이즈 선택 없이 판매할 수 있습니다.</p>
        : <>
          {policy.sizeKinds.length > 1 ? <label className="product-form-single-field">
            {hideOptionHeadings ? null : <span>사이즈 규격</span>}
            <CommerceSelect ariaLabel="사이즈 규격" value={kind}
              options={policy.sizeKinds.map(value => ({ value, label: sizeKindLabels[value] }))}
              onChange={value => { setKind(value); onSizesChange([]); setError(""); }} />
          </label> : null}
          {customKind ? <fieldset className="product-variant-selector" aria-label={hideLengthHeading && kind === "LENGTH" ? "길이 규격 입력" : undefined}>
            {hideLengthHeading && kind === "LENGTH" ? null : <legend>{sizeKindLabels[kind]} 추가</legend>}
            <div className="product-form-two-column">
              {kind === "LENGTH" ? <label><span>길이 (cm)</span><input aria-label="길이 (cm)" type="number" min="1" max="999" step="1" value={length} onChange={event => setLength(event.target.value)} /></label>
                : <>
                  <label><span>가로 (mm)</span><input aria-label="가로 (mm)" type="number" min="1" max="9999" step="1" value={width} onChange={event => setWidth(event.target.value)} /></label>
                  <label><span>세로 (mm)</span><input aria-label="세로 (mm)" type="number" min="1" max="9999" step="1" value={height} onChange={event => setHeight(event.target.value)} /></label>
                  <label><span>높이 (mm, 선택)</span><input aria-label="높이 (mm)" type="number" min="1" max="9999" step="1" value={depth} onChange={event => setDepth(event.target.value)} /></label>
                </>}
            </div>
            <div className="product-variant-actions"><button type="button" onClick={addSize}>규격 추가</button></div>
            {error ? <p role="alert" className="promotion-create-help">{error}</p> : null}
          </fieldset> : null}
          <ProductSizeSelector values={sizes} onChange={onSizesChange} options={options} singleSelection={singleSelection} hideLabel={hideOptionHeadings} />
          <p className="promotion-create-help">{kind === "SHOES" ? "230~300mm, 5mm 단위로 선택합니다." : "실제 판매하는 규격만 선택해 주세요."}</p>
        </>}
    </div>
  </>;
}
