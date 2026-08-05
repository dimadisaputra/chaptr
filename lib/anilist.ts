import { MangaMetadata, ReadingFormat } from "../types";

const ANILIST_URL = "https://graphql.anilist.co";

const SEARCH_QUERY = `
query ($search: String) {
  Page(page: 1, perPage: 20) {
    media(search: $search, type: MANGA) {
      id
      title {
        romaji
        english
        native
      }
      coverImage {
        large
      }
      format
      description
      status
      countryOfOrigin
    }
  }
}
`;

const mapAniListFormat = (format: string, country: string): ReadingFormat => {
  if (format === "NOVEL") return "NOVEL";
  if (country === "KR") return "MANHWA";
  if (country === "CN") return "MANHUA";
  return "MANGA";
};

export const searchAniList = async (
  query: string,
): Promise<MangaMetadata[]> => {
  try {
    const response = await fetch(ANILIST_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        query: SEARCH_QUERY,
        variables: { search: query },
      }),
    });

    const data = await response.json();

    if (data.errors) {
      console.error("AniList API Errors:", data.errors);
      return [];
    }

    return data.data.Page.media.map((item: any) => ({
      title: item.title.english || item.title.romaji || item.title.native,
      cover_url: item.coverImage?.large ?? null,
      format: mapAniListFormat(item.format, item.countryOfOrigin),
      description: item.description?.replace(/<[^>]*>?/gm, "") ?? null, // Strip HTML
      anilist_id: item.id,
      status: item.status,
    }));
  } catch (error) {
    console.error("AniList Fetch Error:", error);
    return [];
  }
};
