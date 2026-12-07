import { Model } from "@/types/model";

export const DEFAULT_AI_MODEL: Model = "gemini-2.5-flash";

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

export const SUPPORTED_MODELS = MODEL_PROVIDERS.flatMap((provider) =>
  provider.models.map((item) => item.model),
);

export function isSupportedModel(model: unknown): model is Model {
  return (
    typeof model === "string" &&
    (SUPPORTED_MODELS as string[]).includes(model)
  );
}

export function getModelLabel(model: Model) {
  for (const provider of MODEL_PROVIDERS) {
    const match = provider.models.find((item) => item.model === model);
    if (match) return match.label;
  }

  return model;
}
