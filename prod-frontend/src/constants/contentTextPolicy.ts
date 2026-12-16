export const TITLE_ALLOWED_SYMBOLS = "() ,[]-_/";
export const DESCRIPTION_ALLOWED_SYMBOLS = `${TITLE_ALLOWED_SYMBOLS}.!\r\n%°℃℉`;
export const RESTRICTED_CHARACTER_MESSAGE = "해당 특수 문자는 입력이 제한되는 문자입니다.";

export const CONTENT_TEXT_GUIDELINES = [
  "상품·이모지·프로모션·밈·밈모지의 이름과 제목에는 문자, 숫자, 공백 및 ( ) , [ ] - _ /만 사용할 수 있습니다.",
  "설명과 밈모지 요청 사항에는 위 문자 외에 마침표(.), 느낌표(!), 줄바꿈, 퍼센트(%), 온도 기호(° ℃ ℉)도 사용할 수 있습니다. 따옴표, 꺾쇠, 역슬래시, 탭과 이모지는 허용되지 않습니다.",
  "욕설·금칙어가 포함된 내용은 등록할 수 없습니다. 허용하지 않는 문자는 자동 삭제되지 않으므로 직접 수정해 주세요.",
] as const;
