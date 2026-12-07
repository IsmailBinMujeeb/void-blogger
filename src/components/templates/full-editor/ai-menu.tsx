"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "@/components/ui/toast";
import {
  DEFAULT_AI_MODEL,
  MODEL_PROVIDERS,
  getModelLabel,
} from "@/lib/aiModels";
import { Model } from "@/types/model";
import {
  CircleNotchIcon,
  MagicWandIcon,
  SparkleIcon,
  TextAaIcon,
  CheckCircleIcon,
  CaretDownIcon,
} from "@phosphor-icons/react";
import type { Editor } from "@tiptap/react";
import axios from "axios";
import { useState } from "react";

type AiAction = "continue" | "enhance" | "grammar";

const MODEL_STORAGE_KEY = "void-ai-model";

function getStoredModel(): Model {
  if (typeof window === "undefined") return DEFAULT_AI_MODEL;

  const stored = window.localStorage.getItem(MODEL_STORAGE_KEY);
  const isKnown = MODEL_PROVIDERS.some((provider) =>
    provider.models.some((item) => item.model === stored),
  );

  return isKnown ? (stored as Model) : DEFAULT_AI_MODEL;
}

function textToParagraphs(text: string) {
  return text
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .map((paragraph) => ({
      type: "paragraph",
      content: [{ type: "text", text: paragraph.replace(/\n/g, " ") }],
    }));
}

export function AiWritingMenu({ editor }: { editor: Editor | null }) {
  const [model, setModel] = useState<Model>(getStoredModel);
  const [isLoading, setIsLoading] = useState(false);

  function changeModel(value: string) {
    const next = value as Model;
    setModel(next);
    window.localStorage.setItem(MODEL_STORAGE_KEY, next);
  }

  async function runAction(action: AiAction) {
    if (!editor || !editor.isEditable) return;

    const { from, to, empty } = editor.state.selection;

    if (action !== "continue" && empty) {
      toast.add({
        title: "Select some text first.",
        description: "Highlight the text you want the AI to work on.",
        type: "error",
      });
      return;
    }

    const selectedText = empty
      ? ""
      : editor.state.doc.textBetween(from, to, "\n");
    const context = editor.state.doc.textBetween(0, from, "\n");

    setIsLoading(true);

    try {
      const response = await axios.post<{
        success: boolean;
        message: string;
        data: { text: string; model: Model };
      }>("/api/ai", {
        action,
        text: selectedText,
        context,
        model,
      });

      if (!response.data.success) {
        throw new Error(response.data.message || "AI request failed.");
      }

      const generated = response.data.data.text;

      if (action === "continue") {
        editor
          .chain()
          .focus()
          .insertContentAt(to, textToParagraphs(generated))
          .run();
      } else {
        editor
          .chain()
          .focus()
          .insertContentAt({ from, to }, textToParagraphs(generated))
          .run();
      }

      toast.add({
        title:
          action === "continue"
            ? "AI continuation added"
            : action === "enhance"
              ? "Selection enhanced"
              : "Grammar fixed",
        type: "success",
      });
    } catch (error) {
      let message = "Failed to generate AI response.";

      if (axios.isAxiosError(error)) {
        message =
          (error.response?.data as { message?: string } | undefined)?.message ||
          error.message;
      } else if (error instanceof Error) {
        message = error.message;
      }

      toast.add({ title: message, type: "error" });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="sm"
            disabled={!editor || isLoading}
            title="AI writing assistant"
          />
        }
      >
        {isLoading ? (
          <CircleNotchIcon className="animate-spin" />
        ) : (
          <SparkleIcon weight="fill" className="text-violet-600" />
        )}
        AI
        <CaretDownIcon className="size-3" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel>Writing assistant</DropdownMenuLabel>
        <DropdownMenuItem onClick={() => runAction("continue")}>
          <TextAaIcon />
          Continue writing
          <span className="ml-auto text-xs text-muted-foreground">
            Autocomplete
          </span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => runAction("enhance")}>
          <MagicWandIcon />
          Enhance selection
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => runAction("grammar")}>
          <CheckCircleIcon />
          Fix grammar
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuLabel className="flex items-center justify-between">
          <span>Model</span>
          <span className="text-xs font-normal text-muted-foreground">
            {getModelLabel(model)}
          </span>
        </DropdownMenuLabel>
        <div className="max-h-64 overflow-y-auto">
          <DropdownMenuRadioGroup value={model} onValueChange={changeModel}>
            <DropdownMenuGroup>
              {MODEL_PROVIDERS.map((provider) => (
                <div key={provider.provider}>
                  <DropdownMenuLabel className="text-xs text-muted-foreground">
                    {provider.provider}
                  </DropdownMenuLabel>
                  {provider.models.map((item) => (
                    <DropdownMenuRadioItem
                      key={item.model}
                      value={item.model}
                      closeOnClick
                    >
                      {item.label}
                    </DropdownMenuRadioItem>
                  ))}
                </div>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuRadioGroup>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
