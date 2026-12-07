import type { JSONContent } from "@tiptap/core";

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/['’"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 200);
}

/**
 * Sanitizes a slug while the user is typing, keeping a trailing hyphen so
 * that spaces can be typed naturally (e.g. "my post" -> "my-post").
 */
export function sanitizeSlugInput(value: string) {
  return value
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-");
}

export function isValidSlug(value: string) {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) && value.length >= 3;
}

export function getArticleTitle(content?: JSONContent) {
  return content?.content?.[0]?.content?.[0]?.text ?? "";
}
