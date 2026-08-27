import { View, Text, FlatList } from "react-native";
import React, { useState } from "react";
import { useSearch } from "../../hooks/useSearch";
import { SearchResult } from "../../components/SearchResult";
import { SearchBar } from "../../components/ui/SearchBar";
import { MangaMetadata, ReadingStatus } from "../../types";
import { supabase } from "../../lib/supabase";
import { useStore } from "../../store/useStore";
import { Toast } from "../../components/ui/Toast";
import { Skeleton } from "../../components/ui/Skeleton";
import { AddTitleModal } from "../../components/AddTitleModal";

const SearchSkeleton = () => (
  <View className="pt-2">
    {[1, 2, 3, 4, 5].map((i) => (
      <View
        key={i}
        className="flex-row bg-surface p-3 mb-3 rounded-2xl items-center"
      >
        <Skeleton className="w-16 h-24 rounded-lg" />
        <View className="flex-1 ml-4">
          <Skeleton className="w-full h-6 mb-2" />
          <Skeleton className="w-2/3 h-6 mb-2" />
          <View className="flex-row items-center">
            <Skeleton className="w-16 h-4 rounded-md" />
            <Skeleton className="w-20 h-4 ml-2 rounded-md" />
          </View>
        </View>
      </View>
    ))}
  </View>
);

export default function SearchScreen() {
  const [query, setQuery] = useState("");
  const [pendingTitle, setPendingTitle] = useState<MangaMetadata | null>(null);
  const [toast, setToast] = useState<{
    message: string;
    visible: boolean;
    type?: "success" | "error";
  } | null>(null);
  const { results, isLoading, search } = useSearch();
  const { user } = useStore();

  const handleSearch = (text: string) => {
    setQuery(text);
    search(text);
  };

  const handleItemPress = (item: MangaMetadata) => {
    setPendingTitle(item);
  };

  const handleConfirmAdd = async (status: ReadingStatus) => {
    if (!user || !pendingTitle) return;

    const { error } = await supabase.from("reading_list").insert({
      user_id: user.id,
      title: pendingTitle.title,
      cover_url: pendingTitle.cover_url,
      format: pendingTitle.format,
      description: pendingTitle.description,
      anilist_id: pendingTitle.anilist_id,
      mangadex_id: pendingTitle.mangadex_id,
      status: status,
      last_chapter: 0,
      is_hidden: false,
    });

    if (error) {
      setToast({
        message:
          error.code === "23505"
            ? `"${pendingTitle.title}" is already in your library`
            : error.message,
        visible: true,
        type: "error",
      });
    } else {
      setToast({
        message: `Added "${pendingTitle.title}" to library`,
        visible: true,
        type: "success",
      });
    }
    setPendingTitle(null);
  };

  return (
    <View className="flex-1 bg-background px-6 pt-1">
      {toast && (
        <Toast
          message={toast.message}
          visible={toast.visible}
          type={toast.type}
          onHide={() => setToast(null)}
        />
      )}

      <AddTitleModal
        visible={!!pendingTitle}
        item={pendingTitle}
        onConfirm={handleConfirmAdd}
        onCancel={() => setPendingTitle(null)}
      />

      <SearchBar
        placeholder="Search for manga, manhwa, novels..."
        value={query}
        onChangeText={handleSearch}
        onClear={() => handleSearch("")}
        className="mb-2.5"
      />

      {isLoading && (!results || results.length === 0) ? (
        <SearchSkeleton />
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item, index) =>
            item.anilist_id?.toString() || item.mangadex_id || index.toString()
          }
          renderItem={({ item }) => (
            <SearchResult item={item} onPress={handleItemPress} />
          )}
          ListEmptyComponent={() =>
            !isLoading && query.length > 0 ? (
              <View className="items-center mt-10">
                <Text className="text-textSecondary">No results found.</Text>
              </View>
            ) : null
          }
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 120 }}
        />
      )}
    </View>
  );
}
