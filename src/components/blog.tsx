import { CalendarDays, Dot, Mails, User } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { IFeed } from "./feeds-blog";

dayjs.extend(relativeTime);

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
};

export default function Blog({ posts, user }: { posts: IFeed[], user: string }) {
  return (
    <section className="mx-auto max-w-7xl py-4">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-1">
        {posts.map((post) => (
          <Link href={`/article/${post.slug}`} key={post.slug}>
            <div className="flex flex-col gap-x-6 gap-y-4 rounded-xl bg-muted p-2.5 pb-4 transition-colors hover:bg-muted/50 sm:flex-row sm:items-center sm:pe-4 sm:pb-3">
              <img
                alt={post.title}
                className="aspect-video w-full rounded-lg bg-muted object-cover sm:aspect-square sm:max-w-40"
                src={post.cover_image}
              />
              <div className="px-1 sm:px-0">
                <h3 className="text-pretty font-medium text-xl tracking-[-0.015em]">
                  {post.title}
                </h3>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {post.tags && post.tags.map((tag) => (
                    <Badge
                      className="bg-primary/10 text-primary dark:bg-primary/15 dark:text-primary"
                      key={tag.slug}
                    >
                      {tag.name}
                    </Badge>
                  ))}
                </div>
                <div className="mt-4 flex items-center gap-1">
                  <div className="flex items-center gap-1.5 text-muted-foreground text-sm">
                    <CalendarDays className="h-4 w-4" />{" "}
                    {dayjs(post.createdAt as unknown as string).fromNow()}
                  </div>
                  <Dot className="text-muted-foreground" />
                  <div className="flex items-center gap-1.5 text-muted-foreground text-sm">
                    <User className="h-4 w-4" /> {user}
                  </div>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <Button className="mx-auto mt-16 flex" size="lg" variant="secondary">
        Load more articles
      </Button>
    </section>
  );
}
