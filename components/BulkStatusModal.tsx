import React, { useState } from "react";
import { View, Text, Modal, Pressable, TouchableOpacity } from "react-native";
import { Layers } from "lucide-react-native";
import { ReadingStatus } from "../types";
import { STATUSES } from "./StatusPicker";
import { Button } from "./ui/Button";

interface BulkStatusModalProps {
  visible: boolean;
  selectedCount: number;
  onSelectStatus: (status: ReadingStatus) => void | Promise<void>;
  onCancel: () => void;
}

export const BulkStatusModal = ({
  visible,
  selectedCount,
  onSelectStatus,
  onCancel,
}: BulkStatusModalProps) => {
  const [status, setStatus] = useState<ReadingStatus>("reading");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleConfirm = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      await onSelectStatus(status);
    } finally {
      setIsSubmitting(false);
    }
  };

  const dismiss = () => {
    if (!isSubmitting) onCancel();
  };

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={dismiss}
      statusBarTranslucent
    >
      <View className="flex-1 items-center justify-center px-6">
        <Pressable
          onPress={dismiss}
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
              <Layers size={22} color="#E94560" />
            </View>
            <View className="flex-1">
              <Text className="text-textPrimary text-lg font-bold">
                Change Status
              </Text>
              <Text className="text-textSecondary text-xs">
                Update status for {selectedCount} titles
              </Text>
            </View>
          </View>

          <View className="flex-col gap-2 mb-6">
            {STATUSES.map((st) => (
              <TouchableOpacity
                key={st.value}
                onPress={() => setStatus(st.value)}
                className={`flex-row items-center justify-between p-3 rounded-xl border ${
                  status === st.value
                    ? "bg-primary border-primary"
                    : "bg-surface2 border-border"
                }`}
              >
                <Text
                  className={`text-sm font-semibold ${
                    status === st.value ? "text-white" : "text-textSecondary"
                  }`}
                >
                  {st.label}
                </Text>
                {status === st.value && (
                  <View className="w-2.5 h-2.5 rounded-full bg-white" />
                )}
              </TouchableOpacity>
            ))}
          </View>

          <View className="flex-row gap-3">
            <Button
              title="Cancel"
              variant="outline"
              onPress={dismiss}
              disabled={isSubmitting}
              className="flex-1"
            />
            <Button
              title="Apply"
              variant="primary"
              onPress={handleConfirm}
              isLoading={isSubmitting}
              className="flex-1"
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};
