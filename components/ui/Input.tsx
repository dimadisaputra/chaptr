import { View, Text, TextInput, TextInputProps } from "react-native";
import React from "react";

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
}

export const Input = ({ label, error, className, ...props }: InputProps) => {
  return (
    <View className={`mb-4 ${className}`}>
      {label && (
        <Text className="text-textSecondary mb-2 text-sm font-medium">
          {label}
        </Text>
      )}
      <TextInput
        placeholderTextColor="#888888"
        className="h-12 bg-surface px-4 rounded-xl text-textPrimary border border-border focus:border-primary"
        {...props}
      />
      {error && <Text className="text-red-500 mt-1 text-xs">{error}</Text>}
    </View>
  );
};
