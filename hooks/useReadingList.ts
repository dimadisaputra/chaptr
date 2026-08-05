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
  const lastRequestRef = useRef<number>(0);

  const fetchReadingList = useCallback(
    async (silent = false, isFilterChange = false) => {
      if (!user) return;

      const requestId = ++lastRequestRef.current;

      if (isFilterChange) {
        if (data.length === 0) {
          setIsLoading(true);
        } else {
          setIsRefreshing(true);
        }
      } else if (data.length === 0 && !silent) {
        setIsLoading(true);
      } else if (!silent) {
        setIsRefreshing(true);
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
        setData(list as any);
        setError(null);
      } catch (err: any) {
        if (requestId === lastRequestRef.current) {
          setError(err.message);
        }
      } finally {
        if (requestId === lastRequestRef.current) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
      }
    },
    [user?.id, statusFilter],
  );

  useEffect(() => {
    fetchReadingList(false, true);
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
