import React, { useState, useEffect } from "react";
import { View, Text, Modal, Pressable, Image, TouchableOpacity } from "react-native";
import { PlusCircle } from "lucide-react-native";
import { MangaMetadata, ReadingStatus } from "../types";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";

interface AddTitleModalProps {
  visible: boolean;
  item: MangaMetadata | null;
  onConfirm: (status: ReadingStatus) => void | Promise<void>;
  onCancel: () => void;
}

const QUICK_STATUSES: { label: string; value: ReadingStatus }[] = [
  { label: "Plan to Read", value: "plan_to_read" },
  { label: "Reading", value: "reading" },
  { label: "On Hold", value: "on_hold" },
  { label: "Completed", value: "completed" },
];

export const AddTitleModal = ({
  visible,
  item,
  onConfirm,
  onCancel,
}: AddTitleModalProps) => {
  const [selectedStatus, setSelectedStatus] =
    useState<ReadingStatus>("plan_to_read");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (visible) {
      setSelectedStatus("plan_to_read");
    }
  }, [visible]);

  if (!item) return null;

  const handleConfirm = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      await onConfirm(selectedStatus);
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
              <PlusCircle size={22} color="#E94560" />
            </View>
            <View className="flex-1">
              <Text className="text-textPrimary text-lg font-bold">
                Add to Library
              </Text>
              <Text className="text-textSecondary text-xs">
                Confirm title details
              </Text>
            </View>
          </View>

          {/* Item Preview Card */}
          <View className="bg-surface2 p-3 rounded-2xl flex-row items-center mb-5 border border-border">
            <Image
              source={{ uri: item.cover_url ?? undefined }}
              className="w-14 h-20 rounded-xl bg-surface"
              resizeMode="cover"
            />
            <View className="flex-1 ml-3">
              <View className="flex-row items-center mb-1">
                <Badge label={item.format} variant={item.format} />
              </View>
              <Text
                className="text-textPrimary font-bold text-base leading-5"
                numberOfLines={2}
              >
                {item.title}
              </Text>
            </View>
          </View>

          {/* Status Selection */}
          <Text className="text-textSecondary text-xs font-semibold uppercase tracking-wider mb-2">
            Initial Status
          </Text>
          <View className="flex-row flex-wrap gap-2 mb-6">
            {QUICK_STATUSES.map((st) => (
              <TouchableOpacity
                key={st.value}
                onPress={() => setSelectedStatus(st.value)}
                className={`px-3 py-2 rounded-xl border ${
                  selectedStatus === st.value
                    ? "bg-primary border-primary"
                    : "bg-surface2 border-border"
                }`}
              >
                <Text
                  className={`text-xs font-semibold ${
                    selectedStatus === st.value
                      ? "text-white"
                      : "text-textSecondary"
                  }`}
                >
                  {st.label}
                </Text>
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
              title="Add Title"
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
