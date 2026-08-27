import {
  View,
  Text,
  ScrollView,
  Image,
  ActivityIndicator,
  TouchableOpacity,
  TextInput,
  BackHandler,
} from "react-native";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import { supabase } from "../../lib/supabase";
import { ReadingListItem, ReadingStatus } from "../../types";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import {
  ChevronLeft,
  Trash2,
  ExternalLink,
  BookOpen,
  Pencil,
  Check,
  Eye,
  EyeOff,
  Minus,
  Plus,
  ChevronDown,
  Globe,
  FileText,
  ShieldAlert,
} from "lucide-react-native";
import * as Linking from "expo-linking";
import { ConfirmModal } from "../../components/ui/ConfirmModal";
import { Toast } from "../../components/ui/Toast";
import { Skeleton } from "../../components/ui/Skeleton";
import { SetChapterModal } from "../../components/SetChapterModal";
import { QuickStatusModal } from "../../components/QuickStatusModal";
import { formatStatus } from "../../lib/utils";

const DetailSkeleton = () => (
  <View className="flex-1 bg-background">
    <View className="h-80 relative">
      <Skeleton className="w-full h-full rounded-none" />
      <View className="absolute bottom-6 left-6 right-6 flex-row items-end">
        <Skeleton className="w-28 h-40 rounded-2xl" />
        <View className="flex-1 ml-4 mb-2">
          <Skeleton className="w-16 h-4 mb-2" />
          <Skeleton className="w-full h-8 mb-1" />
          <Skeleton className="w-2/3 h-8" />
        </View>
      </View>
    </View>
    <View className="px-6 py-5">
      <Skeleton className="w-24 h-4 mb-4" />
      {/* Status and Progress Skeletons */}
      <View className="flex-row gap-3 mb-5">
        <Skeleton className="flex-1 h-[104px] rounded-2xl" />
        <Skeleton className="flex-1 h-[104px] rounded-2xl" />
      </View>
      {/* Notes / Description Skeleton Cards */}
      <Skeleton className="w-full h-24 rounded-2xl mb-5" />
      <Skeleton className="w-full h-36 rounded-2xl mb-5" />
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
  const [showChapterModal, setShowChapterModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);

  const [toast, setToast] = useState<{
    message: string;
    type?: "success" | "error";
  } | null>(null);

  // Form state
  const [status, setStatus] = useState<ReadingStatus>("plan_to_read");
  const [chapter, setChapter] = useState(0);
  const [sourceUrl, setSourceUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [isHidden, setIsHidden] = useState(false);

  // What the server has vs. what the user has typed, so unmounting mid-debounce
  // flushes the edit instead of dropping it.
  const savedTextRef = useRef({ sourceUrl: "", notes: "" });
  const latestTextRef = useRef({ sourceUrl: "", notes: "" });
  latestTextRef.current = { sourceUrl, notes };

  const updateField = useCallback(
    async (fields: Record<string, unknown>) => {
      setIsSaving(true);
      const now = new Date().toISOString();
      const { error } = await supabase
        .from("reading_list")
        .update({ ...fields, updated_at: now })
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
      setIsHidden(row.is_hidden ?? false);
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

  // Direct 1-tap increment in Overview Mode
  const handleQuickIncrement = async (delta: number) => {
    const nextChapter = Math.max(0, chapter + delta);
    const prevChapter = chapter;
    setChapter(nextChapter);

    // Smart promotion: auto switch plan_to_read -> reading when reading chapters
    let nextStatus = status;
    if (status === "plan_to_read" && nextChapter > 0) {
      nextStatus = "reading";
      setStatus("reading");
    }

    const { error } = await updateField({
      last_chapter: nextChapter,
      status: nextStatus,
    });

    if (error) {
      setChapter(prevChapter);
    } else {
      setToast({
        message: `Chapter ${nextChapter}${
          nextStatus !== status ? " • Started Reading" : ""
        }`,
        type: "success",
      });
    }
  };

  const handleSaveDirectChapter = async (newChapter: number) => {
    setShowChapterModal(false);
    await handleChapterChange(newChapter);
    setToast({
      message: `Updated to Chapter ${newChapter}`,
      type: "success",
    });
  };

  const handleQuickStatusSelect = async (newStatus: ReadingStatus) => {
    setShowStatusModal(false);
    await handleStatusChange(newStatus);
    setToast({
      message: `Status: ${formatStatus(newStatus)}`,
      type: "success",
    });
  };

  const handleToggleHide = async () => {
    const nextHidden = !isHidden;
    setIsHidden(nextHidden);
    const { error } = await updateField({ is_hidden: nextHidden });
    if (error) {
      setIsHidden(!nextHidden);
    } else {
      setToast({
        message: nextHidden ? "Title hidden from library" : "Title unhidden",
        type: "success",
      });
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

  const handleBack = useCallback(() => {
    if (isEditing) {
      saveText();
      setIsEditing(false);
    } else {
      router.back();
    }
  }, [isEditing, saveText, router]);

  // Handle hardware / gesture back on Android when editing
  useEffect(() => {
    if (!isEditing) return;

    const onBackPress = () => {
      saveText();
      setIsEditing(false);
      return true; // prevent router.back() to library
    };

    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      onBackPress,
    );

    return () => subscription.remove();
  }, [isEditing, saveText]);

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

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen options={{ headerShown: false, title: item?.title ?? "" }} />

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          visible={!!toast}
          onHide={() => setToast(null)}
        />
      )}

      {/* Direct Chapter Input Modal */}
      <SetChapterModal
        visible={showChapterModal}
        currentChapter={chapter}
        titleName={item?.title ?? "Title"}
        onSave={handleSaveDirectChapter}
        onCancel={() => setShowChapterModal(false)}
      />

      {/* Quick Status Modal in Overview Mode */}
      <QuickStatusModal
        visible={showStatusModal}
        currentStatus={status}
        onSelectStatus={handleQuickStatusSelect}
        onCancel={() => setShowStatusModal(false)}
      />

      <ConfirmModal
        visible={showDeleteConfirm}
        title="Delete Title"
        message="Are you sure you want to remove this from your library?"
        confirmLabel="Delete"
        tone="primary"
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteConfirm(false)}
      />

      {isLoading ? (
        <DetailSkeleton />
      ) : !item ? null : (
        <ScrollView
          className="flex-1 bg-background"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: showReadBar ? 120 : 40 }}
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
              onPress={handleBack}
              accessibilityRole="button"
              accessibilityLabel={isEditing ? "Close edit mode" : "Go back"}
              className="absolute top-12 left-6 bg-black/50 w-10 h-10 rounded-full items-center justify-center active:opacity-70"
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
              className={`absolute top-12 right-6 h-10 px-3.5 rounded-full items-center justify-center flex-row active:opacity-70 ${
                isEditing ? "bg-primary" : "bg-black/50"
              }`}
            >
              {isEditing ? (
                <>
                  <Check color="#FFFFFF" size={16} strokeWidth={3} />
                  <Text className="text-white text-xs font-bold ml-1.5">Done</Text>
                </>
              ) : (
                <Pencil color="#FFFFFF" size={18} />
              )}
            </TouchableOpacity>

            <View className="absolute bottom-6 left-6 right-6 flex-row items-end">
              <Image
                source={{ uri: item.cover_url ?? undefined }}
                className="w-28 h-40 rounded-2xl bg-surface2 border-2 border-border"
              />
              <View className="flex-1 ml-4 mb-2">
                {/* Row wrapper so the badge hugs its text instead of stretching */}
                <View className="flex-row items-center gap-2">
                  <Badge label={item.format} variant={item.format} />
                  {isHidden && (
                    <View className="flex-row items-center bg-surface2 px-2 py-0.5 rounded-full border border-border">
                      <EyeOff size={10} color="#888888" />
                      <Text className="text-textSecondary text-[10px] ml-1 font-medium">
                        Hidden
                      </Text>
                    </View>
                  )}
                </View>
                <Text
                  className="text-textPrimary text-2xl font-bold mt-1.5"
                  numberOfLines={3}
                >
                  {item.title}
                </Text>
              </View>
            </View>
          </View>

          {/* Body Content */}
          <View className="px-6 py-5">
            {/* Section Header with Saving Indicator */}
            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-textSecondary text-xs uppercase tracking-widest font-bold">
                {isEditing ? "Edit Settings & Details" : "Overview"}
              </Text>
              {isSaving && (
                <View className="flex-row items-center">
                  <ActivityIndicator size="small" color="#E94560" />
                  <Text className="text-primary text-xs ml-2">Saving...</Text>
                </View>
              )}
            </View>

            {isEditing ? (
              /* Beautifully Grouped Edit Mode */
              <View className="flex-col gap-5">
                {/* Section 1: Notes & Links Card */}
                <View className="bg-surface border border-border rounded-2xl p-4">
                  <View className="flex-row items-center mb-4">
                    <FileText size={18} color="#E94560" />
                    <Text className="text-textPrimary font-bold text-base ml-2">
                      Notes & Source Link
                    </Text>
                  </View>

                  {/* Source URL Field */}
                  <View className="mb-4">
                    <View className="flex-row items-center justify-between mb-2">
                      <Text className="text-textSecondary text-xs font-semibold uppercase tracking-wider">
                        Source URL
                      </Text>
                      {openableUrl && (
                        <TouchableOpacity
                          onPress={handleRead}
                          accessibilityRole="link"
                          accessibilityLabel="Test open source URL"
                          className="flex-row items-center"
                        >
                          <ExternalLink size={12} color="#E94560" />
                          <Text className="text-primary text-xs ml-1 font-semibold">
                            Open Link
                          </Text>
                        </TouchableOpacity>
                      )}
                    </View>
                    <View className="bg-surface2 border border-border focus:border-primary rounded-xl px-3.5 py-2.5 flex-row items-center">
                      <Globe size={16} color="#888888" />
                      <TextInput
                        value={sourceUrl}
                        onChangeText={setSourceUrl}
                        placeholder="https://mangadex.org/..."
                        placeholderTextColor="#888888"
                        autoCapitalize="none"
                        keyboardType="url"
                        className="flex-1 text-textPrimary text-sm ml-2.5"
                      />
                    </View>
                  </View>

                  {/* Personal Notes Field */}
                  <View>
                    <Text className="text-textSecondary text-xs font-semibold uppercase tracking-wider mb-2">
                      Personal Notes
                    </Text>
                    <TextInput
                      value={notes}
                      onChangeText={setNotes}
                      placeholder="Write your personal thoughts, arc progress, or reminders..."
                      placeholderTextColor="#888888"
                      multiline
                      numberOfLines={4}
                      textAlignVertical="top"
                      className="bg-surface2 border border-border focus:border-primary rounded-xl p-3.5 text-textPrimary text-sm h-32 leading-5"
                    />
                  </View>
                </View>

                {/* Section 2: Preferences & Actions Card */}
                <View className="bg-surface border border-border rounded-2xl p-4">
                  <View className="flex-row items-center mb-4">
                    <ShieldAlert size={18} color="#888888" />
                    <Text className="text-textPrimary font-bold text-base ml-2">
                      Library Settings & Actions
                    </Text>
                  </View>

                  {/* Hide from Library Action */}
                  <TouchableOpacity
                    onPress={handleToggleHide}
                    accessibilityRole="button"
                    accessibilityLabel={isHidden ? "Unhide title" : "Hide from library"}
                    className="flex-row items-center justify-between py-3 border-b border-border/50 active:opacity-70"
                  >
                    <View className="flex-row items-center flex-1 mr-3">
                      <View className="w-10 h-10 rounded-xl bg-surface2 items-center justify-center mr-3">
                        {isHidden ? (
                          <Eye size={18} color="#E94560" />
                        ) : (
                          <EyeOff size={18} color="#888888" />
                        )}
                      </View>
                      <View className="flex-1">
                        <Text className="text-textPrimary font-semibold text-sm">
                          {isHidden ? "Unhide Title" : "Hide from Library"}
                        </Text>
                        <Text className="text-textSecondary text-xs mt-0.5">
                          {isHidden
                            ? "Move back to regular library list"
                            : "Hide from main view (accessible in Hidden tab)"}
                        </Text>
                      </View>
                    </View>

                    <View
                      className={`px-3 py-1.5 rounded-xl border ${
                        isHidden
                          ? "bg-primary/20 border-primary"
                          : "bg-surface2 border-border"
                      }`}
                    >
                      <Text
                        className={`text-xs font-bold ${
                          isHidden ? "text-primary" : "text-textSecondary"
                        }`}
                      >
                        {isHidden ? "Hidden" : "Visible"}
                      </Text>
                    </View>
                  </TouchableOpacity>

                  {/* Delete from Library Action */}
                  <TouchableOpacity
                    onPress={() => setShowDeleteConfirm(true)}
                    accessibilityRole="button"
                    accessibilityLabel="Delete title from library"
                    className="flex-row items-center justify-between pt-3 active:opacity-70"
                  >
                    <View className="flex-row items-center flex-1 mr-3">
                      <View className="w-10 h-10 rounded-xl bg-primary/10 items-center justify-center mr-3">
                        <Trash2 size={18} color="#E94560" />
                      </View>
                      <View className="flex-1">
                        <Text className="text-primary font-semibold text-sm">
                          Remove from Library
                        </Text>
                        <Text className="text-textSecondary text-xs mt-0.5">
                          Permanently delete from your reading tracker
                        </Text>
                      </View>
                    </View>

                    <View className="px-3 py-1.5 rounded-xl border border-primary/40 bg-primary/10">
                      <Text className="text-primary text-xs font-bold">
                        Delete
                      </Text>
                    </View>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              /* Clean Overview Mode */
              <>
                {/* Interactive Status & Chapter Progress Cards (Exact Equal Height & Padding) */}
                <View className="flex-row gap-3 mb-5">
                  {/* Quick Status Selector Card */}
                  <TouchableOpacity
                    onPress={() => setShowStatusModal(true)}
                    accessibilityRole="button"
                    accessibilityLabel={`Status: ${formatStatus(status)}, tap to change`}
                    className="flex-1 bg-surface border border-border rounded-2xl p-3.5 h-[104px] justify-between active:opacity-80"
                  >
                    <View className="flex-row items-center justify-between">
                      <Text className="text-textSecondary text-[11px] uppercase tracking-wider font-semibold">
                        Status
                      </Text>
                      <ChevronDown size={14} color="#888888" />
                    </View>
                    <View>
                      <Text
                        className="text-textPrimary text-base font-bold"
                        numberOfLines={1}
                      >
                        {formatStatus(status)}
                      </Text>
                      <Text className="text-textSecondary text-[10px] font-medium mt-0.5">
                        Tap to change
                      </Text>
                    </View>
                  </TouchableOpacity>

                  {/* Interactive Chapter Stepper Card */}
                  <View className="flex-1 bg-surface border border-border rounded-2xl p-3.5 h-[104px] justify-between">
                    <View className="flex-row items-center justify-between">
                      <Text className="text-textSecondary text-[11px] uppercase tracking-wider font-semibold">
                        Progress
                      </Text>
                      <TouchableOpacity
                        onPress={() => setShowChapterModal(true)}
                        accessibilityRole="button"
                        accessibilityLabel="Edit chapter number"
                        className="px-2 py-0.5 rounded-md bg-surface2"
                      >
                        <Text className="text-primary text-[10px] font-bold">
                          Edit
                        </Text>
                      </TouchableOpacity>
                    </View>

                    {/* Stepper Row: [-] [Ch. X] [+] */}
                    <View className="flex-row items-center justify-between">
                      <TouchableOpacity
                        onPress={() => handleQuickIncrement(-1)}
                        disabled={chapter <= 0}
                        accessibilityRole="button"
                        accessibilityLabel="Previous chapter"
                        className={`w-8 h-8 rounded-xl items-center justify-center border border-border ${
                          chapter <= 0
                            ? "bg-surface2/40 opacity-30"
                            : "bg-surface2 active:bg-surface2/70"
                        }`}
                      >
                        <Minus size={14} color="#FFFFFF" />
                      </TouchableOpacity>

                      <TouchableOpacity
                        onPress={() => setShowChapterModal(true)}
                        accessibilityRole="button"
                        accessibilityLabel={`Chapter ${chapter}, tap to set chapter`}
                        className="px-1.5 py-1 items-center active:opacity-70"
                      >
                        <Text className="text-textPrimary text-lg font-bold">
                          Ch. {chapter}
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        onPress={() => handleQuickIncrement(1)}
                        accessibilityRole="button"
                        accessibilityLabel="Next chapter"
                        className="w-8 h-8 rounded-xl bg-primary items-center justify-center active:opacity-80"
                      >
                        <Plus size={16} color="#FFFFFF" strokeWidth={3} />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>

                {/* Personal Notes Card */}
                {notes ? (
                  <View className="mb-5 bg-surface border border-border rounded-2xl p-4">
                    <Text className="text-textSecondary text-xs uppercase tracking-wider font-semibold mb-2">
                      Personal Notes
                    </Text>
                    <Text className="text-textPrimary text-sm leading-6">
                      {notes}
                    </Text>
                  </View>
                ) : null}

                {/* Description Card */}
                {item.description && (
                  <View className="mb-5 bg-surface border border-border rounded-2xl p-4">
                    <Text className="text-textSecondary text-xs uppercase tracking-wider font-semibold mb-2">
                      Description
                    </Text>
                    <Text className="text-textPrimary text-sm leading-6">
                      {item.description}
                    </Text>
                  </View>
                )}
              </>
            )}
          </View>
        </ScrollView>
      )}

      {/* Floating Read Bar */}
      {showReadBar && (
        <View className="absolute bottom-0 left-0 right-0 px-6 pt-3 pb-8 bg-background/95 border-t border-border">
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
