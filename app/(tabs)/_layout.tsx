import React, { useState } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { withLayoutContext } from "expo-router";
import {
  createMaterialTopTabNavigator,
  MaterialTopTabNavigationOptions,
} from "@react-navigation/material-top-tabs";
import { BookOpen, Search, BarChart2, LogOut } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { supabase } from "../../lib/supabase";
import { ConfirmModal } from "../../components/ui/ConfirmModal";

const { Navigator } = createMaterialTopTabNavigator();

export const MaterialTopTabs = withLayoutContext(Navigator);

export default function TabLayout() {
  const [showSignOut, setShowSignOut] = useState(false);

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-background">
      <ConfirmModal
        visible={showSignOut}
        title="Sign Out"
        message="You'll need to sign in again to reach your library."
        confirmLabel="Sign Out"
        tone="primary"
        onConfirm={async () => {
          await supabase.auth.signOut();
        }}
        onCancel={() => setShowSignOut(false)}
      />

      {/* Persistent App Header */}
      <View className="flex-row items-center justify-between px-6 pt-2 pb-1.5 bg-background">
        <Text className="text-white text-xl font-bold tracking-tight">Chaptr</Text>
        <TouchableOpacity
          onPress={() => setShowSignOut(true)}
          accessibilityRole="button"
          accessibilityLabel="Sign out"
          className="p-1"
        >
          <LogOut size={20} color="#888888" />
        </TouchableOpacity>
      </View>

      <MaterialTopTabs
        tabBarPosition="bottom"
        screenOptions={{
          swipeEnabled: true,
          tabBarActiveTintColor: "#E94560",
          tabBarInactiveTintColor: "#888888",
          tabBarStyle: {
            backgroundColor: "#1A1A1A",
            borderTopColor: "#2A2A2A",
            borderTopWidth: 1,
            height: 60,
          },
          tabBarIndicatorStyle: {
            backgroundColor: "#E94560",
            top: 0,
            height: 2,
          },
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: "600",
            textTransform: "capitalize",
            marginTop: -2,
          },
          tabBarShowIcon: true,
          tabBarItemStyle: {
            paddingTop: 6,
            paddingBottom: 6,
          },
        }}
      >
        <MaterialTopTabs.Screen
          name="index"
          options={{
            title: "Library",
            tabBarIcon: ({ color }: { color: string }) => <BookOpen size={20} color={color} />,
          }}
        />
        <MaterialTopTabs.Screen
          name="search"
          options={{
            title: "Search",
            tabBarIcon: ({ color }: { color: string }) => <Search size={20} color={color} />,
          }}
        />
        <MaterialTopTabs.Screen
          name="stats"
          options={{
            title: "Stats",
            tabBarIcon: ({ color }: { color: string }) => <BarChart2 size={20} color={color} />,
          }}
        />
      </MaterialTopTabs>
    </SafeAreaView>
  );
}
