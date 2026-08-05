import React from "react";
import { View, Text, Modal, TouchableOpacity } from "react-native";
import { Button } from "./Button";

interface ConfirmModalProps {
  visible: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmLabel?: string;
  cancelLabel?: string;
  isDanger?: boolean;
}

export const ConfirmModal = ({
  visible,
  title,
  message,
  onConfirm,
  onCancel,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  isDanger = false,
}: ConfirmModalProps) => {
  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View className="flex-1 bg-black/60 items-center justify-center px-6">
        <View className="bg-surface w-full p-6 rounded-2xl border border-border">
          <Text className="text-textPrimary text-xl font-bold mb-2">
            {title}
          </Text>
          <Text className="text-textSecondary text-base mb-6">{message}</Text>

          <View className="flex-row gap-3">
            <Button
              title={cancelLabel}
              variant="outline"
              onPress={onCancel}
              className="flex-1"
            />
            <Button
              title={confirmLabel}
              variant={isDanger ? "danger" : "primary"}
              onPress={onConfirm}
              className="flex-1"
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};
