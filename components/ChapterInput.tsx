import { View, Text, TextInput, TouchableOpacity } from "react-native";
import React, { useEffect, useState } from "react";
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
  // Typing is local so "10." and "" stay typeable; the parent only hears the
  // final number, not one write per keystroke.
  const [text, setText] = useState(value.toString());
  useEffect(() => setText(value.toString()), [value]);

  const commit = () => {
    const parsed = parseFloat(text);
    const next = isNaN(parsed) || parsed < 0 ? 0 : parsed;
    setText(next.toString());
    if (next !== value) onChange(next);
  };

  return (
    <View className="mb-6">
      <Text className="text-textSecondary text-sm font-medium mb-3">
        {label}
      </Text>
      <View className="flex-row items-center">
        <TouchableOpacity
          onPress={() => onChange(Math.max(0, value - 1))}
          accessibilityRole="button"
          accessibilityLabel="Decrease chapter"
          className="bg-surface2 w-12 h-12 rounded-xl items-center justify-center border border-border"
        >
          <Minus size={20} color="#FFFFFF" />
        </TouchableOpacity>

        <View className="flex-1 mx-4 h-12 bg-surface rounded-xl border border-border items-center justify-center">
          <TextInput
            value={text}
            onChangeText={setText}
            onBlur={commit}
            onSubmitEditing={commit}
            keyboardType="decimal-pad"
            returnKeyType="done"
            accessibilityLabel={label}
            className="text-textPrimary font-bold text-xl text-center w-full"
          />
        </View>

        <TouchableOpacity
          onPress={() => onChange(value + 1)}
          accessibilityRole="button"
          accessibilityLabel="Increase chapter"
          className="bg-primary w-12 h-12 rounded-xl items-center justify-center"
        >
          <Plus size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </View>
  );
};
