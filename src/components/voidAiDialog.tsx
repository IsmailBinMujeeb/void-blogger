"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Sparkle } from "@phosphor-icons/react";
import { useState } from "react";
import { toast } from "./ui/toast";
import axios from "axios";
import { useRouter } from "next/navigation";
import { OrbitingSpheres } from "./loader";
import { InputGroupButton } from "./ui/input-group";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { ChevronDownIcon } from "lucide-react";
import { Model } from "@/types/model";

export const MODEL_PROVIDERS: {
  provider: string;
  models: { label: string; model: Model }[];
}[] = [
  {
    provider: "Open AI",
    models: [
      {
        label: "GPT OSS 120b",
        model: "openai/gpt-oss-120b",
      },
      {
        label: "GPT OSS 20b",
        model: "openai/gpt-oss-20b",
      },
    ],
  },
  {
    provider: "Gemini",
    models: [
      {
        label: "Gemini 2.5 Flash",
        model: "gemini-2.5-flash",
      },
      {
        label: "Gemini 2.5 Flash Lite",
        model: "gemini-2.5-flash-lite",
      },
      {
        label: "Gemini 3 Flash",
        model: "gemini-3-flash-preview",
      },
      {
        label: "Gemini 3 Flash Lite",
        model: "gemini-3-flash-lite",
      },
      {
        label: "Gemini 3.1 Flash Lite",
        model: "gemini-3.1-flash-lite",
      },
      {
        label: "Gemini 3.5 Flash Lite",
        model: "gemini-3.5-flash-lite",
      },
      {
        label: "Gemini 3.6 Flash",
        model: "gemini-3.6-flash",
      },
      {
        label: "Gemini 3.8 Flash",
        model: "gemini-3.8-flash",
      },
      {
        label: "Gemini Hydrogen",
        model: "gemini-4-hydrogen",
      },
    ],
  },
  {
    provider: "Gemma",
    models: [
      {
        label: "Gemma 4 26B A4B",
        model: "gemma-4-26b-a4b-it",
      },
      {
        label: "Gemma 4 31B",
        model: "gemma-4-31b-it",
      },
    ],
  },
];

export function VoidAIDialog() {
  const [youtubeLink, setYoutubeLink] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [model, setModel] = useState<Model>("gemini-2.5-flash");
  const router = useRouter();

  async function handleGenerate() {
    try {
      setIsLoading(true);
      if (!youtubeLink) {
        return toast.add({
          title: "Please paste youtube link into input box.",
          type: "error",
        });
      }

      const res = await axios.post<{
        success: boolean;
        message: string;
        data: { markdownContent: string };
      }>(`/api/article/generate`, { link: youtubeLink, model });

      if (res.status !== 200 || !res.data.success) {
        return toast.add({
          title: res.data.message || "Failed to generate article.",
          type: "error",
        });
      }

      router.replace(
        `/write?markdown=${encodeURIComponent(res.data.data.markdownContent)}`,
      );
    } catch (e) {
      console.log(e);
      toast.add({
        title: "Failed to generate article.",
        description: "Please check your link and try again.",
        type: "error",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Dialog>
      <form>
        <DialogTrigger
          render={
            <Button variant="ghost" size="icon-lg">
              <Sparkle color={"#432dd7"} />
            </Button>
          }
        />
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Void AI</DialogTitle>
          </DialogHeader>
          {isLoading ? (
            <>
              <OrbitingSpheres size="lg" className="m-auto" />
            </>
          ) : (
            <>
              <FieldGroup>
                <Field>
                  <Input
                    id="name-1"
                    name="name"
                    value={youtubeLink}
                    onChange={(e) => setYoutubeLink(e.target.value)}
                    placeholder="Youtube Link"
                  />
                </Field>
              </FieldGroup>
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={<InputGroupButton variant={"outline"} size="sm" />}
                >
                  {model}
                  <ChevronDownIcon />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuRadioGroup
                    value={model}
                    onValueChange={(v) => {
                      setModel(v);
                      console.log(v);
                    }}
                  >
                    <DropdownMenuGroup>
                      {MODEL_PROVIDERS.map((mp) => (
                        <div key={mp.provider}>
                          <DropdownMenuLabel>{mp.provider}</DropdownMenuLabel>
                          {mp.models.map((m) => (
                            <DropdownMenuRadioItem
                              value={m.model}
                              closeOnClick
                              key={m.model}
                            >
                              {m.label}
                            </DropdownMenuRadioItem>
                          ))}
                        </div>
                      ))}
                    </DropdownMenuGroup>
                  </DropdownMenuRadioGroup>
                </DropdownMenuContent>
              </DropdownMenu>
              <DialogFooter>
                <DialogClose
                  render={
                    <Button variant="outline" disabled={isLoading}>
                      Cancel
                    </Button>
                  }
                />
                <Button
                  type="submit"
                  disabled={isLoading}
                  onClick={handleGenerate}
                >
                  Generate
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </form>
    </Dialog>
  );
}
