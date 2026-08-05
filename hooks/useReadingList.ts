import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "../lib/supabase";
import { useStore } from "../store/useStore";
import { ReadingListItem, ReadingStatus } from "../types";

export const useReadingList = (statusFilter?: ReadingStatus | "all") => {
  const [data, setData] = useState<ReadingListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useStore();
  const lastRequestRef = useRef(0);
  const inFlightRef = useRef(false);
  const hasDataRef = useRef(false);

  const fetchReadingList = useCallback(
    async (silent = false) => {
      if (!user) return;
      // A focus refresh landing on top of the initial load is just a wasted round trip.
      if (silent && inFlightRef.current) return;

      const requestId = ++lastRequestRef.current;
      inFlightRef.current = true;

      if (!silent) {
        if (hasDataRef.current) setIsRefreshing(true);
        else setIsLoading(true);
      }

      try {
        let query = supabase
          .from("reading_list")
          .select("*")
          .eq("user_id", user.id)
          .order("updated_at", { ascending: false });

        if (statusFilter && statusFilter !== "all") {
          query = query.eq("status", statusFilter);
        }

        const { data: list, error: err } = await query;

        if (requestId !== lastRequestRef.current) return;

        if (err) throw err;
        setData((list ?? []) as ReadingListItem[]);
        hasDataRef.current = (list?.length ?? 0) > 0;
        setError(null);
      } catch (err: any) {
        if (requestId === lastRequestRef.current) {
          setError(err.message ?? "Could not load your library");
        }
      } finally {
        if (requestId === lastRequestRef.current) {
          inFlightRef.current = false;
          setIsLoading(false);
          setIsRefreshing(false);
        }
      }
    },
    [user?.id, statusFilter],
  );

  useEffect(() => {
    fetchReadingList();
  }, [fetchReadingList]);

  const refresh = useCallback(() => fetchReadingList(false), [fetchReadingList]);
  const refreshSilent = useCallback(
    () => fetchReadingList(true),
    [fetchReadingList],
  );

  return {
    data,
    isLoading,
    isRefreshing,
    error,
    refresh,
    refreshSilent,
  };
};
