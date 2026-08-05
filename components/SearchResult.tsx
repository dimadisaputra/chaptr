import { View, Text, Image, TouchableOpacity } from "react-native";
import React from "react";
import { MangaMetadata } from "../types";
import { Badge } from "./ui/Badge";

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
      className="flex-row bg-surface p-3 mb-3 rounded-2xl items-center"
    >
      <Image
        source={{ uri: item.cover_url ?? undefined }}
        className="w-16 h-24 rounded-lg bg-surface2"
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
            <Text className="text-textSecondary text-xs ml-2 capitalize">
              {item.status.toLowerCase().replace("_", " ")}
            </Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};
