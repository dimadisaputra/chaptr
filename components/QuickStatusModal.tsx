import React from "react";
import { View, Text, Modal, Pressable, TouchableOpacity } from "react-native";
import { Bookmark, Check } from "lucide-react-native";
import { ReadingStatus } from "../types";
import { STATUSES } from "./StatusPicker";
import { Button } from "./ui/Button";

interface QuickStatusModalProps {
  visible: boolean;
  currentStatus: ReadingStatus;
  onSelectStatus: (newStatus: ReadingStatus) => void | Promise<void>;
  onCancel: () => void;
}

export const QuickStatusModal = ({
  visible,
  currentStatus,
  onSelectStatus,
  onCancel,
}: QuickStatusModalProps) => {
  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onCancel}
      statusBarTranslucent
    >
      <View className="flex-1 items-center justify-center px-6">
        <Pressable
          onPress={onCancel}
          accessibilityRole="button"
          accessibilityLabel="Dismiss dialog"
          className="absolute inset-0 bg-black/70"
        />

        <View
          accessibilityViewIsModal
          className="bg-surface w-full max-w-sm px-6 pt-6 pb-6 rounded-3xl border border-border"
        >
          <View className="flex-row items-center mb-4">
            <View className="w-10 h-10 rounded-full items-center justify-center bg-primary/20 mr-3">
              <Bookmark size={20} color="#E94560" />
            </View>
            <View className="flex-1">
              <Text className="text-textPrimary text-lg font-bold">
                Reading Status
              </Text>
              <Text className="text-textSecondary text-xs">
                Select current reading progress
              </Text>
            </View>
          </View>

          <View className="flex-col gap-2 mb-6">
            {STATUSES.map((st) => {
              const isSelected = currentStatus === st.value;
              return (
                <TouchableOpacity
                  key={st.value}
                  onPress={() => onSelectStatus(st.value)}
                  className={`flex-row items-center justify-between p-3.5 rounded-2xl border ${
                    isSelected
                      ? "bg-primary border-primary"
                      : "bg-surface2 border-border active:opacity-70"
                  }`}
                >
                  <Text
                    className={`text-sm font-semibold ${
                      isSelected ? "text-white" : "text-textPrimary"
                    }`}
                  >
                    {st.label}
                  </Text>
                  {isSelected && <Check size={18} color="#FFFFFF" strokeWidth={3} />}
                </TouchableOpacity>
              );
            })}
          </View>

          <Button
            title="Cancel"
            variant="outline"
            onPress={onCancel}
            className="w-full"
          />
        </View>
      </View>
    </Modal>
  );
};
