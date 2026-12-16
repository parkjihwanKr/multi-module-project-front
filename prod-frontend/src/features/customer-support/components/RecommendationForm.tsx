import { useEffect, useRef, useState } from "react";
import { productCategoryOptions } from "../../products/constants/productFilters";
import { PRODUCT_MOOD_TAG_CODES, productTagLabels } from "../../products/constants/catalogClassification";
import type { RecommendationInput } from "../types/recommendation";

type Props = { pending: boolean; open: boolean; onOpenChange: (open: boolean) => void; onSubmit: (input: RecommendationInput) => void };

export default function RecommendationForm({ pending, open, onOpenChange, onSubmit }: Props) {
  const [input, setInput] = useState<RecommendationInput>({ name: "", description: "", type: "product", category: "", tags: [] });
  const nameRef = useRef<HTMLInputElement>(null);
  useEffect(() => { if (open) nameRef.current?.focus(); }, [open]);
  const categories = input.type === "product" ? productCategoryOptions
    : productCategoryOptions.filter((option) => option.value === "" || option.value === "DIGITAL");

  return <details id="meowbot-recommendation-draft" className="meowbot-recommendation-composer" open={open} onToggle={(event) => onOpenChange(event.currentTarget.open)}>
    <summary>{open ? "상품 추천" : "상품 추천 초안 생성"}</summary>
    <form className="meowbot-recommendation-form" aria-label="상품 추천 조건 입력" onSubmit={(event) => {
      event.preventDefault();
      onSubmit({ ...input, name: input.name.trim(), description: input.description.trim(), tags: [...input.tags] });
    }}>
      <p>이름과 설명은 원하는 내용만 적어 주세요. 선택한 타입·카테고리·태그에 맞춰 추천해요.</p>
      <fieldset disabled={pending}>
        <label>1. 상품명 :<input ref={nameRef} value={input.name} maxLength={100} placeholder="예: 고양이 밈모지"
          onChange={(event) => setInput({ ...input, name: event.target.value })} /></label>
        <label>2. 설명 :<textarea value={input.description} maxLength={700} rows={2} placeholder="예: 큐트한 표정으로 인사하는 이미지"
          onChange={(event) => setInput({ ...input, description: event.target.value })} /></label>
        <div className="meowbot-recommendation-options">
          <label>3. 상품 타입 (상품/이모지/밈모지 중 선택) :<select value={input.type} onChange={(event) => {
            const type = event.target.value as RecommendationInput["type"];
            setInput({ ...input, type, category: type === "product" ? "" : "DIGITAL" });
          }}>
            <option value="product">상품</option><option value="emoji">이모지</option><option value="mememoji">밈모지</option>
          </select></label>
          <label>4. 카테고리 :<select value={input.category} onChange={(event) =>
            setInput({ ...input, category: event.target.value as RecommendationInput["category"] })}>
            {categories.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select></label>
        </div>
        <details className="meowbot-recommendation-tags">
          <summary>5. 태그 : ({input.tags.length}/10)</summary>
          <p>선택한 태그를 모두 포함하는 상품을 찾아요.</p>
          <div>{PRODUCT_MOOD_TAG_CODES.map((tag) => <label key={tag}>
            <input type="checkbox" checked={input.tags.includes(tag)} disabled={!input.tags.includes(tag) && input.tags.length >= 10}
              onChange={(event) => setInput({ ...input, tags: event.target.checked
                ? [...input.tags, tag] : input.tags.filter((value) => value !== tag) })} />{productTagLabels[tag]}
          </label>)}</div>
        </details>
        <button className="meowbot-recommendation-submit" type="submit">{pending ? "추천 중…" : "조건에 맞는 상품 추천받기"}</button>
      </fieldset>
    </form>
  </details>;
}
