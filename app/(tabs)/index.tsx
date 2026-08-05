import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
} from "react-native";
import React, { useState, useCallback } from "react";
import { useReadingList } from "../../hooks/useReadingList";
import { TitleCard } from "../../components/TitleCard";
import { ReadingStatus } from "../../types";
import { useFocusEffect } from "expo-router";
import { Skeleton } from "../../components/ui/Skeleton";

const STATUS_FILTERS: { label: string; value: ReadingStatus | "all" }[] = [
  { label: "All", value: "all" },
  { label: "Reading", value: "reading" },
  { label: "Plan to Read", value: "plan_to_read" },
  { label: "On Hold", value: "on_hold" },
  { label: "Completed", value: "completed" },
  { label: "Dropped", value: "dropped" },
];

const HomeSkeleton = () => (
  <View className="flex-1 px-6 pt-4">
    {[1, 2, 3, 4].map((i) => (
      <View
        key={i}
        className="bg-surface p-3 mb-4 rounded-2xl flex-row border border-border"
      >
        <Skeleton className="w-20 h-28 rounded-xl" />
        <View className="flex-1 ml-4 justify-between py-1">
          <View>
            <Skeleton className="w-16 h-4 mb-2" />
            <Skeleton className="w-full h-6 mb-1" />
            <Skeleton className="w-2/3 h-6" />
          </View>
          <View className="flex-row items-end justify-between">
            <View>
              <Skeleton className="w-12 h-3 mb-1" />
              <Skeleton className="w-16 h-4" />
            </View>
            <Skeleton className="w-20 h-6 rounded-lg" />
          </View>
        </View>
      </View>
    ))}
  </View>
);

export default function HomeScreen() {
  const [activeFilter, setActiveFilter] = useState<ReadingStatus | "all">(
    "all",
  );
  const { data, isLoading, isRefreshing, error, refresh, refreshSilent } =
    useReadingList(activeFilter);

  // refreshSilent no-ops while a fetch is already in flight, so this can't
  // double up with the hook's own load.
  useFocusEffect(
    useCallback(() => {
      refreshSilent();
    }, [refreshSilent]),
  );

  return (
    <View className="flex-1 bg-background">
      <View className="pt-4 pb-2">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 24 }}
        >
          {STATUS_FILTERS.map((filter) => (
            <TouchableOpacity
              key={filter.value}
              onPress={() => setActiveFilter(filter.value)}
              className={`mr-4 px-4 py-2 rounded-full ${
                activeFilter === filter.value ? "bg-primary" : "bg-surface"
              }`}
            >
              <Text
                className={`font-semibold ${
                  activeFilter === filter.value
                    ? "text-white"
                    : "text-textSecondary"
                }`}
              >
                {filter.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {isLoading && (!data || data.length === 0) ? (
        <HomeSkeleton />
      ) : (
        <FlatList
          data={data}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <TitleCard item={item} />}
          contentContainerStyle={{
            paddingHorizontal: 24,
            paddingTop: 16,
            paddingBottom: 100,
          }}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={refresh}
              tintColor="#E94560"
            />
          }
          ListEmptyComponent={() => (
            <View className="items-center mt-20">
              <Text
                className={`text-lg text-center ${
                  error ? "text-red-500" : "text-textSecondary"
                }`}
              >
                {error
                  ? `Could not load your library.\n${error}`
                  : activeFilter === "all"
                    ? "Your library is empty.\nGo to Search to add some titles!"
                    : `No titles marked as "${
                        STATUS_FILTERS.find((f) => f.value === activeFilter)
                          ?.label
                      }".`}
              </Text>
            </View>
          )}
        />
      )}
    </View>
  );
}
