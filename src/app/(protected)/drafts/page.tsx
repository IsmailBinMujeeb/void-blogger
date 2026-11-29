"use client";

import FeedsBlog, { IFeed } from "@/components/feeds-blog";
import { OrbitingSpheres } from "@/components/loader";
import Sidebar from "@/components/sidebar";
import axios from "axios";
import { useEffect, useState } from "react";

export default function Page() {
  const [feeds, setFeeds] = useState<IFeed[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchUserBookmarks = async () => {
      try {
        setIsLoading(true);
        setError(null);
        setFeeds([]);

        const response = await axios.get<{
          success: boolean;
          message: string;
          data: IFeed[];
        }>(`/api/article`, { signal: controller.signal });

        const result = response.data;

        if (result.success) {
          setFeeds(result.data);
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

    fetchUserBookmarks();

    return () => {
      controller.abort();
    };
  }, []);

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
  return (
    <Sidebar>
      <FeedsBlog blogPosts={feeds} postsType="draft" />
    </Sidebar>
  );
}
