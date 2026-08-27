import React from "react";
import { View, TextInput, TouchableOpacity, TextInputProps } from "react-native";
import { Search, X } from "lucide-react-native";

interface SearchBarProps extends TextInputProps {
  value: string;
  onChangeText: (text: string) => void;
  onClear?: () => void;
  placeholder?: string;
  className?: string;
}

export const SearchBar = ({
  value,
  onChangeText,
  onClear,
  placeholder = "Search...",
  className = "",
  ...props
}: SearchBarProps) => {
  const handleClear = () => {
    onChangeText("");
    if (onClear) onClear();
  };

  return (
    <View className={`relative justify-center ${className}`}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#888888"
        autoCapitalize="none"
        autoCorrect={false}
        className="bg-surface border border-border focus:border-primary/60 rounded-xl px-4 pr-11 h-11 text-textPrimary text-sm font-medium"
        {...props}
      />
      {value ? (
        <TouchableOpacity
          onPress={handleClear}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          className="absolute right-3 p-1.5 rounded-full bg-surface2 items-center justify-center"
        >
          <X size={14} color="#FFFFFF" />
        </TouchableOpacity>
      ) : (
        <View className="absolute right-3.5 pointer-events-none items-center justify-center">
          <Search size={18} color="#888888" />
        </View>
      )}
    </View>
  );
};
