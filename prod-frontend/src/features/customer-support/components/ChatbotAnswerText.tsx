import type { ReactNode } from "react";

type Block = { kind: "paragraph" | "ordered" | "unordered"; lines: string[]; start?: number };

function inlineText(text: string): ReactNode[] {
  return text.split(/(\*\*[^*\n]+\*\*|`[^`\n]+`)/g).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={index}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("`") && part.endsWith("`")) return <code key={index}>{part.slice(1, -1)}</code>;
    return part;
  });
}

export default function ChatbotAnswerText({ text }: { text: string }) {
  // 이전 답변처럼 번호와 강조 제목이 한 줄에 붙어 있어도 항목별로 나눈다.
  const normalized = text.replace(/\r\n?/g, "\n").replace(/([^\n])[^\S\n]+(?=\d+\.\s+\*\*)/g, "$1\n");
  const blocks: Block[] = [];
  let current: Block | undefined;
  for (const line of normalized.split("\n")) {
    if (!line.trim()) { current = undefined; continue; }
    const ordered = line.match(/^\s*(\d+)[.)]\s+(.+)$/);
    const unordered = line.match(/^\s*[-*•]\s+(.+)$/);
    const kind = ordered ? "ordered" : unordered ? "unordered" : "paragraph";
    if (!current || current.kind !== kind) {
      current = { kind, lines: [], start: ordered ? Number(ordered[1]) : undefined };
      blocks.push(current);
    }
    current.lines.push(ordered ? ordered[2] : unordered ? unordered[1] : line);
  }

  // 모델 출력은 HTML로 해석하지 않고 React 텍스트와 제한된 서식으로 표시한다.
  return <div className="chatbot-answer-text">{blocks.map((block, index) => {
    if (block.kind === "paragraph") return <p key={index}>{inlineText(block.lines.join("\n"))}</p>;
    const items = block.lines.map((line, item) => <li key={item}>{inlineText(line)}</li>);
    return block.kind === "ordered"
      ? <ol key={index} start={block.start}>{items}</ol>
      : <ul key={index}>{items}</ul>;
  })}</div>;
}
