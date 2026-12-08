"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { authClient } from "@/lib/authClient";
import { cn } from "@/lib/utils";
import {
  ArrowBendUpLeftIcon,
  ChatCircleDotsIcon,
  CircleNotchIcon,
  PaperPlaneTiltIcon,
  ThumbsDownIcon,
  ThumbsUpIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import axios from "axios";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";

dayjs.extend(relativeTime);

type VoteType = "upvote" | "downvote";

interface CurrentUser {
  id: string;
  name: string;
  image?: string | null;
}

export interface CommentData {
  _id: string;
  content: string;
  parent_id: string | null;
  createdAt: string;
  updatedAt?: string;
  author: string;
  authorId: string;
  authorEmail?: string;
  authorImage?: string | null;
  upvotes: number;
  downvotes: number;
  vote: VoteType | null;
}

interface CommentNode extends CommentData {
  replies: CommentNode[];
}

interface CommentsResponse {
  success: boolean;
  message: string;
  data: CommentData[];
}

interface VoteResponse {
  success: boolean;
  message: string;
  data: {
    upvotes: number;
    downvotes: number;
    vote: VoteType | null;
  } | null;
}

const MAX_COMMENT_LENGTH = 2000;

function getInitials(name: string) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return initials || "?";
}

function getErrorMessage(error: unknown, fallback: string) {
  if (axios.isAxiosError(error)) {
    const message = (
      error.response?.data as { message?: string } | undefined
    )?.message;

    if (message) return message;
  }

  if (error instanceof Error && error.message) return error.message;

  return fallback;
}

function buildTree(comments: CommentData[]): CommentNode[] {
  const nodes = new Map<string, CommentNode>();

  comments.forEach((comment) => {
    nodes.set(String(comment._id), { ...comment, replies: [] });
  });

  const roots: CommentNode[] = [];

  nodes.forEach((node) => {
    const parent = node.parent_id
      ? nodes.get(String(node.parent_id))
      : undefined;

    if (parent) {
      parent.replies.push(node);
    } else {
      roots.push(node);
    }
  });

  const byNewest = (a: CommentNode, b: CommentNode) =>
    dayjs(b.createdAt).valueOf() - dayjs(a.createdAt).valueOf();
  const byOldest = (a: CommentNode, b: CommentNode) =>
    dayjs(a.createdAt).valueOf() - dayjs(b.createdAt).valueOf();

  const sortReplies = (list: CommentNode[]) => {
    list.sort(byOldest);
    list.forEach((node) => sortReplies(node.replies));
  };

  roots.sort(byNewest);
  roots.forEach((root) => sortReplies(root.replies));

  return roots;
}

function withVote(comment: CommentData, voteType: VoteType): CommentData {
  const previous = comment.vote;
  let upvotes = comment.upvotes;
  let downvotes = comment.downvotes;
  let vote: VoteType | null = voteType;

  if (previous === voteType) {
    vote = null;

    if (voteType === "upvote") upvotes = Math.max(0, upvotes - 1);
    else downvotes = Math.max(0, downvotes - 1);
  } else {
    if (previous === "upvote") upvotes = Math.max(0, upvotes - 1);
    if (previous === "downvote") downvotes = Math.max(0, downvotes - 1);

    if (voteType === "upvote") upvotes += 1;
    else downvotes += 1;
  }

  return { ...comment, upvotes, downvotes, vote };
}

function removeWithReplies(list: CommentData[], commentId: string) {
  const ids = new Set([commentId]);
  let changed = true;

  while (changed) {
    changed = false;

    list.forEach((comment) => {
      if (
        comment.parent_id &&
        ids.has(comment.parent_id) &&
        !ids.has(comment._id)
      ) {
        ids.add(comment._id);
        changed = true;
      }
    });
  }

  return list.filter((comment) => !ids.has(comment._id));
}

