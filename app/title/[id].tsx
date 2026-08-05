import {
  View,
  Text,
  ScrollView,
  Image,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
} from "react-native";
import React, { useEffect, useState } from "react";
import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import { supabase } from "../../lib/supabase";
import { ReadingListItem, ReadingStatus } from "../../types";
import { Badge } from "../../components/ui/Badge";
import { StatusPicker } from "../../components/StatusPicker";
import { ChapterInput } from "../../components/ChapterInput";
import { Input } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import { ChevronLeft, Trash2, ExternalLink } from "lucide-react-native";
import * as Linking from "expo-linking";
import { ConfirmModal } from "../../components/ui/ConfirmModal";
import { Toast } from "../../components/ui/Toast";
import { Skeleton } from "../../components/ui/Skeleton";

const DetailSkeleton = () => (
  <View className="flex-1 bg-background">
    <View className="h-80 relative">
      <Skeleton className="w-full h-full rounded-none" />
      <View className="absolute bottom-6 left-6 right-6 flex-row items-end">
        <Skeleton className="w-28 h-40 rounded-xl" />
        <View className="flex-1 ml-4 mb-2">
          <Skeleton className="w-16 h-4 mb-2" />
          <Skeleton className="w-full h-8 mb-1" />
          <Skeleton className="w-2/3 h-8" />
        </View>
      </View>
    </View>
    <View className="px-6 py-8">
      <Skeleton className="w-24 h-4 mb-6" />
      <View className="flex-row flex-wrap mb-8">
        {[1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="w-20 h-10 rounded-lg mr-2 mb-2" />
        ))}
      </View>
      <Skeleton className="w-full h-16 rounded-xl mb-6" />
      <Skeleton className="w-24 h-4 mb-2" />
      <Skeleton className="w-full h-12 rounded-xl mb-6" />
      <Skeleton className="w-32 h-4 mb-2" />
      <Skeleton className="w-full h-32 rounded-xl" />
    </View>
  </View>
);

