// components/SideMenu.tsx
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  Pressable,
  Image,
} from "react-native";
import { useRouter } from "expo-router";
import AppColors from "@/constants/Colors";
import { useMenu } from "@/context/MenuContext";
import { useAuth } from "@/context/AuthContext";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";

const { width } = Dimensions.get("window");
const MENU_WIDTH = Math.min(320, Math.round(width * 0.8));

// ✅ Correct path to your image
const HEADER_IMAGE = require("@/assets/images/fixed_slidemenu.png");

export default function SideMenu() {
  const { open, closeMenu } = useMenu();
  const router = useRouter();
  const { logout } = useAuth();

  const anim = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.timing(anim, {
      toValue: open ? 1 : 0,
      duration: 220,
      useNativeDriver: true,
    }).start();
  }, [open, anim]);

  const translateX = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [-MENU_WIDTH, 0],
  });
  const backdropOpacity = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0.45],
  });

  const navTo = async (path: string) => {
    closeMenu();
    await new Promise((res) => setTimeout(res, 220));
    router.push(path as any);
  };

  const doLogout = async () => {
    closeMenu();
    await new Promise((res) => setTimeout(res, 220));
    logout();
    router.replace("/login" as any);
  };

  return (
    <>
      {/* Backdrop */}
      <Animated.View
        pointerEvents={open ? "auto" : "none"}
        style={[styles.backdrop, { opacity: backdropOpacity }]}
      >
        <Pressable style={{ flex: 1 }} onPress={closeMenu} />
      </Animated.View>

      {/* Drawer */}
      <Animated.View
        style={[
          styles.menu,
          {
            transform: [{ translateX }],
            width: MENU_WIDTH,
            zIndex: 9999,
          },
        ]}
      >
        <SafeAreaView edges={["top", "left", "bottom"]} style={{ flex: 1 }}>
          
          {/* 👇 Top Photo Banner */}
          <View style={styles.photoWrap}>
            <Image source={HEADER_IMAGE} style={styles.photo} resizeMode="cover" />
          </View>

          {/* Header row */}
          <View style={styles.headerRow}>
            <Text style={styles.title}>Menu</Text>
            <TouchableOpacity onPress={closeMenu} style={styles.iconBtn}>
              <Feather name="x" size={20} color={AppColors.text.primary} />
            </TouchableOpacity>
          </View>

          {/* Menu items */}
          <View style={styles.section}>
            <MenuItem label="All Product" onPress={() => navTo("/(tabs)/shop")} />
            <MenuItem label="Sambalpuri Clothes" onPress={() => navTo("/(tabs)/sambalpuri")} />
            <MenuItem label="All Category" onPress={() => navTo("/(tabs)/allcategory")} />
            <MenuItem label="Testimonial" onPress={() => navTo("/(tabs)/testimonial")} />
            <MenuItem label="About Us" onPress={() => navTo("/(tabs)/about")} />
          </View>

          {/* Footer logout */}
          <View style={styles.footer}>
            <TouchableOpacity style={styles.logoutBtn} onPress={doLogout}>
              <Text style={styles.logoutText}>Log out</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Animated.View>
    </>
  );
}

function MenuItem({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.item} onPress={onPress} activeOpacity={0.7}>
      <Text style={styles.itemText}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#000",
  },
  menu: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: AppColors.background.primary,
    shadowColor: "#000",
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 8,
  },
  photoWrap: {
    height: 140,
    width: "100%",
    backgroundColor: AppColors.gray[200],
    alignItems: "center",
    justifyContent: "center",
  },
  photo: {
    width: "100%",
    height: "100%",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: AppColors.gray[100],
  },
  title: { fontSize: 18, fontWeight: "800", color: AppColors.text.primary },
  iconBtn: { padding: 6 },
  section: { paddingHorizontal: 8, paddingTop: 12 },
  item: {
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  itemText: { fontSize: 16, color: AppColors.text.primary, fontWeight: "600" },
  footer: { marginTop: "auto", padding: 16, borderTopWidth: 1, borderColor: AppColors.gray[100] },
  logoutBtn: {
    backgroundColor: AppColors.accent[500],
    height: 44,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  logoutText: { color: AppColors.text.inverse, fontWeight: "700" },
});
