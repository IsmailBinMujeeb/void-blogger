"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { toast } from "@/components/ui/toast";
import { isValidSlug, sanitizeSlugInput, slugify } from "@/lib/slug";
import {
  CircleNotchIcon,
  GlobeIcon,
  PlusIcon,
  TagIcon,
  XIcon,
} from "@phosphor-icons/react";
import { KeyboardEvent, useState } from "react";

const MAX_TAGS = 10;
const MAX_TAG_LENGTH = 24;

export interface PublishPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialSlug: string;
  initialTags?: string[];
  onPublish: (data: { slug: string; tags: string[] }) => Promise<void>;
}

export function PublishPanel({
  open,
  onOpenChange,
  initialSlug,
  initialTags = [],
  onPublish,
}: PublishPanelProps) {
  const [slug, setSlug] = useState(initialSlug);
  const [tags, setTags] = useState<string[]>(initialTags);
  const [tagInput, setTagInput] = useState("");
  const [slugError, setSlugError] = useState<string | null>(null);
  const [isPublishing, setIsPublishing] = useState(false);

  function addTag() {
    const name = tagInput.trim().replace(/\s+/g, " ");

    if (!name) {
      setTagInput("");
      return;
    }

    if (name.length > MAX_TAG_LENGTH) {
      toast.add({
        title: `Tags must be ${MAX_TAG_LENGTH} characters or fewer.`,
        type: "error",
      });
      return;
    }

    if (tags.length >= MAX_TAGS) {
      toast.add({
        title: `You can add up to ${MAX_TAGS} tags.`,
        type: "error",
      });
      return;
    }

    if (tags.some((tag) => tag.toLowerCase() === name.toLowerCase())) {
      setTagInput("");
      return;
    }

    setTags((current) => [...current, name]);
    setTagInput("");
  }

  function removeTag(tagToRemove: string) {
    setTags((current) => current.filter((tag) => tag !== tagToRemove));
  }

  function handleTagKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      addTag();
    }

    if (event.key === "Backspace" && !tagInput && tags.length) {
      setTags((current) => current.slice(0, -1));
    }
  }

  async function handlePublish() {
    const finalSlug = slugify(slug);

    if (!isValidSlug(finalSlug)) {
      setSlugError(
        "Slug must be at least 3 characters and may only contain letters, numbers, and hyphens.",
      );
      return;
    }

    setSlugError(null);
    setIsPublishing(true);

    try {
      await onPublish({ slug: finalSlug, tags });
      onOpenChange(false);
    } catch {
      // The page already reports the failure with a toast. Keep the panel open
      // so the user can retry.
    } finally {
      setIsPublishing(false);
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md">
        <SheetHeader className="border-b">
          <SheetTitle>Publish article</SheetTitle>
          <SheetDescription>
            Choose the URL for your post and add tags to help readers find it.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-4">
          <FieldGroup className="gap-8">
            <Field data-invalid={Boolean(slugError)}>
              <FieldLabel htmlFor="publish-slug">Slug</FieldLabel>
              <Input
                id="publish-slug"
                value={slug}
                aria-invalid={Boolean(slugError)}
                placeholder="my-article-title"
                onChange={(event) => {
                  setSlug(sanitizeSlugInput(event.target.value));
                  if (slugError) setSlugError(null);
                }}
              />
              {slugError ? (
                <FieldError>{slugError}</FieldError>
              ) : (
                <FieldDescription className="break-all">
                  Your post will be available at{" "}
                  <span className="font-medium text-foreground">
                    /article/{slugify(slug) || "..."}
                  </span>
                </FieldDescription>
              )}
            </Field>

            <Field>
              <FieldLabel htmlFor="publish-tags">Tags</FieldLabel>
              <div className="flex gap-2">
                <Input
                  id="publish-tags"
                  value={tagInput}
                  placeholder="Add a tag and press Enter"
                  onChange={(event) => setTagInput(event.target.value)}
                  onKeyDown={handleTagKeyDown}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={addTag}
                  disabled={!tagInput.trim() || tags.length >= MAX_TAGS}
                >
                  <PlusIcon /> Add
                </Button>
              </div>
              <FieldDescription>
                Press Enter or comma to add. Up to {MAX_TAGS} tags,{" "}
                {MAX_TAG_LENGTH} characters each.
              </FieldDescription>

              {tags.length > 0 ? (
                <div className="mt-2 flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <Badge
                      key={tag}
                      variant="secondary"
                      className="gap-1 py-1 pr-1 pl-2 text-sm"
                    >
                      <TagIcon className="size-3" />
                      {tag}
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        className="rounded-full p-0.5 text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
                        aria-label={`Remove tag ${tag}`}
                      >
                        <XIcon className="size-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-sm text-muted-foreground">
                  No tags added yet.
                </p>
              )}
            </Field>
          </FieldGroup>
        </div>

        <SheetFooter className="border-t">
          <Button
            type="button"
            className="w-full"
            disabled={isPublishing}
            onClick={handlePublish}
          >
            {isPublishing ? (
              <CircleNotchIcon className="animate-spin" />
            ) : (
              <GlobeIcon weight="fill" />
            )}
            {isPublishing ? "Publishing..." : "Publish"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
