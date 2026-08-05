import React from "react";
import { Tabs } from "expo-router";
import { BookOpen, Search, BarChart2 } from "lucide-react-native";

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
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
  );
}
