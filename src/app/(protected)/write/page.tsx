"use client";

import Sidebar from "@/components/sidebar";
import { CoverInput } from "@/components/cover-input";
import { PublishPanel } from "@/components/publish-panel";
import { FullEditor } from "@/components/templates/full-editor";
import { toast } from "@/components/ui/toast";
import { fromMarkdown } from "@/lib/fromMarkdown";
import { getArticleTitle, slugify } from "@/lib/slug";
import { JSONContent } from "@tiptap/core";
import axios from "axios";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";

export default function Page() {
  const searchParams = useSearchParams();
  const markdownContent = searchParams.get("markdown");
  const [coverImage, setCoverImage] = useState("");
  const [isPublishPanelOpen, setIsPublishPanelOpen] = useState(false);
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

  function onPublish() {
    const title = getArticleTitle(content);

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

    setIsPublishPanelOpen(true);
  }

  const publishArticle = useCallback(
    async ({ slug, tags }: { slug: string; tags: string[] }) => {
      const title = getArticleTitle(content);

      await toast.promise(
        axios.post<{ success: boolean; message: string; data: { slug: string } }>(
          `/api/article/create`,
          {
            content,
            title,
            cover_image: coverImage,
            excerpt: "Test excerpt...",
            publish: true,
            slug,
            tags,
          },
        ),
        {
          error: (error) => {
            if (axios.isAxiosError(error)) {
              return (
                (error.response?.data as { message?: string } | undefined)
                  ?.message || error.message
              );
            }
            return (error as Error).message || "Failed to publish article";
          },
          loading: "Publishing article...",
          success: "Article published",
        },
      );

      router.push(`/article/${slug}`);
    },
    [content, coverImage, router],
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

      {isPublishPanelOpen && (
        <PublishPanel
          open={isPublishPanelOpen}
          onOpenChange={setIsPublishPanelOpen}
          initialSlug={slugify(getArticleTitle(content))}
          onPublish={publishArticle}
        />
      )}
    </Sidebar>
  );
}
