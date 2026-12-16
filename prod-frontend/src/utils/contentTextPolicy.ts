import tokens from "../constants/profanityTokens.json";
import { DESCRIPTION_ALLOWED_SYMBOLS, RESTRICTED_CHARACTER_MESSAGE, TITLE_ALLOWED_SYMBOLS } from "../constants/contentTextPolicy";

const lettersAndDigits = /^[\p{L}\p{M}\p{Nd}]$/u;
const invisibleMarks = /^[\u034f\u115f\u1160\u3164\uffa0\u180b-\u180f\ufe00-\ufe0f\u{e0100}-\u{e01ef}]$/u;
const leet: Record<string, string> = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "8": "b" };
const bannedTokens = tokens.map((token) => token.normalize("NFKC").toLowerCase());

/** 서버 ProfanityFilter의 기본 정규화와 동일하게 검사하며 원문은 변경하지 않는다. */
export function containsProfanity(value: string): boolean {
  let normalized = "";
  // 서버는 UTF-16 문자별 NFKC 정규화를 사용한다.
  for (let index = 0; index < value.length; index += 1) {
    const text = value[index].normalize("NFKC").toLowerCase();
    for (const character of text) {
      if (/^[\p{L}\p{Nd}]$/u.test(character)) normalized += leet[character] ?? character;
    }
  }
  normalized = normalized.replace(/(.)\1{2,}/g, "$1$1");
  return bannedTokens.some((token) => normalized.includes(token)) || /\bf+o+o+b+a+r+\b/i.test(normalized);
}

export function validateContentText(value: string, fieldName: string, description = false): string | null {
  const symbols = description ? DESCRIPTION_ALLOWED_SYMBOLS : TITLE_ALLOWED_SYMBOLS;
  if (Array.from(value).some((character) => invisibleMarks.test(character)
    || (!lettersAndDigits.test(character) && !symbols.includes(character)))) {
    return `${fieldName}: ${RESTRICTED_CHARACTER_MESSAGE}`;
  }
  if (containsProfanity(value)) return `${fieldName}에 비속어 또는 금지어가 포함되어 있습니다.`;
  return null;
}

export function validateDraftContent(title: string, description: string, titleLabel = "이름"): string | null {
  return validateContentText(title, titleLabel) || validateContentText(description, "설명", true);
}
