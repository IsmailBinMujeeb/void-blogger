import { auth } from "@/lib/auth";
import { cleanAiText, getAiResponse } from "@/lib/ai";
import {
  DEFAULT_AI_MODEL,
  isSupportedModel,
} from "@/lib/aiModels";
import { Model } from "@/types/model";
import { NextRequest, NextResponse } from "next/server";

type AiAction = "continue" | "enhance" | "grammar";

const MAX_INPUT_LENGTH = 6000;

function buildPrompt(action: AiAction, text: string, context: string) {
  if (action === "continue") {
    const article = (context || text).slice(-MAX_INPUT_LENGTH).trim();

    if (!article) {
      return `You are an expert writing assistant embedded in a blog editor.
Write the opening two or three paragraphs of an engaging blog article. Return only the article text — no title, preamble, explanation, quotes, or code fences.`;
    }

    return `You are an expert writing assistant embedded in a blog editor. Continue the article from exactly where it stops.

Rules:
- Return ONLY the continuation text. No preamble, explanation, quotes, or code fences.
- Keep the same tone, voice, language, and formatting as the article.
- Write roughly 120-220 words, unless the article is in the middle of a list, in which case continue the list.
- Do not repeat any existing text.
- Do not add a title.

Article so far:
"""
${article}
"""

Continuation:`;
  }

  if (action === "grammar") {
    return `You are an expert copy editor. Fix only grammar, spelling, punctuation, and awkward phrasing in the text below.

Rules:
- Preserve the author's voice, tone, meaning, and language.
- Keep the length and structure close to the original.
- Return ONLY the corrected text. No explanation, quotes, or code fences.

Text:
"""
${text.slice(0, MAX_INPUT_LENGTH)}
"""

Corrected text:`;
  }

  return `You are an expert editor and writing coach. Rewrite the text below to make it clearer, more engaging, and more polished while preserving its meaning, facts, and language.

Rules:
- Improve clarity, flow, transitions, and readability.
- Do not invent new facts, statistics, or quotes.
- Keep approximately the same length and structure.
- Return ONLY the rewritten text. No explanation, quotes, or code fences.

Text:
"""
${text.slice(0, MAX_INPUT_LENGTH)}
"""

Rewritten text:`;
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      action,
      text = "",
      context = "",
      model: rawModel,
    }: {
      action?: AiAction;
      text?: string;
      context?: string;
      model?: Model;
    } = body;

    if (!action || !["continue", "enhance", "grammar"].includes(action)) {
      return NextResponse.json(
        { success: false, message: "Invalid AI action." },
        { status: 400 },
      );
    }

    if (action !== "continue" && (!text || !text.trim())) {
      return NextResponse.json(
        { success: false, message: "No text provided." },
        { status: 400 },
      );
    }

    const model =
      rawModel && isSupportedModel(rawModel) ? rawModel : DEFAULT_AI_MODEL;

    const prompt = buildPrompt(action, text, context);
    const response = await getAiResponse(prompt, model);
    const cleaned = cleanAiText(response);

    if (!cleaned) {
      return NextResponse.json(
        { success: false, message: "The AI returned an empty response." },
        { status: 502 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "AI response generated",
      data: { text: cleaned, model },
    });
  } catch (error) {
    console.error("AI error:", error);

    return NextResponse.json(
      {
        success: false,
        message: (error as Error).message || "Failed to generate AI response.",
      },
      { status: 500 },
    );
  }
}
