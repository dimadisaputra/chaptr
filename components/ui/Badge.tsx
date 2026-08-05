import { View, Text } from "react-native";
import React from "react";
import { ReadingFormat } from "../../types";

interface BadgeProps {
  label: string;
  variant?: ReadingFormat | "default";
}

const VARIANTS: Record<ReadingFormat | "default", { bg: string; text: string }> =
  {
    MANGA: { bg: "bg-blue-500/20", text: "text-blue-500" },
    MANHWA: { bg: "bg-purple-500/20", text: "text-purple-500" },
    MANHUA: { bg: "bg-amber-500/20", text: "text-amber-500" },
    NOVEL: { bg: "bg-emerald-500/20", text: "text-emerald-500" },
    default: { bg: "bg-surface2", text: "text-textSecondary" },
  };

export const Badge = ({ label, variant = "default" }: BadgeProps) => {
  const { bg, text } = VARIANTS[variant] ?? VARIANTS.default;

  return (
    <View className={`px-2 py-0.5 rounded-md ${bg}`}>
      <Text className={`text-[10px] font-bold ${text}`}>{label}</Text>
    </View>
  );
};
