import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  BackHandler,
} from "react-native";
import React, { useState, useCallback, useMemo, useEffect } from "react";
import { useReadingList } from "../../hooks/useReadingList";
import { TitleCard } from "../../components/TitleCard";
import { ReadingStatus } from "../../types";
import { useFocusEffect } from "expo-router";
import { Skeleton } from "../../components/ui/Skeleton";
import { SearchBar } from "../../components/ui/SearchBar";
import { ConfirmModal } from "../../components/ui/ConfirmModal";
import { PasswordVerifyModal } from "../../components/PasswordVerifyModal";
import { BulkStatusModal } from "../../components/BulkStatusModal";
import { Toast } from "../../components/ui/Toast";
import { authenticateWithBiometrics } from "../../lib/biometrics";
import {
  X,
  Lock,
  Trash2,
  Eye,
  EyeOff,
  Layers,
} from "lucide-react-native";

type FilterTabValue = ReadingStatus | "all" | "hidden";

const STATUS_FILTERS: { label: string; value: FilterTabValue; isSecret?: boolean }[] = [
  { label: "All", value: "all" },
  { label: "Reading", value: "reading" },
  { label: "Plan to Read", value: "plan_to_read" },
  { label: "On Hold", value: "on_hold" },
  { label: "Completed", value: "completed" },
  { label: "Dropped", value: "dropped" },
  { label: "Hidden", value: "hidden", isSecret: true },
];

const HomeSkeleton = () => (
  <View className="flex-1 px-6 pt-2">
    {[1, 2, 3, 4].map((i) => (
      <View
        key={i}
        className="bg-surface p-4 mb-4 rounded-2xl flex-row border border-border"
      >
        <Skeleton className="w-20 h-28 rounded-xl" />
        <View className="flex-1 ml-4 justify-between py-1 h-28">
          <View>
            <Skeleton className="w-16 h-4 mb-2" />
            <Skeleton className="w-full h-5 mb-1.5" />
            <Skeleton className="w-2/3 h-5" />
          </View>
          <View className="flex-row items-end justify-between">
            <View>
              <Skeleton className="w-12 h-3 mb-1" />
              <Skeleton className="w-16 h-4" />
            </View>
            <Skeleton className="w-20 h-6 rounded-lg" />
          </View>
        </View>
      </View>
    ))}
  </View>
);

