import React, { useState } from "react";
import { View, Text, Modal, Pressable } from "react-native";
import { AlertTriangle, CheckCircle, HelpCircle } from "lucide-react-native";
import { Button } from "./Button";

const TONES = {
  primary: { color: "#E94560", Icon: HelpCircle },
  danger: { color: "#E94560", Icon: AlertTriangle },
  success: { color: "#4CAF50", Icon: CheckCircle },
};

interface ConfirmModalProps {
  visible: boolean;
  title: string;
  message: string;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: keyof typeof TONES;
  /** Drops the cancel button, turning this into an acknowledge-only dialog. */
  hideCancel?: boolean;
}

export const ConfirmModal = ({
  visible,
  title,
  message,
  onConfirm,
  onCancel,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "primary",
  hideCancel = false,
}: ConfirmModalProps) => {
  // Confirm handlers are async (a network delete), so the button owns a busy
  // state — otherwise a double tap fires the action twice.
  const [isConfirming, setIsConfirming] = useState(false);

  const handleConfirm = async () => {
    if (isConfirming) return;
    setIsConfirming(true);
    try {
      await onConfirm();
    } finally {
      setIsConfirming(false);
    }
  };

  const dismiss = () => {
    if (!isConfirming) onCancel();
  };

  const { color: accent, Icon } = TONES[tone];

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={dismiss}
      statusBarTranslucent
    >
      <View className="flex-1 items-center justify-center px-6">
        {/* Backdrop sits behind the card rather than wrapping it, so taps outside
            dismiss without the card having to swallow them. */}
        <Pressable
          onPress={dismiss}
          accessibilityRole="button"
          accessibilityLabel="Dismiss dialog"
          className="absolute inset-0 bg-black/70"
        />

        <View
          accessibilityViewIsModal
          className="bg-surface w-full max-w-sm px-6 pt-7 pb-6 rounded-3xl border border-border"
        >
          <View
            className="w-14 h-14 rounded-full items-center justify-center self-center mb-4"
            style={{ backgroundColor: `${accent}1F` }}
          >
            <Icon size={26} color={accent} />
          </View>

          <Text className="text-textPrimary text-xl font-bold text-center mb-2">
            {title}
          </Text>
          <Text className="text-textSecondary text-base text-center leading-6 mb-6">
            {message}
          </Text>

          <View className="flex-row gap-3">
            {!hideCancel && (
              <Button
                title={cancelLabel}
                variant="outline"
                onPress={dismiss}
                disabled={isConfirming}
                accessibilityLabel={cancelLabel}
                className="flex-1"
              />
            )}
            <Button
              title={confirmLabel}
              variant={tone === "danger" ? "danger" : "primary"}
              onPress={handleConfirm}
              isLoading={isConfirming}
              accessibilityLabel={confirmLabel}
              className="flex-1"
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};
