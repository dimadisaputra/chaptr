import { View, Text, ScrollView, RefreshControl } from "react-native";
import React, { useCallback, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";
import { supabase } from "../../lib/supabase";
import { useStore } from "../../store/useStore";
import { ReadingListItem, ReadingFormat } from "../../types";
import { Skeleton } from "../../components/ui/Skeleton";
import { formatStatus } from "../../lib/utils";

const FORMATS: ReadingFormat[] = ["MANGA", "MANHWA", "MANHUA", "NOVEL"];

interface Stats {
  total: number;
  statusCounts: Record<string, number>;
  formatCounts: Partial<Record<ReadingFormat, number>>;
  totalChapters: number;
}

const StatsSkeleton = () => (
  <View className="flex-1 bg-background px-6 pt-6">
    <View className="mb-8">
      <Skeleton className="w-24 h-4 mb-2" />
      <Skeleton className="w-20 h-12" />
    </View>

    <View className="flex-row justify-between mb-10">
      <Skeleton className="h-24 rounded-2xl flex-1 mr-2" />
      <Skeleton className="h-24 rounded-2xl flex-1 ml-2" />
    </View>

    <View className="mb-10">
      <Skeleton className="w-40 h-6 mb-6" />
      {[1, 2, 3, 4].map((i) => (
        <View key={i} className="flex-row items-center mb-4">
          <Skeleton className="w-20 h-4" />
          <Skeleton className="flex-1 h-2 mx-4 rounded-full" />
          <Skeleton className="w-6 h-4" />
        </View>
      ))}
    </View>

    <View>
      <Skeleton className="w-40 h-6 mb-6" />
      <View className="flex-row flex-wrap">
        {[1, 2, 3, 4].map((i) => (
          <View key={i} className="w-1/2 p-2">
            <Skeleton className="h-20 rounded-2xl" />
          </View>
        ))}
      </View>
    </View>
  </View>
);

export default function StatsScreen() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useStore();
  const hasStatsRef = useRef(false);

  const fetchStats = useCallback(
    async (silent = false) => {
      if (!user) return;

      if (!hasStatsRef.current) {
        setIsLoading(true);
      } else if (!silent) {
        setIsRefreshing(true);
      }

      const { data: list, error: err } = await supabase
        .from("reading_list")
        .select("status, format, last_chapter")
        .eq("user_id", user.id);

      if (err) {
        setError(err.message);
      } else {
        const rows = (list ?? []) as ReadingListItem[];
        const statusCounts: Record<string, number> = {};
        const formatCounts: Partial<Record<ReadingFormat, number>> = {};
        let totalChapters = 0;

        for (const row of rows) {
          statusCounts[row.status] = (statusCounts[row.status] || 0) + 1;
          formatCounts[row.format] = (formatCounts[row.format] || 0) + 1;
          totalChapters += row.last_chapter || 0;
        }

        setStats({
          total: rows.length,
          statusCounts,
          formatCounts,
          totalChapters,
        });
        hasStatsRef.current = true;
        setError(null);
      }

      setIsLoading(false);
      setIsRefreshing(false);
    },
    [user?.id],
  );

  // Library changes on other tabs, so re-read on focus rather than on mount.
  useFocusEffect(
    useCallback(() => {
      fetchStats(true);
    }, [fetchStats]),
  );

  if (isLoading && !stats) {
    return <StatsSkeleton />;
  }

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{
        paddingHorizontal: 24,
        paddingTop: 8,
        paddingBottom: 120,
      }}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={() => fetchStats(false)}
          tintColor="#E94560"
        />
      }
    >
      {error && (
        <View className="bg-primary/10 border border-primary/40 p-3 rounded-xl mb-6">
          <Text className="text-primary text-sm">
            Could not load stats. {error}
          </Text>
        </View>
      )}

      <View className="mb-8">
        <Text className="text-textSecondary text-sm font-medium mb-1">
          Total Titles
        </Text>
        <Text className="text-textPrimary text-5xl font-bold">
          {stats?.total || 0}
        </Text>
      </View>

      <View className="flex-row justify-between mb-10">
        <View className="bg-surface p-4 rounded-2xl flex-1 mr-2">
          <Text className="text-textSecondary text-xs mb-1">Chapters Read</Text>
          <Text className="text-primary text-2xl font-bold">
            {stats?.totalChapters || 0}
          </Text>
        </View>
        <View className="bg-surface p-4 rounded-2xl flex-1 ml-2">
          <Text className="text-textSecondary text-xs mb-1">Completed</Text>
          <Text className="text-emerald-500 text-2xl font-bold">
            {stats?.statusCounts?.completed || 0}
          </Text>
        </View>
      </View>

      <View className="mb-10">
        <Text className="text-textPrimary text-lg font-bold mb-4">
          Status Breakdown
        </Text>
        {Object.entries(stats?.statusCounts ?? {}).map(
          ([status, count]) => (
            <View key={status} className="flex-row items-center mb-3">
              <View className="w-28">
                <Text className="text-textSecondary text-xs font-medium">
                  {formatStatus(status)}
                </Text>
              </View>
              <View className="flex-1 h-2 bg-surface2 rounded-full overflow-hidden mx-2">
                <View
                  className="h-full bg-primary"
                  style={{ width: `${(count / (stats?.total || 1)) * 100}%` }}
                />
              </View>
              <Text className="text-textPrimary font-bold w-6 text-right">
                {count}
              </Text>
            </View>
          ),
        )}
      </View>

      <View className="mb-20">
        <Text className="text-textPrimary text-lg font-bold mb-4">
          Format Breakdown
        </Text>
        <View className="flex-row flex-wrap">
          {FORMATS.map((format) => {
            const count = stats?.formatCounts?.[format] ?? 0;
            return (
              <View key={format} className="w-1/2 p-2">
                <View className="bg-surface p-4 rounded-2xl items-center">
                  <Text className="text-textPrimary font-bold text-xl">
                    {count}
                  </Text>
                  <Text className="text-textSecondary text-xs mt-1">
                    {format}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
}
