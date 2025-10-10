// app/tabs/profile.tsx
import AppColors from "@/constants/Colors";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useFavs } from "@/context/FavoritesContext";
import { AntDesign, Feather, Ionicons, MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import {
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const PLACEHOLDER = require("../../assets/images/fixed_logo1.png"); 

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const cart = useCart();
  const favs = useFavs();

  // example order count — replace with real data if you have orders state
  const ordersCount = 2;

  const go = (path: string) => {
    router.push(path as any);
  };

  const confirmLogout = () => {
    // small inline confirm, you can replace with Alert as before
    // we'll just navigate and call logout for simplicity
    logout();
    router.replace("/login");
  };

 const avatarSource =
  (user as any)?.image && typeof (user as any).image === "string"
    ? { uri: (user as any).image }
    : PLACEHOLDER;

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.headerWrap}>
          <TouchableOpacity style={styles.avatarWrap} onPress={() => go("/profile")}>
            <Image source={avatarSource} style={styles.avatar} />
          </TouchableOpacity>

          <View style={styles.userWrap}>
            <Text numberOfLines={1} style={styles.userName}>
              {user?.name ?? "Guest User"}
            </Text>
            <Text numberOfLines={1} style={styles.userEmail}>
              {user?.email ?? "guest@shreyanas.com"}
            </Text>
          </View>
        </View>

        {/* Stat pills */}
        <View style={styles.statsRow}>
          <TouchableOpacity style={styles.statPill} onPress={() => go("/order")}>
            <Text style={styles.statNum}>{ordersCount}</Text>
            <Text style={styles.statLabel}>Orders</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.statPill} onPress={() => go("/(tabs)/favorites")}>
            <Text style={styles.statNum}>{favs.items.length}</Text>
            <Text style={styles.statLabel}>Wishlist</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.statPill} onPress={() => go("/(tabs)/cart")}>
            <Text style={styles.statNum}>{cart.count}</Text>
            <Text style={styles.statLabel}>Cart</Text>
          </TouchableOpacity>
        </View>

        {/* Card: Profile details */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Account</Text>

          <Row
            icon={<AntDesign name="idcard" size={18} color={AppColors.primary[700]} />}
            label="Edit Profile"
            onPress={() => go("/editprofile")}
          />

          <Row
            icon={<Feather name="lock" size={18} color={AppColors.primary[700]} />}
            label="Change Password"
            onPress={() => go("/changepassword")}
          />

          <Row
            icon={<Ionicons name="location-outline" size={18} color={AppColors.primary[700]} />}
            label="Addresses"
            sub="Manage delivery addresses"
            onPress={() => go("/addresses")}
          />

          <Row
            icon={<MaterialIcons name="payments" size={18} color={AppColors.primary[700]} />}
            label="Payment methods"
            sub="Cards, UPI & more"
            onPress={() => go("/payments")}
          />
        </View>

        {/* Help & About */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Support</Text>

          <Row
            icon={<Feather name="help-circle" size={18} color={AppColors.primary[700]} />}
            label="Help & FAQs"
            onPress={() => go("/help")}
          />
          <Row
            icon={<MaterialIcons name="contact-phone" size={18} color={AppColors.primary[700]} />}
            label="Contact"
            onPress={() => go("/contact")}
          />
          <Row
            icon={<Feather name="info" size={18} color={AppColors.primary[700]} />}
            label="About Us"
            onPress={() => go("/about")}
          />
        </View>

        {/* Danger / logout */}
        <View style={{ marginTop: 18 }}>
          <TouchableOpacity style={styles.logoutButton} onPress={confirmLogout} activeOpacity={0.85}>
            <Text style={styles.logoutText}>Log out</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({
  icon,
  label,
  sub,
  onPress,
}: {
  icon: React.ReactNode;
  label: string;
  sub?: string;
  onPress?: () => void;
}) {
  return (
    <TouchableOpacity style={rowStyles.row} onPress={onPress} activeOpacity={0.7}>
      <View style={rowStyles.iconWrap}>{icon}</View>
      <View style={{ flex: 1 }}>
        <Text style={rowStyles.label}>{label}</Text>
        {sub ? <Text style={rowStyles.sub}>{sub}</Text> : null}
      </View>
      <Feather name="chevron-right" size={18} color={AppColors.gray[500]} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background.secondary },
  scroll: { padding: 16 },
  headerWrap: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  avatarWrap: {
    width: 84,
    height: 84,
    borderRadius: 14,
    overflow: "hidden",
    marginRight: 12,
    position: "relative",
    backgroundColor: AppColors.gray[100],
  },
  avatar: { width: "100%", height: "100%" },
  avatarEdit: {
    position: "absolute",
    right: 8,
    bottom: 8,
    backgroundColor: AppColors.primary[600],
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: AppColors.background.primary,
  },
  userWrap: { flex: 1 },
  userName: { fontSize: 18, fontWeight: "800", color: AppColors.text.primary },
  userEmail: { marginTop: 4, color: AppColors.text.secondary },

  settingsBtn: {
    padding: 8,
    marginLeft: 8,
  },

  statsRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 16 },
  statPill: {
    flex: 1,
    backgroundColor: AppColors.background.primary,
    borderRadius: 12,
    alignItems: "center",
    paddingVertical: 12,
    marginHorizontal: 6,
    borderWidth: 1,
    borderColor: AppColors.gray[100],
  },
  statNum: { fontWeight: "800", fontSize: 18, color: AppColors.primary[700] },
  statLabel: { marginTop: 6, color: AppColors.text.secondary, fontSize: 12 },

  card: {
    backgroundColor: AppColors.background.primary,
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderWidth: 1,
    borderColor: AppColors.gray[100],
    marginBottom: 12,
  },
  cardTitle: { fontSize: 14, fontWeight: "800", color: AppColors.text.primary, padding: 12 },

  logoutButton: {
    height: 52,
    borderRadius: 12,
    backgroundColor: AppColors.error,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 0,
    ...Platform.select({
      android: { elevation: 2 },
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.08,
        shadowRadius: 2,
      },
    }),
  },
  logoutText: { color: AppColors.text.inverse, fontWeight: "800", fontSize: 16 },
});

const rowStyles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderTopWidth: 1,
    borderTopColor: AppColors.gray[50],
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 10,
    backgroundColor: AppColors.background.secondary,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  label: { fontSize: 15, fontWeight: "700", color: AppColors.text.primary },
  sub: { fontSize: 12, color: AppColors.text.secondary, marginTop: 2 },
});
