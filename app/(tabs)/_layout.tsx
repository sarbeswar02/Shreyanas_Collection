// app/tabs/_layout.tsx
import { Tabs } from "expo-router";
import React, { useEffect } from "react";
import { Platform } from "react-native";

import { HapticTab } from "@/components/HapticTab";
import { IconSymbol } from "@/components/ui/IconSymbol";
import TabBarBackground from "@/components/ui/TabBarBackground";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Feather, Foundation } from "@expo/vector-icons";

import { useRouter } from "expo-router";
import { useAuth } from "../../context/AuthContext"; // adjust path if your context is elsewhere

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  // redirect unauthenticated users to /login
  useEffect(() => {
    if (!isAuthenticated) {
      // replace so user can't go back to protected tabs
      router.replace("/login");
    }
  }, [isAuthenticated, router]);

  // while redirecting / not authenticated, don't render the Tabs
  if (!isAuthenticated) return null;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false, // compact icon-only layout
        tabBarActiveTintColor: Colors[colorScheme ?? "light"].tint,
        tabBarInactiveTintColor: Colors[colorScheme ?? "light"].text,
        // Use your HapticTab if it forwards props properly
        tabBarButton: (props) => <HapticTab {...props} />,
        tabBarBackground: TabBarBackground,
        tabBarStyle: {
          position: "absolute",
          left: 12,
          right: 12,
          height: Platform.select({ ios: 62, default: 70 }),
          borderRadius: 16,
          paddingTop: 6,
          paddingBottom: Platform.OS === "ios" ? 12 : 8,
          // subtle shadow
          shadowColor: "#000",
          shadowOpacity: 0.06,
          shadowRadius: 8,
          elevation: 6,
          backgroundColor: "white", // background provided by TabBarBackground
        },
        tabBarIconStyle: { marginTop: 2 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="house.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="shop"
        options={{
          title: "Shop",
          tabBarIcon: ({ color }) => <Foundation size={28} name="shopping-cart" color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color }) => <Feather size={28} name="user" color={color} />,
        }}
      />
      <Tabs.Screen name="search" options={{ href: null }} />
      <Tabs.Screen name="favorites" options={{ href: null }} />
      <Tabs.Screen name="cart" options={{ href: null }} />
      <Tabs.Screen name="about" options={{ href: null }} />
      <Tabs.Screen name="addresses" options={{ href: null }} />
      <Tabs.Screen name="payments" options={{ href: null }} />
      <Tabs.Screen name="editprofile" options={{ href: null }} />
      <Tabs.Screen name="changepassword" options={{ href: null }} />
      <Tabs.Screen name="help" options={{ href: null }} />
      <Tabs.Screen name="order" options={{ href: null }} />
      <Tabs.Screen name="testimonial" options={{ href: null }} />
      <Tabs.Screen name="contact" options={{ href: null }} />
      <Tabs.Screen name="allcategory" options={{ href: null }} />
      <Tabs.Screen name="sambalpuri" options={{ href: null }} />
      <Tabs.Screen name="checkout" options={{ href: null }} />
    </Tabs>
  );
}
