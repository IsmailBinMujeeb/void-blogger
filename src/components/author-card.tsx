import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  BookmarkIcon,
  CircleNotchIcon,
  ShareNetworkIcon,
  ThumbsDownIcon,
  ThumbsUpIcon,
} from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { toast } from "./ui/toast";
import axios from "axios";
import { Badge } from "./ui/badge";

export default function AuthorCard({
  name,
  email,
  userId,
  articleId,
  is_bookmarked,
  vote = null,
  image,
  readtime,
  date,
  tags = [],
}: {
  name: string;
  email: string;
  userId: string;
  articleId: string;
  is_bookmarked: boolean;
  image: string;
  readtime: string;
  date: string;
  tags?: { slug: string; name: string }[];
  vote?: "upvote" | "downvote" | null;
}) {
  const router = useRouter();
  const [bookmarkLoading, setBookmarkLoading] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(is_bookmarked);

  const [upVoteLoading, setUpVoteLoading] = useState(false);
  const [isUpVoted, setIsUpVoted] = useState(vote && vote === "upvote");

  const [downVoteLoading, setDownVoteLoading] = useState(false);
  const [isDownVoted, setIsDownVoted] = useState(vote && vote === "downvote");

  async function handleBookmark() {
    try {
      setBookmarkLoading(true);
      const res = await axios.post<{ success: boolean; message: string }>(
        `/api/article/bookmark`,
        { articleId },
      );

      if (!res.data.success)
        return toast.add({
          title:
            res.data.message ||
            `Failed to ${isBookmarked ? "unmark" : "bookmark"} article`,
          type: "error",
        });

      setIsBookmarked((prev) => !prev);
    } catch (error) {
      toast.add({
        title:
          (error as Error).message ||
          `Failed to ${isBookmarked ? "unmark" : "bookmark"}`,
        type: "error",
      });
    } finally {
      setBookmarkLoading(false);
    }
  }

  async function handleUpVote() {
    try {
      setUpVoteLoading(true);
      const res = await axios.post<{ success: boolean; message: string }>(
        `/api/article/upvote`,
        { articleId },
      );

      if (!res.data.success)
        return toast.add({
          title:
            res.data.message ||
            `Failed to ${isUpVoted ? "remove" : "add"} upvote`,
          type: "error",
        });

      setIsUpVoted((prev) => !prev);
      setIsDownVoted(false);
    } catch (error) {
      toast.add({
        title:
          (error as Error).message ||
          `Failed to ${isUpVoted ? "remove" : "add"} upvote`,
        type: "error",
      });
    } finally {
      setUpVoteLoading(false);
    }
  }

  async function handleDownVote() {
    try {
      setDownVoteLoading(true);
      const res = await axios.post<{ success: boolean; message: string }>(
        `/api/article/downvote`,
        { articleId },
      );

      if (!res.data.success)
        return toast.add({
          title:
            res.data.message ||
            `Failed to ${isDownVoted ? "remove" : "add"} downvote`,
          type: "error",
        });

      setIsDownVoted((prev) => !prev);
      setIsUpVoted(false);
    } catch (error) {
      toast.add({
        title:
          (error as Error).message ||
          `Failed to ${isDownVoted ? "remove" : "add"} downvote`,
        type: "error",
      });
    } finally {
      setDownVoteLoading(false);
    }
  }
  return (
    <div className="fixed mt-28 cursor-pointer mx-auto flex w-full max-w-md flex-col items-center rounded-xl bg-background px-8 py-10 dark:border-border/75 dark:shadow-[0_0_20px_rgba(0,0,0,0.4)]">
      <div className="mb-4 flex items-center gap-4">
        <Avatar className="size-24 border">
          <AvatarImage alt="User avatar" src={image} />
          <AvatarFallback className="font-medium text-2xl">
            {name}
          </AvatarFallback>
        </Avatar>
      </div>
      <span
        className="font-medium text-2xl tracking-tight underline cursor-pointer"
        onClick={() => router.push(`/user/${userId}`)}
      >
        {name}
      </span>
      <span className="mt-1 text-muted-foreground">{email}</span>
      <span className="mt-1 text-muted-foreground">
        {readtime} • {date}
      </span>

      <div className="flex flex-wrap justify-center gap-2 mt-4">
        {tags.map((tag) => (
          <Badge variant="secondary" className="bg-primary/10 text-primary dark:bg-primary/15 dark:text-primary" key={tag.slug}>{tag.name}</Badge>
        ))}
      </div>

      <div className="mt-8 flex w-full items-center justify-center gap-2">
        <Button size="icon-lg" variant="outline" onClick={handleUpVote}>
          {upVoteLoading ? (
            <CircleNotchIcon size={28} className="size-4! animate-spin" />
          ) : (
            <ThumbsUpIcon
              size={28}
              weight={isUpVoted ? "fill" : "regular"}
              color={isUpVoted ? "blue" : "black"}
              className="size-4!"
            />
          )}
        </Button>
        <Button size="icon-lg" variant="outline" onClick={handleDownVote}>
          {downVoteLoading ? (
            <CircleNotchIcon size={28} className="size-4! animate-spin" />
          ) : (
            <ThumbsDownIcon
              size={28}
              weight={isDownVoted ? "fill" : "regular"}
              color={isDownVoted ? "red" : "black"}
              className="size-4!"
            />
          )}
        </Button>
        <Button size="icon-lg" variant="outline" onClick={handleBookmark}>
          {bookmarkLoading ? (
            <CircleNotchIcon size={28} className="size-4! animate-spin" />
          ) : (
            <BookmarkIcon
              size={28}
              weight={isBookmarked ? "fill" : "regular"}
              color={isBookmarked ? "violet" : "black"}
              className="size-4!"
            />
          )}
        </Button>
        <Button size="icon-lg" variant="outline">
          <ShareNetworkIcon size={28} className="size-4!" />
        </Button>
      </div>
    </div>
  );
}
