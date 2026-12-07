"use client";

import Sidebar from "@/components/sidebar";
import { CoverInput } from "@/components/cover-input";
import { FullEditor } from "@/components/templates/full-editor";
import { toast } from "@/components/ui/toast";
import { fromMarkdown } from "@/lib/fromMarkdown";
import { JSONContent } from "@tiptap/core";
import axios from "axios";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";

export default function Page() {
  const searchParams = useSearchParams();
  const markdownContent = searchParams.get("markdown");
  const [coverImage, setCoverImage] = useState("");
  const [content, setContent] = useState<JSONContent>(
    markdownContent
      ? fromMarkdown(markdownContent)
      : {
          type: "doc",
          content: [
            {
              type: "heading",
              attrs: { textAlign: null, level: 1 },
              content: [
                {
                  type: "text",
                  marks: [],
                  text: "Title?",
                },
              ],
            },
            {
              type: "paragraph",
              attrs: { textAlign: null },
              content: [
                {
                  type: "text",
                  marks: [],
                  text: "Content",
                },
              ],
            },
          ],
        },
  );
  const router = useRouter();

  const onSave = useCallback(
    async (c: JSONContent) => {
      const title = c?.content?.[0]?.content?.[0]?.text;

      if (!title || title.length < 5 || title.length > 255) {
        toast.add({ title: "Invalid title length.", type: "error" });
        return;
      }
      toast.promise(
        axios.post<{success: boolean, message: string, data: {slug: string}}>(`/api/article/create`, {
          content: c,
          title: title,
          cover_image: coverImage || "/void.png",
          excerpt: "Test excerpt...",
        }),
        {
          error: () => `Failed to save article`,
          loading: `Saving article...`,
          success(res) {
            router.push(`/edit/${res.data.data.slug}`);
            return `Article saved`;
          },
        },
      );
    },
    [router, coverImage],
  );

  const onPublish = useCallback(
    async (c: JSONContent) => {
      const title = c?.content?.[0]?.content?.[0]?.text;

      if (!title || title.length < 5 || title.length > 255) {
        toast.add({ title: "Invalid title length.", type: "error" });
        return;
      }

      if (!coverImage) {
        toast.add({
          title: "Please add a cover image before publishing.",
          type: "error",
        });
        return;
      }

      toast.promise(
        axios.post<{ success: boolean; message: string; data: { slug: string } }>(
          `/api/article/create`,
          {
            content: c,
            title: title,
            cover_image: coverImage,
            excerpt: "Test excerpt...",
            publish: true,
          },
        ),
        {
          error: () => `Failed to publish article`,
          loading: `Publishing article...`,
          success() {
            router.push(`/feeds`);
            return `Article published`;
          },
        },
      );
    },
    [router, coverImage],
  );

  return (
    <Sidebar>
      <div className="max-w-5xl mx-auto">

      <CoverInput value={coverImage} onChange={setCoverImage} />
      <FullEditor
        content={content}
        onSave={onSave}
        onPublish={onPublish}
        onChange={(c) => {
          setContent(c);
        }}
        variant="subtle"
      />
      </div>
    </Sidebar>
  );
}
