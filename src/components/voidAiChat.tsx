"use client";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { DEFAULT_AI_MODEL, MODEL_PROVIDERS } from "@/lib/aiModels";
import { Model } from "@/types/model";
import {
  CircleNotch,
  PaperPlaneRight,
  Sparkle,
  User,
} from "@phosphor-icons/react";
import axios from "axios";
import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface ChatSource {
  title: string;
  slug: string;
  status: "draft" | "published";
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  model?: string | null;
  createdAt?: string | Date;
  sources?: ChatSource[];
}

interface ChatResponse {
  success: boolean;
  message: string;
  data: {
    messages: ChatMessage[];
  };
}

interface SendResponse {
  success: boolean;
  message: string;
  data: {
    answer: string;
    model: Model;
    messages: ChatMessage[];
    sources: ChatSource[];
  };
}

const STARTER_PROMPTS = [
  "Summarize the main ideas across my articles.",
  "What themes do my drafts and published posts share?",
  "Which of my articles should I link together?",
  "What gaps should I write about next?",
];

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    return (
      (error.response?.data as { message?: string } | undefined)?.message ||
      error.message
    );
  }

  return (error as Error).message || "Something went wrong.";
}

export default function VoidAiChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [model, setModel] = useState<Model>(DEFAULT_AI_MODEL);
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const controller = new AbortController();

    (async () => {
      try {
        const response = await axios.get<ChatResponse>("/api/ai/chat", {
          signal: controller.signal,
        });

        if (response.data.success) {
          setMessages(response.data.data.messages ?? []);
        } else {
          throw new Error(response.data.message);
        }
      } catch (error) {
        if (axios.isCancel(error)) return;

        toast.add({
          title: "Failed to load your chat",
          description: getErrorMessage(error),
          type: "error",
        });
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    })();

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const viewport = scrollRef.current;
    if (!viewport) return;

    viewport.scrollTo({ top: viewport.scrollHeight, behavior: "smooth" });
  }, [messages, isSending]);

  async function sendMessage(rawMessage?: string) {
    const message = (rawMessage ?? input).trim();

    if (!message || isSending || isLoading) return;

    const optimisticMessage: ChatMessage = {
      role: "user",
      content: message,
      model,
      createdAt: new Date().toISOString(),
    };

    setInput("");
    setIsSending(true);
    setMessages((current) => [...current, optimisticMessage]);

    try {
      const response = await axios.post<SendResponse>("/api/ai/chat", {
        message,
        model,
      });

      if (!response.data.success) {
        throw new Error(response.data.message);
      }

      const { answer, model: usedModel, sources } = response.data.data;

      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: answer,
          model: usedModel,
          createdAt: new Date().toISOString(),
          sources,
        },
      ]);
    } catch (error) {
      setMessages((current) =>
        current.filter((item) => item !== optimisticMessage),
      );
      setInput((current) => (current ? current : message));

      toast.add({
        title: "Void AI could not respond",
        description: getErrorMessage(error),
        type: "error",
      });
    } finally {
      setIsSending(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendMessage();
    }
  }

  return (
    <div className="mx-auto flex h-[calc(100vh)] w-full flex-col overflow-hidden rounded-2xl border-none bg-background shadow-none">
      <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <img
              src="/void.png"
              alt="Image"
              className="inset-0 size-full object-cover"
            />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight">Void AI</h1>
            <p className="text-sm text-muted-foreground">
              Ask about your published articles and drafts.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden text-xs font-medium text-muted-foreground sm:inline">
            Model
          </span>
          <Select
            value={model}
            onValueChange={(value) => setModel(value as Model)}
          >
            <SelectTrigger className="w-[215px]" aria-label="Select AI model">
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end">
              {MODEL_PROVIDERS.map((provider) => (
                <SelectGroup key={provider.provider}>
                  <SelectLabel>{provider.provider}</SelectLabel>
                  {provider.models.map((item) => (
                    <SelectItem key={item.model} value={item.model}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="min-h-0 flex-1 overflow-y-auto scroll-smooth px-4 py-6 sm:px-6 scrollbar-hide"
      >
        {isLoading ? (
          <div className="flex h-full items-center justify-center">
            <CircleNotch
              className="animate-spin text-muted-foreground"
              size={24}
            />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Sparkle size={28} weight="fill" />
            </div>
            <h2 className="mt-4 text-xl font-semibold tracking-tight">
              Ask about your writing
            </h2>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              Void AI can search both your published articles and drafts to
              answer questions, connect ideas, and help you plan what to write
              next.
            </p>
            <div className="mt-6 grid w-full max-w-2xl gap-2 sm:grid-cols-2">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void sendMessage(prompt)}
                  className="rounded-xl border bg-muted/30 px-4 py-3 text-left text-sm transition-colors hover:bg-muted"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-6 max-w-4xl mx-auto ">
            {messages.map((message, index) => (
              <div
                key={`${message.createdAt ?? index}-${index}`}
                className={
                  message.role === "user"
                    ? "flex justify-end"
                    : "flex justify-start"
                }
              >
                <div
                  className={
                    message.role === "user"
                      ? "flex max-w-[85%] flex-row-reverse items-start gap-3"
                      : "flex max-w-[90%] items-start gap-3"
                  }
                >
                  <div
                    className={
                      message.role === "user"
                        ? "flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"
                        : "flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"
                    }
                  >
                    {message.role === "user" ? (
                      <User size={17} weight="bold" />
                    ) : (
                      <img
                        src="/void.png"
                        alt="Image"
                        className="inset-0 size-full object-cover"
                      />
                    )}
                  </div>

                  <div
                    className={
                      message.role === "user"
                        ? "rounded-2xl rounded-tr-sm bg-primary px-4 py-2.5 text-sm leading-relaxed text-primary-foreground"
                        : "rounded-2xl rounded-tl-sm bg-muted px-4 py-3 text-sm leading-relaxed"
                    }
                  >
                    <div
                      className={
                        message.role === "user"
                          ? "prose prose-sm prose-invert max-w-none break-words"
                          : "prose prose-sm dark:prose-invert max-w-none break-words"
                      }
                    >
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {message.content}
                      </ReactMarkdown>
                    </div>

                    {message.role === "assistant" &&
                      message.sources &&
                      message.sources.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5 border-t border-border/60 pt-3">
                          {message.sources.map((source) => (
                            <span
                              key={`${source.slug}-${source.status}`}
                              className="rounded-full bg-background px-2 py-1 text-[11px] text-muted-foreground"
                            >
                              {source.title}
                              {source.status === "draft" ? " · draft" : ""}
                            </span>
                          ))}
                        </div>
                      )}
                  </div>
                </div>
              </div>
            ))}

            {isSending && (
              <div className="flex justify-start">
                <div className="flex items-start gap-3">
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <img
                      src="/void.png"
                      alt="Image"
                      className="inset-0 size-full object-cover"
                    />
                  </div>
                  <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-sm bg-muted px-4 py-3">
                    <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.3s]" />
                    <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.15s]" />
                    <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground" />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="border-none p-3 sm:p-4">
        <div className="rounded-xl max-w-4xl mx-auto border bg-muted/20 p-2 transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/20">
          <Textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about your articles…"
            rows={2}
            maxLength={4000}
            disabled={isSending || isLoading}
            className="max-h-40 min-h-[52px] resize-none border-0 bg-transparent px-2 py-1 shadow-none focus-visible:border-0 focus-visible:ring-0 dark:bg-transparent"
          />
          <div className="flex items-center justify-between gap-3 px-1">
            <span className="text-[11px] text-muted-foreground">
              Enter to send · Shift + Enter for a new line
            </span>
            <Button
              type="submit"
              size="icon-lg"
              disabled={isSending || isLoading || !input.trim()}
              aria-label="Send message"
            >
              <PaperPlaneRight size={18} weight="fill" />
            </Button>
          </div>
        </div>
        <p className="mt-2 text-center text-[11px] text-muted-foreground">
          Void AI answers from your saved articles. It can still make mistakes.
        </p>
      </form>
    </div>
  );
}
