import { View, Text } from "react-native";
import React from "react";
import { ReadingFormat } from "../../types";

interface BadgeProps {
  label: string;
  variant?: ReadingFormat | "default";
}

export const Badge = ({ label, variant = "default" }: BadgeProps) => {
  const getVariantStyles = () => {
    switch (variant) {
      case "MANGA":
        return "bg-blue-500/20 text-blue-500";
      case "MANHWA":
        return "bg-purple-500/20 text-purple-500";
      case "MANHUA":
        return "bg-amber-500/20 text-amber-500";
      case "NOVEL":
        return "bg-emerald-500/20 text-emerald-500";
      default:
        return "bg-surface2 text-textSecondary";
    }
  };

  const getTextColor = () => {
    switch (variant) {
      case "MANGA":
        return "text-blue-500";
      case "MANHWA":
        return "text-purple-500";
      case "MANHUA":
        return "text-amber-500";
      case "NOVEL":
        return "text-emerald-500";
      default:
        return "text-textSecondary";
    }
  };

  const getBgColor = () => {
    switch (variant) {
      case "MANGA":
        return "bg-blue-500/20";
      case "MANHWA":
        return "bg-purple-500/20";
      case "MANHUA":
        return "bg-amber-500/20";
      case "NOVEL":
        return "bg-emerald-500/20";
      default:
        return "bg-surface2";
    }
  };

  return (
    <View className={`px-2 py-0.5 rounded-md ${getBgColor()}`}>
      <Text className={`text-[10px] font-bold ${getTextColor()}`}>{label}</Text>
    </View>
  );
};
