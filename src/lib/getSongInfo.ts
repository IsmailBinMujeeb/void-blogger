import { Ytdl } from "@distube/ytdl-core";

const yt = new Ytdl();

export async function getSongInfo(url: string) {
  const info = await yt.getInfo(url);

  const detail = info.videoDetails;

  const audioFormat = info.formats.find(
    (format) =>
      format.hasAudio &&
      !format.hasVideo &&
      !format.isDrm &&
      !format.isOtf &&
      format.mimeType?.includes("audio/mp4"),
  );

  if (!audioFormat) {
    throw new Error("No suitable audio format found");
  }

  return {
    info,
    audioFormat,
    song: {
      title: detail.title,
      length: detail.lengthSeconds,
      youtubeUrl: url,
      thumbnailUrl: detail.thumbnails[detail.thumbnails.length - 1]?.url,
    },
  };
}
