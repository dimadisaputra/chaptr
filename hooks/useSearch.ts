import { useState, useCallback, useEffect, useRef } from "react";
import debounce from "lodash.debounce";
import { searchAniList } from "../lib/anilist";
import { searchMangaDex } from "../lib/mangadex";
import { MangaMetadata } from "../types";

export const useSearch = () => {
  const [results, setResults] = useState<MangaMetadata[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lastRequestRef = useRef(0);

  const performSearch = useCallback(async (query: string) => {
    // Bumping the id first also cancels whatever an earlier keystroke started.
    const requestId = ++lastRequestRef.current;

    if (!query.trim()) {
      setResults([]);
      setIsLoading(false);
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

      if (requestId !== lastRequestRef.current) return;
      setResults(searchResults);
    } catch (err) {
      if (requestId === lastRequestRef.current) {
        setError("Failed to fetch results");
      }
      console.error(err);
    } finally {
      if (requestId === lastRequestRef.current) setIsLoading(false);
    }
  }, []);

  const debouncedSearch = useRef(debounce(performSearch, 300)).current;

  useEffect(() => () => debouncedSearch.cancel(), [debouncedSearch]);

  return {
    results,
    isLoading,
    error,
    search: debouncedSearch,
  };
};