export default function TitleDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [item, setItem] = useState<ReadingListItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    type?: "success" | "error";
  } | null>(null);

  // Form state
  const [status, setStatus] = useState<ReadingStatus>("plan_to_read");
  const [chapter, setChapter] = useState(0);
  const [sourceUrl, setSourceUrl] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    fetchDetail();
  }, [id]);

  const fetchDetail = async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from("reading_list")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      setToast({ message: "Could not find this title", type: "error" });
      setTimeout(() => router.back(), 1500);
    } else {
      setItem(data as any);
      setStatus(data.status);
      setChapter(data.last_chapter);
      setSourceUrl(data.source_url || "");
      setNotes(data.notes || "");
    }
    setIsLoading(false);
  };

  const updateField = async (fields: any) => {
    setIsSaving(true);
    const { error } = await supabase
      .from("reading_list")
      .update({
        ...fields,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (error) {
      setToast({ message: error.message, type: "error" });
    }
    setIsSaving(false);
    return { error };
  };

  const handleStatusChange = async (newStatus: ReadingStatus) => {
    const prevStatus = status;
    setStatus(newStatus);
    const { error } = await updateField({ status: newStatus });
    if (error) {
      setStatus(prevStatus);
    }
  };

  const handleChapterChange = async (newChapter: number) => {
    const prevChapter = chapter;
    setChapter(newChapter);
    const { error } = await updateField({ last_chapter: newChapter });

    if (error) {
      setChapter(prevChapter);
    } else if (prevChapter !== newChapter) {
      await supabase.from("chapter_logs").insert({
        reading_list_id: id,
        chapter: newChapter,
      });
    }
  };

  // Debounced save for text inputs
  useEffect(() => {
    if (!item || isLoading) return;

    const timer = setTimeout(() => {
      if (
        sourceUrl !== (item.source_url || "") ||
        notes !== (item.notes || "")
      ) {
        updateField({ source_url: sourceUrl, notes });
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [sourceUrl, notes]);

  const handleDelete = async () => {
    const { error } = await supabase.from("reading_list").delete().eq("id", id);
    if (error) {
      setToast({ message: error.message, type: "error" });
    } else {
      router.back();
    }
  };

  if (isLoading) {
    return <DetailSkeleton />;
  }

  if (!item) return null;

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen
        options={{
          headerShown: false,
          title: item.title,
        }}
      />

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          visible={!!toast}
          onHide={() => setToast(null)}
        />
      )}

      <ConfirmModal
        visible={showDeleteConfirm}
        title="Delete Title"
        message="Are you sure you want to remove this from your library?"
        confirmLabel="Delete"
        isDanger
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteConfirm(false)}
      />

      <ScrollView
        className="flex-1 bg-background"
        showsVerticalScrollIndicator={false}
      >
        {/* Header / Cover Area */}
        <View className="relative h-80">
          <Image
            source={{
              uri: item.cover_url || "https://via.placeholder.com/300",
            }}
            className="w-full h-full opacity-40"
            blurRadius={10}
          />
          <View className="absolute inset-0 bg-black/40" />

          <TouchableOpacity
            onPress={() => router.back()}
            className="absolute top-12 left-6 bg-black/50 w-10 h-10 rounded-full items-center justify-center"
          >
            <ChevronLeft color="#FFFFFF" size={24} />
          </TouchableOpacity>

          <View className="absolute bottom-6 left-6 right-6 flex-row items-end">
            <Image
              source={{
                uri: item.cover_url || "https://via.placeholder.com/150",
              }}
              className="w-28 h-40 rounded-xl bg-surface2 border-2 border-border"
            />
            <View className="flex-1 ml-4 mb-2">
              <Badge label={item.format} variant={item.format} />
              <Text
                className="text-textPrimary text-2xl font-bold mt-1"
                numberOfLines={3}
              >
                {item.title}
              </Text>
            </View>
          </View>
        </View>

        {/* Content */}
        <View className="px-6 py-8">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-textSecondary text-xs uppercase tracking-widest font-bold">
              Management
            </Text>
            {isSaving && (
              <View className="flex-row items-center">
                <ActivityIndicator size="small" color="#E94560" />
                <Text className="text-primary text-xs ml-2">Saving...</Text>
              </View>
            )}
          </View>

          <StatusPicker
            currentStatus={status}
            onStatusChange={handleStatusChange}
          />

          <ChapterInput value={chapter} onChange={handleChapterChange} />

          <View className="mb-6">
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-textSecondary text-sm font-medium">
                Source URL
              </Text>
              {sourceUrl.startsWith("http") && (
                <TouchableOpacity onPress={() => Linking.openURL(sourceUrl)}>
                  <ExternalLink size={16} color="#E94560" />
                </TouchableOpacity>
              )}
            </View>
            <Input
              value={sourceUrl}
              onChangeText={setSourceUrl}
              placeholder="https://mangadex.org/..."
              className="mb-0"
            />
          </View>

          <Input
            label="Personal Notes"
            value={notes}
            onChangeText={setNotes}
            placeholder="Your thoughts..."
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            className="h-32 pt-3"
          />

          {item.description && (
            <View className="mb-8">
              <Text className="text-textSecondary text-sm font-medium mb-2">
                Description
              </Text>
              <Text className="text-textPrimary text-sm leading-5">
                {item.description}
              </Text>
            </View>
          )}

          <Button
            title="Remove from Library"
            variant="outline"
            onPress={() => setShowDeleteConfirm(true)}
            className="mb-10"
            style={{ borderColor: "#ef4444" }}
          >
            <View className="flex-row items-center">
              <Trash2 size={18} color="#ef4444" />
              <Text className="text-red-500 font-semibold ml-2">
                Remove from Library
              </Text>
            </View>
          </Button>
        </View>
      </ScrollView>
    </View>
  );
}
