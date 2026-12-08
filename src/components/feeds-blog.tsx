import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { IArticle } from "@/models/articles.model";
import mongoose from "mongoose";
import { JSONContent } from "@tiptap/core";
import { getPostStats } from "@/lib/getPostStats";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { useRouter } from "next/navigation";
import EmptyState from "./empty-state";

dayjs.extend(relativeTime);

export interface IFeed extends IArticle {
  _id: mongoose.Types.ObjectId;
  title: string;
  slug: string;
  content: JSONContent;
  author: string;
  authorId: string;
  authorEmail: string;
  authorImage: string;
  image: string;
  vote: "upvote" | "downvote" | null;
  is_bookmarked: boolean;
  tags?: { name: string; slug: string }[];
}

const FeedsBlog = ({
  blogPosts,
  postsType = "post",
}: {
  blogPosts: IFeed[];
  postsType?: "draft" | "post";
}) => {
  const router = useRouter();
  return (
    <div className="mx-auto max-w-(--breakpoint-xl) py-2 xl:px-0">
      <div className="flex items-end justify-between">
        <h2 className="font-semibold text-[1.5rem] tracking-tight">
          Today&apos;s posts
        </h2>
        <Select defaultValue="recommended">
          <SelectTrigger className="w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="recommended">Recommended</SelectItem>
            <SelectItem value="latest">Latest</SelectItem>
            <SelectItem value="popular">Popular</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {!blogPosts.length && (
        <>
          <EmptyState
            title="No Articles Found"
            description="You don't have articles to read, right now. Create a new article."
          />
        </>
      )}
      <div className="mt-6 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
        {blogPosts.map((post) => (
          <Card
            className="gap-3 bg-muted/30 py-0 shadow-none cursor-pointer"
            key={post.title}
            onClick={() =>
              router.push(
                postsType === "post"
                  ? `/article/${post.slug}`
                  : `/edit/${post.slug}`,
              )
            }
          >
            <CardHeader className="p-1.5 pb-0">
              <div className="relative aspect-video w-full overflow-hidden rounded-lg">
                <img
                  alt={post.title}
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  src={post.image}
                />
              </div>
            </CardHeader>
            <CardContent className="px-4 pt-0 pb-5 flex flex-col justify-between">
              <div>
                <Badge variant="secondary">
                  {`${getPostStats(post.content as JSONContent).readingTime} min`}
                </Badge>

                <h3 className="mt-4 font-medium text-[1.4rem] text-xl tracking-[-0.015em]">
                  {post.title}
                </h3>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {post.tags &&
                    post.tags.map((tag) => (
                      <Badge
                        className="bg-primary/10 text-primary dark:bg-primary/15 dark:text-primary"
                        key={tag.slug}
                      >
                        {tag.name}
                      </Badge>
                    ))}
                </div>
              </div>
              <div className="mt-auto flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <img
                    alt={post.author}
                    className="size-8 rounded-full object-cover"
                    height={32}
                    src={post.authorImage}
                    width={32}
                  />
                  <span className="font-medium text-muted-foreground">
                    {post.author}
                  </span>
                </div>

                <span className="text-muted-foreground text-sm">
                  {dayjs(post.createdAt).fromNow()}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default FeedsBlog;
