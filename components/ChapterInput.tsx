import { View, Text, TextInput, TouchableOpacity } from "react-native";
import React from "react";
import { Plus, Minus } from "lucide-react-native";

interface ChapterInputProps {
  value: number;
  onChange: (value: number) => void;
  label?: string;
}

export const ChapterInput = ({
  value,
  onChange,
  label = "Current Chapter",
}: ChapterInputProps) => {
  const increment = () => onChange(value + 1);
  const decrement = () => onChange(Math.max(0, value - 1));

  return (
    <View className="mb-6">
      <Text className="text-textSecondary text-sm font-medium mb-3">
        {label}
      </Text>
      <View className="flex-row items-center">
        <TouchableOpacity
          onPress={decrement}
          className="bg-surface2 w-12 h-12 rounded-xl items-center justify-center border border-border"
        >
          <Minus size={20} color="#FFFFFF" />
        </TouchableOpacity>

        <View className="flex-1 mx-4 h-12 bg-surface rounded-xl border border-border items-center justify-center">
          <TextInput
            value={value.toString()}
            onChangeText={(text) => onChange(parseFloat(text) || 0)}
            keyboardType="numeric"
            className="text-textPrimary font-bold text-xl text-center w-full"
          />
        </View>

        <TouchableOpacity
          onPress={increment}
          className="bg-primary w-12 h-12 rounded-xl items-center justify-center"
        >
          <Plus size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </View>
  );
};
