import React, { useState } from "react";
import { TouchableOpacity } from "react-native";
import { Tabs } from "expo-router";
import { BookOpen, Search, BarChart2, LogOut } from "lucide-react-native";
import { supabase } from "../../lib/supabase";
import { ConfirmModal } from "../../components/ui/ConfirmModal";

export default function TabLayout() {
  const [showSignOut, setShowSignOut] = useState(false);

  return (
    <>
      <ConfirmModal
        visible={showSignOut}
        title="Sign Out"
        message="You'll need to sign in again to reach your library."
        confirmLabel="Sign Out"
        tone="danger"
        // The auth listener in useAuth clears the session and the root layout
        // redirects, which unmounts this modal along with the tabs.
        onConfirm={async () => {
          await supabase.auth.signOut();
        }}
        onCancel={() => setShowSignOut(false)}
      />

      <Tabs
        screenOptions={{
          headerRight: () => (
            <TouchableOpacity
              onPress={() => setShowSignOut(true)}
              accessibilityRole="button"
              accessibilityLabel="Sign out"
              className="mr-6"
            >
              <LogOut size={20} color="#888888" />
            </TouchableOpacity>
          ),
          tabBarActiveTintColor: "#E94560",
          tabBarInactiveTintColor: "#888888",
          tabBarStyle: {
            backgroundColor: "#1A1A1A",
            borderTopColor: "#2A2A2A",
            paddingBottom: 8,
            height: 60,
          },
          headerStyle: {
            backgroundColor: "#0F0F0F",
          },
          headerTitleStyle: {
            color: "#FFFFFF",
            fontWeight: "bold",
          },
          headerShadowVisible: false,
          sceneStyle: {
            backgroundColor: "#0F0F0F",
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Library",
            tabBarIcon: ({ color }) => <BookOpen size={24} color={color} />,
          }}
        />
        <Tabs.Screen
          name="search"
          options={{
            title: "Search",
            tabBarIcon: ({ color }) => <Search size={24} color={color} />,
          }}
        />
        <Tabs.Screen
          name="stats"
          options={{
            title: "Stats",
            tabBarIcon: ({ color }) => <BarChart2 size={24} color={color} />,
          }}
        />
      </Tabs>
    </>
  );
}
