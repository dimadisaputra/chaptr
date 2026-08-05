import { useState, useCallback, useRef } from "react";
import debounce from "lodash.debounce";
import { searchAniList } from "../lib/anilist";
import { searchMangaDex } from "../lib/mangadex";
import { MangaMetadata } from "../types";

export const useSearch = () => {
  const [results, setResults] = useState<MangaMetadata[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const performSearch = async (query: string) => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // 1. Try AniList first
      let searchResults = await searchAniList(query);

      // 2. Fallback to MangaDex if AniList returns nothing
      if (searchResults.length === 0) {
        searchResults = await searchMangaDex(query);
      }

      setResults(searchResults);
    } catch (err) {
      setError("Failed to fetch results");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // Create a debounced search function
  const debouncedSearch = useRef(
    debounce((query: string) => performSearch(query), 300),
  ).current;

  return {
    results,
    isLoading,
    error,
    search: debouncedSearch,
  };
};
