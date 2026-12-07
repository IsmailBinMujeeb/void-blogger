"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "@/components/ui/toast";
import { uploadImage } from "@/lib/uploadImage";
import {
  CircleNotchIcon,
  ImageSquareIcon,
  TrashIcon,
  UploadSimpleIcon,
} from "@phosphor-icons/react";
import { cn } from "cn";
import { ChangeEvent, DragEvent, useRef, useState } from "react";

const MAX_FILE_SIZE = 8 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export function CoverInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (url: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  async function handleFile(file: File) {
    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.add({
        title: "Please choose a JPEG, PNG, WebP, or GIF image.",
        type: "error",
      });
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      toast.add({ title: "Image must be smaller than 8 MB.", type: "error" });
      return;
    }

    setIsUploading(true);

    try {
      const url = await uploadImage(file, "/api/article/cover");
      onChange(url);
      toast.add({ title: "Cover image uploaded", type: "success" });
    } catch (error) {
      toast.add({
        title: (error as Error).message || "Failed to upload cover image.",
        type: "error",
      });
    } finally {
      setIsUploading(false);
    }
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (file) void handleFile(file);
  }

  function handleDrop(event: DragEvent<HTMLButtonElement>) {
    event.preventDefault();
    setIsDragging(false);

    const file = event.dataTransfer.files?.[0];
    if (file) void handleFile(file);
  }

  return (
    <div className="gap-3 mb-4">
      {/* <CardHeader>
        <CardTitle>Cover image</CardTitle>
        <CardDescription>
          This image appears at the top of your post and on feed cards.
          Recommended size is <strong>1600 × 900 px (16:9)</strong>, minimum
          1200 × 675 px. JPG, PNG, WebP or GIF, up to 8 MB.
        </CardDescription>
      </CardHeader> */}
      <CardContent>
        {value ? (
          <div className="max-w-3xl mx-auto">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={isUploading}
                onClick={() => inputRef.current?.click()}
              >
                <UploadSimpleIcon /> Change cover
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={isUploading}
                onClick={() => onChange("")}
              >
                <TrashIcon /> Remove
              </Button>
            </div>
            <div className="relative aspect-video w-full overflow-hidden rounded-lg border-none bg-muted">
              <img
                src={value}
                alt="Article cover preview"
                className="w-full object-center"
              />
              {isUploading && (
                <div className="absolute inset-0 flex items-center justify-center bg-background/70">
                  <CircleNotchIcon className="size-6 animate-spin" />
                </div>
              )}
            </div>
          </div>
        ) : (
          <button
            type="button"
            disabled={isUploading}
            onClick={() => inputRef.current?.click()}
            onDragOver={(event) => {
              event.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={cn(
              "flex aspect-video w-full max-w-3xl mx-auto flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-muted/30 px-6 text-center transition-colors outline-none",
              "hover:border-ring hover:bg-muted/60 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-60",
              isDragging && "border-ring bg-muted/60 ring-3 ring-ring/30",
            )}
          >
            {isUploading ? (
              <>
                <CircleNotchIcon className="size-8 animate-spin text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  Uploading cover...
                </span>
              </>
            ) : (
              <>
                <ImageSquareIcon className="size-8 text-muted-foreground" />
                <span className="font-medium">Add a cover image</span>
                <span className="text-sm text-muted-foreground">
                  Click to browse or drag and drop
                </span>
              </>
            )}
          </button>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={handleInputChange}
        />
      </CardContent>
    </div>
  );
}
