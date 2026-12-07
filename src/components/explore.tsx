"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { OrbitingSpheres } from "@/components/loader";
import { getPostStats } from "@/lib/getPostStats";
import { JSONContent } from "@tiptap/core";
import {
  MagnifyingGlassIcon,
  UserIcon,
  XIcon,
} from "@phosphor-icons/react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export interface ISearchPost {
  _id: string;
  slug: string;
  title: string;
  content: JSONContent;
  is_published: boolean;
  published_at: string | null;
  status: "draft" | "published";
  createdAt: string;
  image: string;
  author: string;
  authorId: string;
  authorImage: string;
}

export interface ISearchUser {
  _id: string;
  name: string;
  email: string;
  image: string;
}

export function Explore() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [posts, setPosts] = useState<ISearchPost[]>([]);
  const [users, setUsers] = useState<ISearchUser[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchedQuery, setSearchedQuery] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const trimmed = query.trim();

    if (!trimmed) return;

    const timeout = setTimeout(async () => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await axios.get<{
          success: boolean;
          message: string;
          data: { posts: ISearchPost[]; users: ISearchUser[] };
        }>("/api/search", {
          params: { q: trimmed },
          signal: controller.signal,
        });

        setSearchedQuery(trimmed);

        if (response.data.success) {
          setPosts(response.data.data.posts);
          setUsers(response.data.data.users);
        } else {
          setError(response.data.message);
        }
      } catch (error) {
        if (axios.isCancel(error)) return;

        console.error("Failed to search:", error);
        setSearchedQuery(trimmed);
        setError("Failed to load search results.");
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }, 300);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [query]);

  const trimmedQuery = query.trim();
  const isSearching =
    trimmedQuery.length > 0 && (isLoading || searchedQuery !== trimmedQuery);
  const hasResults = posts.length > 0 || users.length > 0;

  return (
    <div className="mx-auto w-full max-w-(--breakpoint-xl) py-2 xl:px-0">
      <h1 className="font-semibold text-[1.75rem] tracking-tight">Explore</h1>
      <p className="mt-1 text-muted-foreground">
        Search for posts by title and people by name or email.
      </p>

      <div className="relative mt-6 max-w-xl">
        <MagnifyingGlassIcon
          size={20}
          className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          autoFocus
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search posts and people..."
          className="h-12 pr-10 pl-12 text-base"
          aria-label="Search posts and people"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label="Clear search"
          >
            <XIcon size={16} />
          </button>
        )}
      </div>

      {!trimmedQuery ? (
        <Empty className="mt-16 border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <MagnifyingGlassIcon />
            </EmptyMedia>
            <EmptyTitle>Start exploring</EmptyTitle>
            <EmptyDescription>
              Type a post title, a person&apos;s name, or an email address to
              find posts and people.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : isSearching ? (
        <div className="mt-16 flex justify-center">
          <OrbitingSpheres size="md" className="m-auto" />
        </div>
      ) : error ? (
        <div className="mt-16 text-center text-destructive">{error}</div>
      ) : !hasResults ? (
        <Empty className="mt-16 border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <MagnifyingGlassIcon />
            </EmptyMedia>
            <EmptyTitle>No results for &ldquo;{trimmedQuery}&rdquo;</EmptyTitle>
            <EmptyDescription>
              Try a different title, name, or email address.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="mt-10 flex flex-col gap-12">
          <section>
            <h2 className="font-semibold text-lg tracking-tight">
              Posts{" "}
              <span className="font-normal text-muted-foreground">
                ({posts.length})
              </span>
            </h2>

            {posts.length > 0 ? (
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {posts.map((post) => (
                  <Card
                    key={post._id}
                    onClick={() => router.push(`/article/${post.slug}`)}
                    className="cursor-pointer gap-2 bg-muted/30 py-4 shadow-none transition-colors hover:bg-muted/60"
                  >
                    <CardContent className="px-4">
                      <Badge variant="secondary">
                        {`${getPostStats(post.content).readingTime} min read`}
                      </Badge>
                      <h3 className="mt-3 line-clamp-2 font-medium text-lg leading-snug tracking-[-0.015em]">
                        {post.title}
                      </h3>
                      <div className="mt-4 flex items-center gap-2">
                        <Avatar className="size-7">
                          <AvatarImage alt={post.author} src={post.authorImage} />
                          <AvatarFallback>{post.author?.[0]}</AvatarFallback>
                        </Avatar>
                        <span className="truncate text-sm font-medium text-muted-foreground">
                          {post.author}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-muted-foreground">
                No posts match your search.
              </p>
            )}
          </section>

          <section>
            <h2 className="font-semibold text-lg tracking-tight">
              People{" "}
              <span className="font-normal text-muted-foreground">
                ({users.length})
              </span>
            </h2>

            {users.length > 0 ? (
              <div className="mt-4 divide-y overflow-hidden rounded-xl border">
                {users.map((user) => (
                  <button
                    key={user._id}
                    type="button"
                    onClick={() => router.push(`/user/${user._id}`)}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/50"
                  >
                    <Avatar className="size-10">
                      <AvatarImage alt={user.name} src={user.image} />
                      <AvatarFallback>
                        {user.name?.[0] ?? <UserIcon />}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate font-medium">{user.name}</p>
                      <p className="truncate text-sm text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-muted-foreground">
                No people match your search.
              </p>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
