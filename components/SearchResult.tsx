import { View, Text, Image, TouchableOpacity } from "react-native";
import React from "react";
import { MangaMetadata } from "../types";
import { Badge } from "./ui/Badge";
import { formatStatus } from "../lib/utils";

interface SearchResultProps {
  item: MangaMetadata;
  onPress: (item: MangaMetadata) => void;
}

export const SearchResult = ({ item, onPress }: SearchResultProps) => {
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={() => onPress(item)}
      accessibilityRole="button"
      accessibilityLabel={`Add ${item.title} to library`}
      className="flex-row bg-surface p-4 mb-3.5 rounded-2xl items-center border border-border"
    >
      <Image
        source={{ uri: item.cover_url ?? undefined }}
        className="w-16 h-24 rounded-xl bg-surface2"
        resizeMode="cover"
      />
      <View className="flex-1 ml-4">
        <Text
          className="text-textPrimary font-bold text-lg mb-1"
          numberOfLines={2}
        >
          {item.title}
        </Text>
        <View className="flex-row items-center">
          <Badge label={item.format} variant={item.format} />
          {item.status && (
            <Text className="text-textSecondary text-xs ml-2">
              {formatStatus(item.status)}
            </Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};
