import { MangaMetadata, ReadingFormat } from "../types";

const MANGADEX_API_URL = "https://api.mangadex.org";

const mapMangaDexFormat = (tags: any[] = []): ReadingFormat => {
  const tagNames = tags.map((t) => t?.attributes?.name?.en?.toLowerCase());
  if (tagNames.includes("webtoon")) return "MANHWA"; // Most webtoons on MD are manhwa
  // MD doesn't explicitly distinguish as clearly as AniList for manhwa/manhua without country code
  return "MANGA";
};

export const searchMangaDex = async (
  query: string,
): Promise<MangaMetadata[]> => {
  try {
    const response = await fetch(
      `${MANGADEX_API_URL}/manga?title=${encodeURIComponent(query)}&includes[]=cover_art&limit=20`,
    );
    const data = await response.json();

    if (data.result !== "ok") return [];

    return data.data.map((item: any) => {
      const coverArt = item.relationships?.find(
        (r: any) => r.type === "cover_art",
      );
      const fileName = coverArt?.attributes?.fileName;
      const cover_url = fileName
        ? `https://uploads.mangadex.org/covers/${item.id}/${fileName}.256.jpg`
        : null;

      return {
        title:
          item.attributes.title.en ||
          (Object.values(item.attributes.title)[0] as string),
        cover_url,
        format: mapMangaDexFormat(item.attributes.tags),
        description: item.attributes.description?.en ?? null,
        mangadex_id: item.id,
        status: item.attributes.status,
      };
    });
  } catch (error) {
    console.error("MangaDex Fetch Error:", error);
    return [];
  }
};
