import { View, Text, Image, TouchableOpacity } from "react-native";
import React from "react";
import { ReadingListItem } from "../types";
import { Badge } from "./ui/Badge";
import { useRouter } from "expo-router";
import { Check, EyeOff } from "lucide-react-native";
import { formatStatus } from "../lib/utils";

interface TitleCardProps {
  item: ReadingListItem;
  isSelectionMode?: boolean;
  isSelected?: boolean;
  onSelect?: (id: string) => void;
  onLongPress?: () => void;
}

export const TitleCard = ({
  item,
  isSelectionMode = false,
  isSelected = false,
  onSelect,
  onLongPress,
}: TitleCardProps) => {
  const router = useRouter();

  const handlePress = () => {
    if (isSelectionMode && onSelect) {
      onSelect(item.id);
    } else {
      router.push(`/title/${item.id}`);
    }
  };

  const handleLongPress = () => {
    if (onLongPress) {
      onLongPress();
    }
  };

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={handlePress}
      onLongPress={handleLongPress}
      accessibilityRole="button"
      accessibilityLabel={`${item.title}, chapter ${item.last_chapter}`}
      className={`bg-surface p-4 mb-4 rounded-2xl flex-row items-center overflow-hidden border ${
        isSelected ? "border-primary bg-surface2" : "border-border"
      }`}
    >
      {/* Selection Checkbox */}
      {isSelectionMode && (
        <View className="mr-3.5">
          <View
            className={`w-6 h-6 rounded-full items-center justify-center border ${
              isSelected
                ? "bg-primary border-primary"
                : "border-textSecondary/40 bg-surface"
            }`}
          >
            {isSelected && <Check size={14} color="#FFFFFF" strokeWidth={3} />}
          </View>
        </View>
      )}

      <Image
        source={{ uri: item.cover_url ?? undefined }}
        className="w-20 h-28 rounded-xl bg-surface2"
        resizeMode="cover"
      />

      <View className="flex-1 ml-4 justify-between py-1 h-28">
        <View>
          <View className="flex-row items-center gap-2 mb-1.5">
            <Badge label={item.format} variant={item.format} />
            {item.is_hidden && (
              <View className="flex-row items-center bg-surface2 px-2 py-0.5 rounded-full border border-border">
                <EyeOff size={10} color="#888888" />
                <Text className="text-textSecondary text-[10px] ml-1 font-medium">
                  Hidden
                </Text>
              </View>
            )}
          </View>
          <Text
            className="text-textPrimary font-bold text-base leading-6"
            numberOfLines={2}
          >
            {item.title}
          </Text>
        </View>

        <View className="flex-row items-end justify-between">
          <View>
            <Text className="text-textSecondary text-xs">Progress</Text>
            <Text className="text-primary font-bold text-sm mt-0.5">
              Ch. {item.last_chapter}
            </Text>
          </View>
          <View className="bg-surface2 px-3 py-1.5 rounded-xl border border-border/40">
            <Text className="text-textSecondary text-xs font-semibold">
              {formatStatus(item.status)}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};
