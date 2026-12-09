import { Model } from "@/types/model";
import { GoogleGenAI } from "@google/genai";
import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY ?? process.env.GOOGLE_API_KEY ?? "",
});

/**
 * Sends a single-turn prompt to the selected model provider.
 * Groq-hosted (OpenAI OSS) models are detected by their `oss` identifier.
 */
export async function getAiResponse(prompt: string, model: Model) {
  if (model.includes("oss")) {
    const completion = await groq.chat.completions.create({
      messages: [{ role: "user", content: prompt }],
      model,
      temperature: 0.7,
      max_tokens: 2048,
    });

    return completion.choices[0]?.message?.content ?? "";
  }

  const response = await ai.models.generateContent({
    model: model || "gemini-2.5-flash",
    contents: prompt,
    config: {
      temperature: 0.7,
      maxOutputTokens: 2048,
    },
  });

  return response.text ?? "";
}

export interface AiChatMessage {
  role: "user" | "assistant";
  content: string;
}

/**
 * Sends a multi-turn conversation to the selected model. Used by Void AI chat,
 * where the author's articles are supplied as a system-level context block.
 */
export async function getAiChatResponse(
  messages: AiChatMessage[],
  model: Model,
  systemInstruction: string,
) {
  if (model.includes("oss")) {
    const completion = await groq.chat.completions.create({
      messages: [
        { role: "system" as const, content: systemInstruction },
        ...messages.map((message) => ({
          role:
            message.role === "assistant"
              ? ("assistant" as const)
              : ("user" as const),
          content: message.content,
        })),
      ],
      model,
      temperature: 0.5,
      max_tokens: 4096,
    });

    return completion.choices[0]?.message?.content ?? "";
  }

  // Gemma models do not accept a separate system instruction, so prepend it to
  // the first user turn instead.
  const supportsSystemInstruction = !model.startsWith("gemma");
  let conversation = messages.map((message) => ({
    role: message.role === "assistant" ? "model" : "user",
    parts: [{ text: message.content }],
  }));

  if (!supportsSystemInstruction && conversation.length) {
    conversation = conversation.map((message, index) =>
      index === 0
        ? {
            ...message,
            parts: [
              {
                text: `${systemInstruction}\n\n${message.parts[0]?.text ?? ""}`,
              },
            ],
          }
        : message,
    );
  }

  const response = await ai.models.generateContent({
    model: model || "gemini-2.5-flash",
    contents: conversation,
    config: {
      temperature: 0.5,
      maxOutputTokens: 4096,
      ...(supportsSystemInstruction ? { systemInstruction } : {}),
    },
  });

  return response.text ?? "";
}

/**
 * Models sometimes wrap their answer in quotes or markdown fences. Remove
 * those so the result can be inserted directly into the editor.
 */
export function cleanAiText(value: string) {
  let text = value.trim();

  const fenceMatch = text.match(/^```(?:[a-zA-Z]+)?\s*\n?([\s\S]*?)\n?```$/);
  if (fenceMatch) {
    text = fenceMatch[1].trim();
  }

  if (
    (text.startsWith('"') && text.endsWith('"')) ||
    (text.startsWith("“") && text.endsWith("”"))
  ) {
    text = text.slice(1, -1).trim();
  }

  return text;
}
