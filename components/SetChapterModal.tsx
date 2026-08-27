import React, { useState, useEffect } from "react";
import { View, Text, Modal, Pressable, TextInput, TouchableOpacity } from "react-native";
import { BookOpen, Plus } from "lucide-react-native";
import { Button } from "./ui/Button";

interface SetChapterModalProps {
  visible: boolean;
  currentChapter: number;
  titleName: string;
  onSave: (newChapter: number) => void | Promise<void>;
  onCancel: () => void;
}

export const SetChapterModal = ({
  visible,
  currentChapter,
  titleName,
  onSave,
  onCancel,
}: SetChapterModalProps) => {
  const [textValue, setTextValue] = useState(currentChapter.toString());
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (visible) {
      setTextValue(currentChapter.toString());
    }
  }, [visible, currentChapter]);

  const handleQuickAdd = (amount: number) => {
    const parsed = parseFloat(textValue) || 0;
    const next = Math.max(0, parsed + amount);
    setTextValue(next.toString());
  };

  const handleSave = async () => {
    const parsed = parseFloat(textValue);
    const next = isNaN(parsed) || parsed < 0 ? 0 : parsed;
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      await onSave(next);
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
              <BookOpen size={20} color="#E94560" />
            </View>
            <View className="flex-1">
              <Text className="text-textPrimary text-lg font-bold">
                Set Chapter
              </Text>
              <Text className="text-textSecondary text-xs" numberOfLines={1}>
                {titleName}
              </Text>
            </View>
          </View>

          {/* Number Input Box */}
          <View className="bg-surface2 border border-border rounded-2xl p-3 mb-4 items-center justify-center">
            <Text className="text-textSecondary text-xs mb-1">Current Chapter</Text>
            <TextInput
              value={textValue}
              onChangeText={setTextValue}
              keyboardType="decimal-pad"
              autoFocus
              selectTextOnFocus
              className="text-textPrimary text-3xl font-bold text-center w-full py-1"
            />
          </View>

          {/* Quick Jump Buttons */}
          <View className="flex-row justify-center gap-2 mb-6">
            <TouchableOpacity
              onPress={() => handleQuickAdd(1)}
              className="px-3 py-1.5 rounded-xl bg-surface2 border border-border flex-row items-center"
            >
              <Plus size={12} color="#E94560" className="mr-1" />
              <Text className="text-textPrimary text-xs font-semibold">1</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => handleQuickAdd(5)}
              className="px-3 py-1.5 rounded-xl bg-surface2 border border-border flex-row items-center"
            >
              <Plus size={12} color="#E94560" className="mr-1" />
              <Text className="text-textPrimary text-xs font-semibold">5</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => handleQuickAdd(10)}
              className="px-3 py-1.5 rounded-xl bg-surface2 border border-border flex-row items-center"
            >
              <Plus size={12} color="#E94560" className="mr-1" />
              <Text className="text-textPrimary text-xs font-semibold">10</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setTextValue("0")}
              className="px-3 py-1.5 rounded-xl bg-surface2 border border-border"
            >
              <Text className="text-textSecondary text-xs font-semibold">Reset</Text>
            </TouchableOpacity>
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
              title="Save"
              variant="primary"
              onPress={handleSave}
              isLoading={isSubmitting}
              className="flex-1"
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};
