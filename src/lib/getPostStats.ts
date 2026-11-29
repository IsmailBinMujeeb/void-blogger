import type { JSONContent } from "@tiptap/core";

interface PostStats {
  text: string;
  wordCount: number;
  characterCount: number;
  readingTime: number;
}

export function getPostStats(content: JSONContent): PostStats {
  const extractText = (node: JSONContent): string => {
    if (node.type === "text") {
      return node.text ?? "";
    }

    if (node.type === "hardBreak") {
      return " ";
    }

    return node.content?.map(extractText).join(" ") ?? "";
  };

  const text = extractText(content).replace(/\s+/g, " ").trim();

  const wordCount = text ? text.split(/\s+/).length : 0;

  const characterCount = Array.from(text).length;

  // Average reading speed: 200 words per minute
  const readingTime = Math.ceil(wordCount / 200);

  return {
    text,
    wordCount,
    characterCount,
    readingTime,
  };
}
