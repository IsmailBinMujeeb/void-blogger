"use client";

import { IFeed } from "@/components/feeds-blog";
import { CoverInput } from "@/components/cover-input";
import { OrbitingSpheres } from "@/components/loader";
import Sidebar from "@/components/sidebar";
import { FullEditor } from "@/components/templates/full-editor";
import { toast } from "@/components/ui/toast";
import { fromMarkdown } from "@/lib/fromMarkdown";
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
      } catch (e) {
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

  async function onPublish(c: JSONContent) {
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
        publish: true,
      }),
      {
        error: () => `Failed to publish article`,
        loading: `Publishing article...`,
        success() {
          router.push(`/article/${article.slug}`);
          return `Article published`;
        },
      },
    );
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
    </Sidebar>
  );
}
