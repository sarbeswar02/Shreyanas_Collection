// app/_layout.tsx
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import React, { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import * as ScreenCapture from "expo-screen-capture";

import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { FavProvider } from "@/context/FavoritesContext";
import { MenuProvider } from "@/context/MenuContext";
import { OrdersProvider } from "@/context/OrdersContext"; // <-- ADDED
import SideMenu from "@/components/SideMenu";

export default function RootLayout() {
  const [loaded] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
  });

  // Globally allow screen capture
  useEffect(() => {
    ScreenCapture.allowScreenCaptureAsync();
  }, []);

  if (!loaded) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <OrdersProvider> {/* <-- OrdersProvider wraps Cart (and thus CartScreen) */}
          <CartProvider>
            <FavProvider>
              <MenuProvider>
                <Stack>
                  <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                  <Stack.Screen name="+not-found" />
                </Stack>

                <SideMenu />
              </MenuProvider>
            </FavProvider>
          </CartProvider>
        </OrdersProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}