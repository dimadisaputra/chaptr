import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import React from "react";
import { ReadingStatus } from "../types";

interface StatusPickerProps {
  currentStatus: ReadingStatus;
  onStatusChange: (status: ReadingStatus) => void;
}

export const STATUSES: { label: string; value: ReadingStatus }[] = [
  { label: "Reading", value: "reading" },
  { label: "Plan to Read", value: "plan_to_read" },
  { label: "On Hold", value: "on_hold" },
  { label: "Completed", value: "completed" },
  { label: "Dropped", value: "dropped" },
];

export const StatusPicker = ({
  currentStatus,
  onStatusChange,
}: StatusPickerProps) => {
  return (
    <View className="mb-6">
      <Text className="text-textSecondary text-sm font-medium mb-3">
        Reading Status
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {STATUSES.map((status) => (
          <TouchableOpacity
            key={status.value}
            onPress={() => onStatusChange(status.value)}
            className={`mr-3 px-4 py-2 rounded-xl border ${
              currentStatus === status.value
                ? "bg-primary border-primary"
                : "bg-surface border-border"
            }`}
          >
            <Text
              className={`font-semibold ${
                currentStatus === status.value
                  ? "text-white"
                  : "text-textSecondary"
              }`}
            >
              {status.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};
