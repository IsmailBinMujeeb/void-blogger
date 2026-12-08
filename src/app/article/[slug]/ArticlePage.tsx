"use client";

import { IFeed } from "@/components/feeds-blog";
import axios from "axios";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { PostViewer } from "@/components/templates/viewer";
import { Navbar } from "@/components/library/navbar";
import AuthorCard from "@/components/author-card";
import { Comments } from "@/components/comments";
import { getPostStats } from "@/lib/getPostStats";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { JSONContent } from "@tiptap/core";
import { OrbitingSpheres } from "@/components/loader";

dayjs.extend(relativeTime);

export default function Page() {
  const [article, setArticle] = useState<IFeed | null>(null);
  const { slug } = useParams<{ slug: string }>();
  const [stats, setStats] = useState<{ readtime: string; date: string }>({
    readtime: "",
    date: "",
  });

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchArticle = async () => {
      try {
        setIsLoading(true);
        setError(null);
        setArticle(null);

        const response = await axios.get<{
          success: boolean;
          message: string;
          data: IFeed;
        }>(`/api/article/a/${slug}`, { signal: controller.signal });

        const result = response.data;

        if (result.success) {
          setArticle(result.data);
          setStats({
            readtime: `${getPostStats(result.data.content as JSONContent).readingTime} min`,
            date: dayjs(result.data.createdAt).fromNow(),
          });
        } else {
          setError(result.message);
        }
      } catch (error) {
        if (axios.isCancel(error)) return;

        console.error("Failed to fetch user profile:", error);
        setError("Failed to load user profile.");
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    if (slug) {
      fetchArticle();
    }

    return () => {
      controller.abort();
    };
  }, [slug]);

  if (isLoading) {
    return (
          <div className="h-screen w-screen flex justify-center align-middle">
            <OrbitingSpheres size="lg" className="m-auto" />
          </div>
        );
  }

  if (error) {
    return <div>{error}</div>;
  }

  if (!article) {
    return <div>Article not found</div>;
  }
  return (
    <>
      <Navbar
        logo={{
          label: "Void",
          href: "/",
          icon: <img src="/void.png" width={25} height={25} alt="" />,
        }}
      />
      <PostViewer
        onSave={() => []}
        content={article.content}
        cover={article.image}
        variant="subtle"
        className="my-28"
      />
      <AuthorCard
        name={article.author}
        email={article.authorEmail}
        image={article.authorImage}
        userId={article.authorId}
        tags={article.tags}
        readtime={stats.readtime}
        date={stats.date}
        articleId={article._id.toString()}
        vote={article.vote}
        is_bookmarked={article.is_bookmarked}
      />
      <Comments
        articleId={article._id.toString()}
        key={article._id.toString()}
      />
    </>
  );
}