export default function HomeScreen() {
  const [activeFilter, setActiveFilter] = useState<FilterTabValue>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isHiddenUnlocked, setIsHiddenUnlocked] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  // Multi-select state (activated by long-pressing any title card)
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showBulkDeleteConfirm, setShowBulkDeleteConfirm] = useState(false);
  const [showBulkStatusModal, setShowBulkStatusModal] = useState(false);

  // Toast
  const [toast, setToast] = useState<{
    message: string;
    type?: "success" | "error";
  } | null>(null);

  const isViewingHidden = activeFilter === "hidden";

  const filterOptions = useMemo(() => {
    if (isViewingHidden) {
      return { status: "all" as const, showHidden: true };
    }
    return {
      status: activeFilter as ReadingStatus | "all",
      showHidden: false,
    };
  }, [activeFilter, isViewingHidden]);

  const {
    data,
    isLoading,
    isRefreshing,
    error,
    refresh,
    refreshSilent,
    bulkDelete,
    bulkSetHidden,
    bulkUpdateStatus,
  } = useReadingList(filterOptions);

  useFocusEffect(
    useCallback(() => {
      refreshSilent();
    }, [refreshSilent]),
  );

  // Handle Android Hardware / Gesture Back Press in Selection Mode
  useEffect(() => {
    if (!isSelectionMode) return;

    const onBackPress = () => {
      handleExitSelectionMode();
      return true; // prevent exiting the app
    };

    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      onBackPress,
    );

    return () => subscription.remove();
  }, [isSelectionMode]);

  // Filter list by search query
  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return data;
    const q = searchQuery.toLowerCase();
    return data.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        (item.format && item.format.toLowerCase().includes(q)),
    );
  }, [data, searchQuery]);

  // Handle Tab Switch (with biometric gate for "Hidden")
  const handleSelectFilter = async (filter: FilterTabValue) => {
    if (isSelectionMode) {
      setIsSelectionMode(false);
      setSelectedIds([]);
    }

    if (filter === "hidden") {
      if (isHiddenUnlocked) {
        setActiveFilter("hidden");
        return;
      }

      // Try Biometrics First
      const authResult = await authenticateWithBiometrics("Unlock Hidden Titles");
      if (authResult.success) {
        setIsHiddenUnlocked(true);
        setActiveFilter("hidden");
      } else {
        // Fallback to Password
        setShowPasswordModal(true);
      }
      return;
    }

    setActiveFilter(filter);
  };

  const handlePasswordSuccess = () => {
    setShowPasswordModal(false);
    setIsHiddenUnlocked(true);
    setActiveFilter("hidden");
    setToast({ message: "Hidden library unlocked", type: "success" });
  };

  // Selection Mode helpers
  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSelectAll = () => {
    if (selectedIds.length === filteredData.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredData.map((item) => item.id));
    }
  };

  const handleEnterSelectionMode = (initialId?: string) => {
    setIsSelectionMode(true);
    setSelectedIds(initialId ? [initialId] : []);
  };

  const handleExitSelectionMode = () => {
    setIsSelectionMode(false);
    setSelectedIds([]);
  };

  // Bulk Actions
  const handleBulkDelete = async () => {
    const count = selectedIds.length;
    const { error: err } = await bulkDelete(selectedIds);
    setShowBulkDeleteConfirm(false);
    if (err) {
      setToast({ message: "Failed to delete titles", type: "error" });
    } else {
      setToast({
        message: `Deleted ${count} ${count === 1 ? "title" : "titles"}`,
        type: "success",
      });
      handleExitSelectionMode();
    }
  };

  const handleBulkToggleHide = async () => {
    const targetHiddenState = !isViewingHidden;
    const count = selectedIds.length;
    const { error: err } = await bulkSetHidden(selectedIds, targetHiddenState);
    if (err) {
      setToast({ message: "Failed to update titles", type: "error" });
    } else {
      setToast({
        message: targetHiddenState
          ? `Hidden ${count} ${count === 1 ? "title" : "titles"}`
          : `Unhidden ${count} ${count === 1 ? "title" : "titles"}`,
        type: "success",
      });
      handleExitSelectionMode();
    }
  };

  const handleBulkStatusChange = async (status: ReadingStatus) => {
    const count = selectedIds.length;
    const { error: err } = await bulkUpdateStatus(selectedIds, status);
    setShowBulkStatusModal(false);
    if (err) {
      setToast({ message: "Failed to update status", type: "error" });
    } else {
      setToast({
        message: `Updated status for ${count} ${count === 1 ? "title" : "titles"}`,
        type: "success",
      });
      handleExitSelectionMode();
    }
  };

  const allSelected =
    filteredData.length > 0 && selectedIds.length === filteredData.length;

  return (
    <View className="flex-1 bg-background">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          visible={!!toast}
          onHide={() => setToast(null)}
        />
      )}

      {/* Password Fallback Modal */}
      <PasswordVerifyModal
        visible={showPasswordModal}
        onSuccess={handlePasswordSuccess}
        onCancel={() => setShowPasswordModal(false)}
      />

      {/* Bulk Delete Confirm Modal */}
      <ConfirmModal
        visible={showBulkDeleteConfirm}
        title="Delete Selected Titles"
        message={`Are you sure you want to delete ${selectedIds.length} ${
          selectedIds.length === 1 ? "title" : "titles"
        }? This cannot be undone.`}
        confirmLabel="Delete"
        tone="primary"
        onConfirm={handleBulkDelete}
        onCancel={() => setShowBulkDeleteConfirm(false)}
      />

      {/* Bulk Status Modal */}
      <BulkStatusModal
        visible={showBulkStatusModal}
        selectedCount={selectedIds.length}
        onSelectStatus={handleBulkStatusChange}
        onCancel={() => setShowBulkStatusModal(false)}
      />

      {/* Top Toolbar: Sleek Contextual Action Header in Selection Mode vs Normal Search Bar */}
      {isSelectionMode ? (
        <View className="flex-row items-center justify-between px-6 py-3 bg-surface border-b border-border">
          <View className="flex-row items-center">
            <TouchableOpacity
              onPress={handleExitSelectionMode}
              accessibilityRole="button"
              accessibilityLabel="Cancel selection mode"
              className="w-9 h-9 rounded-full bg-surface2 items-center justify-center mr-3 active:opacity-70"
            >
              <X size={18} color="#FFFFFF" />
            </TouchableOpacity>
            <Text className="text-textPrimary font-bold text-base">
              {selectedIds.length} Selected
            </Text>
          </View>

          <TouchableOpacity
            onPress={handleSelectAll}
            accessibilityRole="button"
            accessibilityLabel={allSelected ? "Deselect all" : "Select all"}
            className="px-3.5 py-1.5 rounded-xl bg-surface2 border border-border active:opacity-70"
          >
            <Text className="text-primary font-semibold text-xs">
              {allSelected ? "Deselect All" : "Select All"}
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View className="px-6 pt-2 pb-3.5">
          <SearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search your library..."
          />
        </View>
      )}

      {/* Filter Tabs */}
      <View className="pb-4">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 24 }}
        >
          {STATUS_FILTERS.map((filter) => {
            const isActive = activeFilter === filter.value;
            return (
              <TouchableOpacity
                key={filter.value}
                onPress={() => handleSelectFilter(filter.value)}
                className={`mr-3 px-4 py-2 rounded-full flex-row items-center ${
                  isActive ? "bg-primary" : "bg-surface border border-border/50"
                }`}
              >
                {filter.isSecret && (
                  <Lock
                    size={11}
                    color={isActive ? "#FFFFFF" : "#888888"}
                    className="mr-1"
                  />
                )}
                <Text
                  className={`font-semibold text-xs ${
                    isActive ? "text-white" : "text-textSecondary"
                  } ${filter.isSecret ? "ml-1" : ""}`}
                >
                  {filter.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Main List */}
      {isLoading && (!data || data.length === 0) ? (
        <HomeSkeleton />
      ) : (
        <FlatList
          data={filteredData}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TitleCard
              item={item}
              isSelectionMode={isSelectionMode}
              isSelected={selectedIds.includes(item.id)}
              onSelect={handleToggleSelect}
              onLongPress={() => {
                if (!isSelectionMode) {
                  handleEnterSelectionMode(item.id);
                }
              }}
            />
          )}
          contentContainerStyle={{
            paddingHorizontal: 24,
            paddingTop: 4,
            paddingBottom: isSelectionMode ? 160 : 130,
          }}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={refresh}
              tintColor="#E94560"
            />
          }
          ListEmptyComponent={() => (
            <View className="items-center mt-20 px-6">
              <Text
                className={`text-base text-center ${
                  error ? "text-primary" : "text-textSecondary"
                }`}
              >
                {error
                  ? `Could not load your library.\n${error}`
                  : searchQuery
                  ? `No titles match "${searchQuery}".`
                  : isViewingHidden
                  ? "No hidden titles."
                  : activeFilter === "all"
                  ? "Your library is empty.\nGo to Search to add some titles!"
                  : `No titles marked as "${
                      STATUS_FILTERS.find((f) => f.value === activeFilter)
                        ?.label
                    }".`}
              </Text>
              {searchQuery ? (
                <TouchableOpacity
                  onPress={() => setSearchQuery("")}
                  className="mt-4 bg-surface px-4 py-2 rounded-xl border border-border"
                >
                  <Text className="text-primary text-xs font-semibold">
                    Clear Search
                  </Text>
                </TouchableOpacity>
              ) : null}
            </View>
          )}
        />
      )}

      {/* Floating Bottom Bulk Actions Bar */}
      {isSelectionMode && selectedIds.length > 0 && (
        <View className="absolute bottom-6 left-6 right-6 bg-surface p-3 rounded-2xl border border-border shadow-2xl flex-row items-center justify-around">
          {/* Change Status */}
          <TouchableOpacity
            onPress={() => setShowBulkStatusModal(true)}
            className="items-center py-1 px-3 rounded-xl"
          >
            <Layers size={20} color="#FFFFFF" />
            <Text className="text-white text-[11px] font-semibold mt-1">
              Status
            </Text>
          </TouchableOpacity>

          {/* Hide / Unhide */}
          <TouchableOpacity
            onPress={handleBulkToggleHide}
            className="items-center py-1 px-3 rounded-xl"
          >
            {isViewingHidden ? (
              <>
                <Eye size={20} color="#FFFFFF" />
                <Text className="text-white text-[11px] font-semibold mt-1">
                  Unhide
                </Text>
              </>
            ) : (
              <>
                <EyeOff size={20} color="#FFFFFF" />
                <Text className="text-white text-[11px] font-semibold mt-1">
                  Hide
                </Text>
              </>
            )}
          </TouchableOpacity>

          {/* Delete */}
          <TouchableOpacity
            onPress={() => setShowBulkDeleteConfirm(true)}
            className="items-center py-1 px-3 rounded-xl"
          >
            <Trash2 size={20} color="#E94560" />
            <Text className="text-primary text-[11px] font-semibold mt-1">
              Delete
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}
