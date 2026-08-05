import {
  View,
  Text,
  ScrollView,
  Image,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import { supabase } from "../../lib/supabase";
import { ReadingListItem, ReadingStatus } from "../../types";
import { Badge } from "../../components/ui/Badge";
import { StatusPicker, STATUSES } from "../../components/StatusPicker";
import { ChapterInput } from "../../components/ChapterInput";
import { Input } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import {
  ChevronLeft,
  Trash2,
  ExternalLink,
  BookOpen,
  Pencil,
  Check,
} from "lucide-react-native";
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

// Only http(s) is safe to hand to the OS opener; javascript:/file:/intent: are not.
const toOpenableUrl = (raw: string) => {
  const url = raw.trim();
  return /^https?:\/\//i.test(url) ? url : null;
};

export default function TitleDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [item, setItem] = useState<ReadingListItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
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

  // What the server has vs. what the user has typed, so unmounting mid-debounce
  // flushes the edit instead of dropping it.
  const savedTextRef = useRef({ sourceUrl: "", notes: "" });
  const latestTextRef = useRef({ sourceUrl: "", notes: "" });
  latestTextRef.current = { sourceUrl, notes };

  const updateField = useCallback(
    async (fields: Record<string, unknown>) => {
      setIsSaving(true);
      const { error } = await supabase
        .from("reading_list")
        .update(fields)
        .eq("id", id);

      if (error) {
        setToast({ message: error.message, type: "error" });
      }
      setIsSaving(false);
      return { error };
    },
    [id],
  );

  const fetchDetail = useCallback(async () => {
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
      const row = data as ReadingListItem;
      setItem(row);
      setStatus(row.status);
      setChapter(row.last_chapter ?? 0);
      setSourceUrl(row.source_url ?? "");
      setNotes(row.notes ?? "");
      savedTextRef.current = {
        sourceUrl: row.source_url ?? "",
        notes: row.notes ?? "",
      };
    }
    setIsLoading(false);
  }, [id, router]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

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
    }
  };

  const saveText = useCallback(async () => {
    const pending = latestTextRef.current;
    if (
      pending.sourceUrl === savedTextRef.current.sourceUrl &&
      pending.notes === savedTextRef.current.notes
    ) {
      return;
    }
    savedTextRef.current = pending;
    await updateField({ source_url: pending.sourceUrl, notes: pending.notes });
  }, [updateField]);

  // Debounced save for text inputs
  useEffect(() => {
    if (isLoading) return;
    const timer = setTimeout(saveText, 1000);
    return () => clearTimeout(timer);
  }, [sourceUrl, notes, isLoading, saveText]);

  // Leaving the screen inside the debounce window must not lose the edit.
  useEffect(() => () => void saveText(), [saveText]);

  const openableUrl = toOpenableUrl(sourceUrl);
  const showReadBar = !isEditing && !!openableUrl;

  const handleRead = async () => {
    if (!openableUrl) return;
    try {
      await Linking.openURL(openableUrl);
    } catch {
      setToast({ message: "Could not open this link", type: "error" });
    }
  };

  const handleDelete = async () => {
    const { error } = await supabase.from("reading_list").delete().eq("id", id);
    if (error) {
      setToast({ message: error.message, type: "error" });
      setShowDeleteConfirm(false);
    } else {
      savedTextRef.current = latestTextRef.current; // nothing left to flush
      router.back();
    }
  };

  if (isLoading) {
    return <DetailSkeleton />;
  }

  if (!item) return null;

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen options={{ headerShown: false, title: item.title }} />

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
        tone="danger"
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteConfirm(false)}
      />

      <ScrollView
        className="flex-1 bg-background"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={showReadBar ? { paddingBottom: 96 } : undefined}
      >
        {/* Header / Cover Area */}
        <View className="relative h-80">
          <Image
            source={{ uri: item.cover_url ?? undefined }}
            className="w-full h-full bg-surface2 opacity-40"
            blurRadius={10}
          />
          <View className="absolute inset-0 bg-black/40" />

          <TouchableOpacity
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            className="absolute top-12 left-6 bg-black/50 w-10 h-10 rounded-full items-center justify-center"
          >
            <ChevronLeft color="#FFFFFF" size={24} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              if (isEditing) saveText();
              setIsEditing(!isEditing);
            }}
            accessibilityRole="button"
            accessibilityLabel={isEditing ? "Done editing" : "Edit details"}
            className="absolute top-12 right-6 bg-black/50 w-10 h-10 rounded-full items-center justify-center"
          >
            {isEditing ? (
              <Check color="#E94560" size={22} />
            ) : (
              <Pencil color="#FFFFFF" size={20} />
            )}
          </TouchableOpacity>

          <View className="absolute bottom-6 left-6 right-6 flex-row items-end">
            <Image
              source={{ uri: item.cover_url ?? undefined }}
              className="w-28 h-40 rounded-xl bg-surface2 border-2 border-border"
            />
            <View className="flex-1 ml-4 mb-2">
              {/* Row wrapper so the badge hugs its text instead of stretching */}
              <View className="flex-row items-center">
                <Badge label={item.format} variant={item.format} />
              </View>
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
              {isEditing ? "Management" : "Overview"}
            </Text>
            {isSaving && (
              <View className="flex-row items-center">
                <ActivityIndicator size="small" color="#E94560" />
                <Text className="text-primary text-xs ml-2">Saving...</Text>
              </View>
            )}
          </View>

          {isEditing ? (
            <>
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
                  {openableUrl && (
                    <TouchableOpacity
                      onPress={handleRead}
                      accessibilityRole="link"
                      accessibilityLabel="Open source URL"
                    >
                      <ExternalLink size={16} color="#E94560" />
                    </TouchableOpacity>
                  )}
                </View>
                <Input
                  value={sourceUrl}
                  onChangeText={setSourceUrl}
                  placeholder="https://mangadex.org/..."
                  autoCapitalize="none"
                  keyboardType="url"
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
            </>
          ) : (
            <>
              <View className="flex-row mb-6">
                <View className="flex-1 bg-surface border border-border rounded-xl p-4 mr-3">
                  <Text className="text-textSecondary text-xs uppercase tracking-wider mb-1">
                    Status
                  </Text>
                  <Text className="text-textPrimary text-base font-semibold">
                    {STATUSES.find((s) => s.value === status)?.label ?? status}
                  </Text>
                </View>
                <View className="flex-1 bg-surface border border-border rounded-xl p-4">
                  <Text className="text-textSecondary text-xs uppercase tracking-wider mb-1">
                    Chapter
                  </Text>
                  <Text className="text-textPrimary text-base font-semibold">
                    {chapter}
                  </Text>
                </View>
              </View>

              {notes ? (
                <View className="mb-6">
                  <Text className="text-textSecondary text-sm font-medium mb-2">
                    Personal Notes
                  </Text>
                  <Text className="text-textPrimary text-sm leading-5">
                    {notes}
                  </Text>
                </View>
              ) : null}
            </>
          )}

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

          {isEditing && (
            <Button
              variant="outline"
              onPress={() => setShowDeleteConfirm(true)}
              accessibilityLabel="Remove from library"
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
          )}
        </View>
      </ScrollView>

      {showReadBar && (
        <View className="absolute bottom-0 left-0 right-0 px-6 pt-4 pb-10 bg-background border-t border-border">
          <Button
            onPress={handleRead}
            accessibilityRole="link"
            accessibilityLabel="Read at source"
          >
            <View className="flex-row items-center">
              <BookOpen size={18} color="#FFFFFF" />
              <Text className="text-white text-base font-semibold ml-2">
                Read
              </Text>
            </View>
          </Button>
        </View>
      )}
    </View>
  );
}
