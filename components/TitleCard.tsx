import { View, Text, Image, TouchableOpacity } from "react-native";
import React from "react";
import { ReadingListItem } from "../types";
import { Badge } from "./ui/Badge";
import { useRouter } from "expo-router";

interface TitleCardProps {
  item: ReadingListItem;
}

export const TitleCard = ({ item }: TitleCardProps) => {
  const router = useRouter();

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => router.push(`/title/${item.id}`)}
      accessibilityRole="button"
      accessibilityLabel={`${item.title}, chapter ${item.last_chapter}`}
      className="bg-surface p-3 mb-4 rounded-2xl flex-row overflow-hidden border border-border"
    >
      <Image
        source={{ uri: item.cover_url ?? undefined }}
        className="w-20 h-28 rounded-xl bg-surface2"
        resizeMode="cover"
      />
      <View className="flex-1 ml-4 justify-between py-1">
        <View>
          <View className="flex-row items-center mb-1">
            <Badge label={item.format} variant={item.format} />
          </View>
          <Text
            className="text-textPrimary font-bold text-lg leading-6"
            numberOfLines={2}
          >
            {item.title}
          </Text>
        </View>

        <View className="flex-row items-end justify-between">
          <View>
            <Text className="text-textSecondary text-xs">Progress</Text>
            <Text className="text-primary font-bold">
              Ch. {item.last_chapter}
            </Text>
          </View>
          <View className="bg-surface2 px-2 py-1 rounded-lg">
            <Text className="text-textSecondary text-[10px] capitalize">
              {item.status.replace("_", " ")}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};
