"use client";

import { IFeed } from "@/components/feeds-blog";
import { CoverInput } from "@/components/cover-input";
import { PublishPanel } from "@/components/publish-panel";
import { OrbitingSpheres } from "@/components/loader";
import Sidebar from "@/components/sidebar";
import { FullEditor } from "@/components/templates/full-editor";
import { toast } from "@/components/ui/toast";
import { fromMarkdown } from "@/lib/fromMarkdown";
import { getArticleTitle, slugify } from "@/lib/slug";
import { JSONContent } from "@tiptap/core";
import axios from "axios";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function Page() {
  const [content, setContent] = useState<JSONContent>({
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
  });
  const router = useRouter();
  const { slug } = useParams<{ slug: string }>();
  const [article, setArticle] = useState<IFeed>();
  const [coverImage, setCoverImage] = useState("");
  const [isPublishPanelOpen, setIsPublishPanelOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);

        const res = await axios.get<{
          success: boolean;
          data: IFeed;
          message: string;
        }>(`/api/article/a/${slug}`);

        if (res.status !== 200 || !res.data.success) {
          toast.add({
            title: "Failed to load article",
            description: res.data.message,
            type: "error",
          });
        }

        setArticle(res.data.data);
        setCoverImage(res.data.data.image ?? "");
        const dataContent = res.data.data.content;

        if (typeof dataContent === "string") {
          setContent(fromMarkdown(dataContent));
        } else setContent(dataContent);
      } catch {
        toast.add({ title: "Failed to load data", type: "error" });
      } finally {
        setLoading(false);
      }
    })();
  }, [slug]);

  async function onSave(c: JSONContent) {
    if (!article) return;
    const title = c?.content?.[0]?.content?.[0]?.text;

    if (!title || title.length < 5 || title.length > 255) {
      toast.add({ title: "Invalid title length.", type: "error" });
      return;
    }
    toast.promise(
      axios.post(`/api/article/edit/${article._id}`, {
        content: c,
        title: title,
        cover_image: coverImage || "/void.png",
        excerpt: "Test excerpt...",
      }),
      {
        error: () => `Failed to save article`,
        loading: `Saving article...`,
        success() {
          router.push("/feeds");
          return `Article saved`;
        },
      },
    );
  }

  function onPublish() {
    if (!article) return;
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

  async function publishArticle({
    slug,
    tags,
  }: {
    slug: string;
    tags: string[];
  }) {
    if (!article) return;
    const title = getArticleTitle(content);

    await toast.promise(
      axios.post<{
        success: boolean;
        message: string;
        data: { slug: string };
      }>(`/api/article/edit/${article._id}`, {
        content,
        title,
        cover_image: coverImage || "/void.png",
        excerpt: "Test excerpt...",
        publish: true,
        slug,
        tags,
      }),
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
  }

  if (loading) {
    return (
      <div className="h-screen w-screen flex justify-center align-middle">
        <OrbitingSpheres size="lg" className="m-auto" />
      </div>
    );
  }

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

      {isPublishPanelOpen && article && (
        <PublishPanel
          open={isPublishPanelOpen}
          onOpenChange={setIsPublishPanelOpen}
          initialSlug={article.slug || slugify(getArticleTitle(content))}
          initialTags={article.tags?.map((tag) => tag.name) ?? []}
          onPublish={publishArticle}
        />
      )}
    </Sidebar>
  );
}
