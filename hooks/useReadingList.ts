import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "../lib/supabase";
import { useStore } from "../store/useStore";
import { ReadingListItem, ReadingStatus } from "../types";

export interface ReadingListFilterOptions {
  status?: ReadingStatus | "all";
  showHidden?: boolean;
}

export const useReadingList = (
  filterOrStatus?: ReadingStatus | "all" | ReadingListFilterOptions,
) => {
  const [data, setData] = useState<ReadingListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useStore();
  const lastRequestRef = useRef(0);
  const inFlightRef = useRef(false);
  const hasDataRef = useRef(false);

  // Normalize options
  const statusFilter =
    typeof filterOrStatus === "object"
      ? filterOrStatus.status ?? "all"
      : filterOrStatus ?? "all";
  const showHidden =
    typeof filterOrStatus === "object" ? !!filterOrStatus.showHidden : false;

  const fetchReadingList = useCallback(
    async (silent = false) => {
      if (!user) return;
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
          .eq("is_hidden", showHidden)
          .order("updated_at", { ascending: false, nullsFirst: false });

        if (statusFilter && statusFilter !== "all") {
          query = query.eq("status", statusFilter);
        }

        const { data: list, error: err } = await query;

        if (requestId !== lastRequestRef.current) return;

        if (err) throw err;

        // Guaranteed strict descending sort by timestamp in memory
        const sorted = ((list ?? []) as ReadingListItem[]).sort((a, b) => {
          const timeA = new Date(a.updated_at || a.created_at || 0).getTime();
          const timeB = new Date(b.updated_at || b.created_at || 0).getTime();
          return timeB - timeA;
        });

        setData(sorted);
        hasDataRef.current = sorted.length > 0;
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
    [user?.id, statusFilter, showHidden],
  );

  useEffect(() => {
    fetchReadingList();
  }, [fetchReadingList]);

  const refresh = useCallback(() => fetchReadingList(false), [fetchReadingList]);
  const refreshSilent = useCallback(
    () => fetchReadingList(true),
    [fetchReadingList],
  );

  // Bulk Operations
  const bulkDelete = useCallback(
    async (ids: string[]) => {
      if (!user || ids.length === 0) return { error: null };
      const { error: err } = await supabase
        .from("reading_list")
        .delete()
        .in("id", ids)
        .eq("user_id", user.id);

      if (!err) {
        setData((prev) => prev.filter((item) => !ids.includes(item.id)));
      }
      return { error: err };
    },
    [user],
  );

  const bulkSetHidden = useCallback(
    async (ids: string[], isHidden: boolean) => {
      if (!user || ids.length === 0) return { error: null };
      const now = new Date().toISOString();
      const { error: err } = await supabase
        .from("reading_list")
        .update({ is_hidden: isHidden, updated_at: now })
        .in("id", ids)
        .eq("user_id", user.id);

      if (!err) {
        setData((prev) => prev.filter((item) => !ids.includes(item.id)));
      }
      return { error: err };
    },
    [user],
  );

  const bulkUpdateStatus = useCallback(
    async (ids: string[], newStatus: ReadingStatus) => {
      if (!user || ids.length === 0) return { error: null };
      const now = new Date().toISOString();
      const { error: err } = await supabase
        .from("reading_list")
        .update({ status: newStatus, updated_at: now })
        .in("id", ids)
        .eq("user_id", user.id);

      if (!err) {
        if (statusFilter !== "all" && statusFilter !== newStatus) {
          setData((prev) => prev.filter((item) => !ids.includes(item.id)));
        } else {
          setData((prev) => {
            const updated = prev.map((item) =>
              ids.includes(item.id)
                ? {
                    ...item,
                    status: newStatus,
                    updated_at: now,
                  }
                : item,
            );
            return updated.sort((a, b) => {
              const timeA = new Date(a.updated_at || a.created_at || 0).getTime();
              const timeB = new Date(b.updated_at || b.created_at || 0).getTime();
              return timeB - timeA;
            });
          });
        }
      }
      return { error: err };
    },
    [user, statusFilter],
  );

  return {
    data,
    isLoading,
    isRefreshing,
    error,
    refresh,
    refreshSilent,
    bulkDelete,
    bulkSetHidden,
    bulkUpdateStatus,
  };
};
