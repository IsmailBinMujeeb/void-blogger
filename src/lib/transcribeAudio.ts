import { VideoFormat, VideoInfo, Ytdl } from "@distube/ytdl-core";
import { ChatGoogle } from "@langchain/google";
import { HumanMessage } from "@langchain/core/messages";

const yt = new Ytdl();

const llm = new ChatGoogle({
  model: "gemini-3.5-transcribe",
  apiKey: process.env.GOOGLE_API_KEY,
});

export async function transcribeAudio(
  info: VideoInfo,
  audioFormat: VideoFormat,
) {
  try {
    console.log("Downloading audio stream...");

    // Download directly through ytdl-core
    const audioStream = yt.download(info, {
      format: audioFormat,
    });

    const chunks: Buffer[] = [];

    for await (const chunk of audioStream) {
      chunks.push(Buffer.from(chunk));
    }

    const audioBuffer = Buffer.concat(chunks);

    console.log(
      `Audio downloaded: ${(audioBuffer.length / 1024).toFixed(2)} KB`,
    );

    // Convert to Base64
    const audioBase64 = audioBuffer.toString("base64");

    console.log("Sending audio to Gemini...");

    // Transcribe using LangChain
    const result = await llm.invoke([
      new HumanMessage({
        contentBlocks: [
          {
            type: "audio",
            mimeType: audioFormat.mimeType.split(";")[0],
            data: audioBase64,
          },
        ],
      }),
    ]);

    console.log("Transcription completed!");

    return result.text;
  } catch (error) {
    console.error("Transcription error:", error);
    throw error;
  }
}
