// app/(tabs)/cart.tsx
import AppColors from "@/constants/Colors";
import { useCart } from "@/context/CartContext";
import { AntDesign } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import {
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

export default function CartScreen() {
  const cart = useCart();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <SafeAreaView style={styles.safe}>
      <View style={{ flex: 1, position: "relative" }}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
            activeOpacity={0.8}
          >
            <AntDesign name="arrowleft" size={22} color={AppColors.text.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Cart</Text>
        </View>

        {/* Cart Items List */}
        <FlatList
          data={cart.items}
          keyExtractor={(i) => String(i.id)}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: cart.items.length > 0 ? 100 + insets.bottom : 40 },
          ]}
          renderItem={({ item }) => (
            <View style={styles.card}>
              {item.image && <Image source={item.image} style={styles.thumb} />}
              <View style={styles.cardBody}>
                <Text style={styles.itemTitle}>
                  {String(item.title ?? "")}
                </Text>
                <Text style={styles.itemPrice}>
                  ₹{String(item.price ?? 0)} · Qty: {String(item.qty ?? 1)}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => cart.removeFromCart(item.id)}
                style={styles.removeBtn}
              >
                <Text style={{ color: AppColors.error }}>Remove</Text>
              </TouchableOpacity>
            </View>
          )}
          ListEmptyComponent={() => (
            <View style={{ padding: 24 }}>
              <Text style={{ color: AppColors.text.secondary }}>
                Your cart is empty
              </Text>
            </View>
          )}
          style={{ flex: 1 }}
        />

        {/* Sticky Checkout Button */}
        {cart.items.length > 0 && (
          <View
            style={[
              styles.checkoutFloating,
              { paddingBottom: insets.bottom + 10 },
            ]}
          >
            <TouchableOpacity
              style={styles.checkout}
              onPress={() => router.push('/checkout')}
              activeOpacity={0.9}
            >
              <Text style={styles.checkoutText}>Checkout</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: AppColors.background.primary,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderBottomWidth: 1,
    borderColor: AppColors.gray[200],
  },
  backButton: {
    marginRight: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: AppColors.text.primary,
  },

  // Cart Item Card
  listContent: {
    paddingHorizontal: 12,
    paddingTop: 12,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  thumb: { width: 72, height: 72, borderRadius: 8 },
  cardBody: { flex: 1, paddingLeft: 12 },
  itemTitle: { fontWeight: "600", color: AppColors.text.primary },
  itemPrice: { color: AppColors.text.secondary, marginTop: 6 },
  removeBtn: { padding: 8 },

  // Sticky Checkout
  checkoutFloating: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 20,
    zIndex: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  checkout: {
    backgroundColor: AppColors.primary[600],
    height: 52,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 6,
  },
  checkoutText: {
    color: AppColors.text.inverse,
    fontWeight: "700",
    fontSize: 16,
  },
});