export function Comments({ articleId }: { articleId: string }) {
  const { data: session, isPending: isSessionPending } = authClient.useSession();

  const [comments, setComments] = useState<CommentData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [votingId, setVotingId] = useState<string | null>(null);

  const currentUser: CurrentUser | null = session?.user
    ? {
        id: session.user.id,
        name: session.user.name,
        image: session.user.image,
      }
    : null;

  const tree = useMemo(() => buildTree(comments), [comments]);

  const loadComments = useCallback(
    () =>
      axios
        .get<CommentsResponse>("/api/comment", {
          params: { articleId },
        })
        .then((response) => {
          if (!response.data.success) {
            throw new Error(response.data.message || "Failed to load comments");
          }

          return response.data.data ?? [];
        }),
    [articleId],
  );

  useEffect(() => {
    let cancelled = false;

    void loadComments()
      .then((data) => {
        if (cancelled) return;

        setComments(data);
        setError(null);
      })
      .catch((loadError) => {
        if (cancelled) return;

        setError(getErrorMessage(loadError, "Failed to load comments"));
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [loadComments]);

  const retryLoad = () => {
    setIsLoading(true);
    setError(null);

    void loadComments()
      .then((data) => {
        setComments(data);
        setError(null);
      })
      .catch((loadError) =>
        setError(getErrorMessage(loadError, "Failed to load comments")),
      )
      .finally(() => setIsLoading(false));
  };

  const createComment = useCallback(
    async (content: string, parentId: string | null) => {
      try {
        const response = await axios.post<{
          success: boolean;
          message: string;
          data: CommentData;
        }>("/api/comment", { articleId, content, parentId });

        if (!response.data.success) {
          throw new Error(response.data.message || "Failed to post comment");
        }

        setComments((previous) => [...previous, response.data.data]);
        toast.add({
          title: parentId ? "Reply posted" : "Comment posted",
          type: "success",
        });

        return true;
      } catch (createError) {
        toast.add({
          title: getErrorMessage(createError, "Failed to post comment"),
          type: "error",
        });

        return false;
      }
    },
    [articleId],
  );

  const handleVote = useCallback(
    async (commentId: string, voteType: VoteType) => {
      const snapshot = comments;

      setVotingId(commentId);
      setComments((previous) =>
        previous.map((comment) =>
          comment._id === commentId ? withVote(comment, voteType) : comment,
        ),
      );

      try {
        const response = await axios.post<VoteResponse>("/api/comment/vote", {
          commentId,
          voteType,
        });

        if (!response.data.success || !response.data.data) {
          throw new Error(response.data.message || "Failed to update vote");
        }

        const { upvotes, downvotes, vote } = response.data.data;

        setComments((previous) =>
          previous.map((comment) =>
            comment._id === commentId
              ? { ...comment, upvotes, downvotes, vote }
              : comment,
          ),
        );
      } catch (voteError) {
        setComments(snapshot);
        toast.add({
          title: getErrorMessage(voteError, "Failed to update vote"),
          type: "error",
        });
      } finally {
        setVotingId(null);
      }
    },
    [comments],
  );

  const handleDelete = useCallback(
    async (commentId: string) => {
      if (
        !window.confirm(
          "Delete this comment? Any replies to it will be deleted too.",
        )
      ) {
        return;
      }

      const snapshot = comments;

      setComments((previous) => removeWithReplies(previous, commentId));

      try {
        const response = await axios.delete<{
          success: boolean;
          message: string;
        }>(`/api/comment/${commentId}`);

        if (!response.data.success) {
          throw new Error(response.data.message || "Failed to delete comment");
        }

        toast.add({ title: "Comment deleted", type: "success" });
      } catch (deleteError) {
        setComments(snapshot);
        toast.add({
          title: getErrorMessage(deleteError, "Failed to delete comment"),
          type: "error",
        });
      }
    },
    [comments],
  );

  const handleReply = useCallback(
    (commentId: string, content: string) => createComment(content, commentId),
    [createComment],
  );

  return (
    <section className="mx-auto mt-20 mb-28 w-full max-w-3xl px-6">
      <div className="flex items-end justify-between gap-4 border-b pb-4">
        <div className="flex items-center gap-2">
          <ChatCircleDotsIcon
            className="text-muted-foreground"
            size={22}
            weight="duotone"
          />
          <h2 className="font-medium text-2xl tracking-tight">Comments</h2>
          {!isLoading && !error && (
            <span className="rounded-full bg-muted px-2 py-0.5 font-medium text-muted-foreground text-xs tabular-nums">
              {comments.length}
            </span>
          )}
        </div>
        <span className="hidden text-muted-foreground text-xs sm:block">
          Be kind. Stay on topic.
        </span>
      </div>

      {!isSessionPending &&
        (currentUser ? (
          <CommentComposer
            onSubmit={(content) => createComment(content, null)}
            placeholder="Share your thoughts..."
            user={currentUser}
          />
        ) : (
          <div className="mt-6 rounded-xl border bg-muted/30 p-5 text-muted-foreground text-sm">
            <Link
              className="font-medium text-primary underline-offset-4 hover:underline"
              href="/login"
            >
              Sign in
            </Link>{" "}
            to join the conversation.
          </div>
        ))}

      {isLoading ? (
        <div className="flex items-center justify-center gap-3 py-16 text-muted-foreground text-sm">
          <CircleNotchIcon className="size-5 animate-spin" />
          Loading comments…
        </div>
      ) : error ? (
        <div className="mt-8 flex flex-col items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-destructive text-sm">
          <p>{error}</p>
          <Button onClick={retryLoad} size="sm" variant="outline">
            Try again
          </Button>
        </div>
      ) : tree.length === 0 ? (
        <div className="py-16 text-center">
          <p className="font-medium">No comments yet</p>
          <p className="mt-1 text-muted-foreground text-sm">
            Start the conversation — your thoughts are welcome.
          </p>
        </div>
      ) : (
        <div className="mt-10 flex flex-col gap-8">
          {tree.map((comment) => (
            <CommentItem
              comment={comment}
              currentUser={currentUser}
              key={comment._id}
              onDelete={handleDelete}
              onReply={handleReply}
              onVote={handleVote}
              votingId={votingId}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function CommentItem({
  comment,
  currentUser,
  votingId,
  onVote,
  onReply,
  onDelete,
}: {
  comment: CommentNode;
  currentUser: CurrentUser | null;
  votingId: string | null;
  onVote: (commentId: string, voteType: VoteType) => void;
  onReply: (commentId: string, content: string) => Promise<boolean>;
  onDelete: (commentId: string) => void;
}) {
  const [isReplying, setIsReplying] = useState(false);
  const isOwn = currentUser?.id === comment.authorId;

  return (
    <article className="flex gap-3">
      <Avatar className="size-9 border">
        {comment.authorImage ? (
          <AvatarImage alt={comment.author} src={comment.authorImage} />
        ) : null}
        <AvatarFallback className="text-xs">
          {getInitials(comment.author)}
        </AvatarFallback>
      </Avatar>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <Link
            className="font-medium text-sm hover:underline"
            href={`/user/${comment.authorId}`}
          >
            {comment.author}
          </Link>
          <span className="text-muted-foreground text-xs">
            {dayjs(comment.createdAt).fromNow()}
          </span>
        </div>

        <p className="mt-1 whitespace-pre-wrap break-words text-foreground/90 text-sm leading-relaxed">
          {comment.content}
        </p>

        <div className="mt-2 flex flex-wrap items-center gap-1">
          <ReactionButton
            active={comment.vote === "upvote"}
            activeClassName="text-primary"
            count={comment.upvotes}
            disabled={votingId !== null}
            icon={
              <ThumbsUpIcon
                size={14}
                weight={comment.vote === "upvote" ? "fill" : "regular"}
              />
            }
            label="Like comment"
            onClick={() => onVote(comment._id, "upvote")}
          />
          <ReactionButton
            active={comment.vote === "downvote"}
            activeClassName="text-destructive"
            count={comment.downvotes}
            disabled={votingId !== null}
            icon={
              <ThumbsDownIcon
                size={14}
                weight={comment.vote === "downvote" ? "fill" : "regular"}
              />
            }
            label="Dislike comment"
            onClick={() => onVote(comment._id, "downvote")}
          />

          <span className="mx-1 h-4 w-px bg-border" aria-hidden="true" />

          {currentUser && (
            <button
              className="inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-muted-foreground text-xs transition-colors hover:bg-muted hover:text-foreground"
              onClick={() => setIsReplying((previous) => !previous)}
              type="button"
            >
              <ArrowBendUpLeftIcon size={14} />
              Reply
            </button>
          )}

          {isOwn && (
            <button
              className="inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-muted-foreground text-xs transition-colors hover:bg-destructive/10 hover:text-destructive"
              onClick={() => onDelete(comment._id)}
              type="button"
            >
              <TrashIcon size={14} />
              Delete
            </button>
          )}
        </div>

        {isReplying && currentUser && (
          <CommentComposer
            autoFocus
            compact
            onCancel={() => setIsReplying(false)}
            onSubmit={async (content) => {
              const posted = await onReply(comment._id, content);

              if (posted) setIsReplying(false);

              return posted;
            }}
            placeholder={`Reply to ${comment.author}...`}
            submitLabel="Reply"
            user={currentUser}
          />
        )}

        {comment.replies.length > 0 && (
          <div className="mt-5 flex flex-col gap-5 border-l pl-4 sm:pl-5">
            {comment.replies.map((reply) => (
              <CommentItem
                comment={reply}
                currentUser={currentUser}
                key={reply._id}
                onDelete={onDelete}
                onReply={onReply}
                onVote={onVote}
                votingId={votingId}
              />
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

function ReactionButton({
  active,
  count,
  disabled,
  icon,
  label,
  onClick,
  activeClassName,
}: {
  active: boolean;
  count: number;
  disabled: boolean;
  icon: ReactNode;
  label: string;
  onClick: () => void;
  activeClassName: string;
}) {
  return (
    <button
      aria-label={label}
      aria-pressed={active}
      className={cn(
        "inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-muted-foreground text-xs transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-50",
        active && activeClassName,
      )}
      disabled={disabled}
      onClick={onClick}
      type="button"
    >
      {icon}
      {count > 0 && <span className="tabular-nums">{count}</span>}
    </button>
  );
}

function CommentComposer({
  user,
  placeholder = "Write a comment...",
  submitLabel = "Comment",
  compact = false,
  autoFocus = false,
  onSubmit,
  onCancel,
}: {
  user: CurrentUser;
  placeholder?: string;
  submitLabel?: string;
  compact?: boolean;
  autoFocus?: boolean;
  onSubmit: (content: string) => Promise<boolean>;
  onCancel?: () => void;
}) {
  const [value, setValue] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const content = value.trim();

    if (!content || isSubmitting) return;

    setIsSubmitting(true);

    try {
      const posted = await onSubmit(content);

      if (posted) setValue("");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      className={cn("flex gap-3", compact ? "mt-4" : "mt-6")}
      onSubmit={handleSubmit}
    >
      <Avatar className={cn("border", compact ? "size-7" : "size-9")}>
        {user.image ? (
          <AvatarImage alt={user.name} src={user.image} />
        ) : null}
        <AvatarFallback className="text-xs">
          {getInitials(user.name)}
        </AvatarFallback>
      </Avatar>

      <div className="min-w-0 flex-1">
        <Textarea
          autoFocus={autoFocus}
          className={cn(
            "resize-none bg-muted/40",
            compact ? "min-h-16" : "min-h-24",
          )}
          maxLength={MAX_COMMENT_LENGTH}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => {
            if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
          placeholder={placeholder}
          value={value}
        />

        <div className="mt-2 flex items-center justify-between gap-3">
          <span
            className={cn(
              "text-xs tabular-nums",
              value.length > MAX_COMMENT_LENGTH * 0.9
                ? "text-destructive"
                : "text-muted-foreground",
            )}
          >
            {value.length}/{MAX_COMMENT_LENGTH}
          </span>

          <div className="flex items-center gap-2">
            {onCancel && (
              <Button
                onClick={onCancel}
                size="sm"
                type="button"
                variant="ghost"
              >
                Cancel
              </Button>
            )}
            <Button
              disabled={!value.trim() || isSubmitting}
              size="sm"
              type="submit"
            >
              {isSubmitting ? (
                <CircleNotchIcon className="animate-spin" />
              ) : (
                <PaperPlaneTiltIcon />
              )}
              {submitLabel}
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
}
