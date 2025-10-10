// components/HomeHeader.tsx
import AppColors from "@/constants/Colors";
import { useCart } from "@/context/CartContext";
import { useFavs } from "@/context/FavoritesContext";
import { useMenu } from "@/context/MenuContext"; // <- menu hook
import { AntDesign, Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Logo from "./Logo";

const HomeHeader: React.FC<{ lift?: number }> = ({ lift = 8 }) => {
  const router = useRouter();

  // contexts
  const { count: cartCount } = useCart();
  const { items: favItems } = useFavs();
  const favCount = favItems.length ?? 0;

  // menu
  const { openMenu } = useMenu();

  return (
    <SafeAreaView edges={["left", "right"]} style={styles.container}>
      <View style={[styles.header]}>
        {/* left: hamburger */}
        <View style={styles.left}>
          <TouchableOpacity style={styles.iconButtonLeft} onPress={openMenu} activeOpacity={0.8}>
            <Feather name="menu" size={20} color={AppColors.primary[700]} />
          </TouchableOpacity>
        </View>

        {/* center: logo */}
        <View style={styles.center}>
          <Logo />
        </View>

        {/* right: icons */}
        <View style={styles.right}>
          <TouchableOpacity
            style={styles.searchButton}
            onPress={() => router.push("/(tabs)/search")}
            activeOpacity={0.8}
          >
            <AntDesign name="search1" size={20} color={AppColors.primary[700]} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.searchButton}
            onPress={() => router.push("/(tabs)/favorites")}
            activeOpacity={0.8}
          >
            <MaterialCommunityIcons name="heart-outline" size={20} color={AppColors.primary[700]} />
            {favCount > 0 && (
              <View style={styles.itemsView}>
                <Text style={styles.itemsText}>{favCount}</Text>
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.searchButton}
            onPress={() => router.push("/(tabs)/cart")}
            activeOpacity={0.8}
          >
            <MaterialCommunityIcons name="cart" size={20} color={AppColors.primary[700]} />
            {cartCount > 0 && (
              <View style={styles.itemsView}>
                <Text style={styles.itemsText}>{cartCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default HomeHeader;

const styles = StyleSheet.create({
  container: {
    backgroundColor: AppColors.background.primary,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    // keep subtle bottom border like before
    borderBottomWidth: 1,
    borderBottomColor: AppColors.gray[300],
    paddingBottom: 5,
    paddingHorizontal: 10,
  },

  left: {
    width: 40,
    alignItems: "flex-start",
    justifyContent: "center",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  right: {
    width: 140, 
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
  },

  iconButtonLeft: {
    borderRadius: 8,
    width: 40,
    height: 45,
    alignItems: "center",
    justifyContent: "center",
  },

  searchButton: {
    borderRadius: 6,
    width: 40,
    height: 45,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
    position: "relative",
  },

  itemsView: {
    position: "absolute",
    top: -6,
    right: -6,
    borderRadius: 50,
    minWidth: 16,
    height: 18,
    paddingHorizontal: 4,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: AppColors.primary[500],
    backgroundColor: AppColors.background.primary,
  },
  itemsText: {
    fontSize: 10,
    color: AppColors.accent[500],
    fontWeight: "700",
  },
});
