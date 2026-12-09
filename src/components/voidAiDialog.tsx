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
import { Sparkle, YoutubeLogoIcon } from "@phosphor-icons/react";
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
import { DEFAULT_AI_MODEL, MODEL_PROVIDERS } from "@/lib/aiModels";

export function VoidAIDialog() {
  const [youtubeLink, setYoutubeLink] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [model, setModel] = useState<Model>(DEFAULT_AI_MODEL);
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
              <YoutubeLogoIcon />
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
