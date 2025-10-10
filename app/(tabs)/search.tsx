// app/(tabs)/search.tsx
import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AppColors from "@/constants/Colors";
import ProductCard, { ProductCardModel } from "@/components/ui/ProductCard";
import { useRouter, Stack } from "expo-router";
import { AntDesign } from "@expo/vector-icons";

const { width } = Dimensions.get("window");
const CARD_WIDTH = Math.round((width - 48) / 2);

const PRODUCTS: ProductCardModel[] = [
  { id: "s1", title: "Red Silk Saree", price: 2499, discount: 20, image: require("../../assets/images/fixed_saree3.png"), rating: 4.6, inStock: true, category: "Silk Saree" },
  { id: "s2", title: "Green Cotton Saree", price: 1899, image: require("../../assets/images/fixed_saree4.png"), rating: 4.2, inStock: true, category: "Kanchi Cotton" },
  { id: "s3", title: "Blue Banarasi Saree", price: 3299, discount: 10, image: require("../../assets/images/fixed_saree5.png"), rating: 4.8, inStock: true, category: "Banarasi Saree" },
  { id: "s4", title: "Yellow Chiffon Saree", price: 1599, image: require("../../assets/images/fixed_saree6.png"), rating: 4.1, inStock: true, category: "Sambalpuri Saree" },
  // add more sample products as needed
];

export default function SearchScreen() {
  const router = useRouter();
  const [q, setQ] = useState("");

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return PRODUCTS;
    return PRODUCTS.filter(
      (p) =>
        p.title.toLowerCase().includes(term) ||
        String(p.price).toLowerCase().includes(term)
    );
  }, [q]);

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Custom header with back arrow */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
          activeOpacity={0.8}
        >
          <AntDesign name="arrowleft" size={22} color={AppColors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Search</Text>
      </View>

      <View style={styles.container}>
        <View style={styles.searchRow}>
          <TextInput
            placeholder="Search sarees, price, category..."
            placeholderTextColor={AppColors.text.tertiary}
            value={q}
            onChangeText={setQ}
            style={styles.input}
            autoFocus
          />
          {q.length > 0 && (
            <TouchableOpacity onPress={() => setQ("")} style={styles.clear}>
              <Text style={styles.clearText}>Clear</Text>
            </TouchableOpacity>
          )}
        </View>

        <FlatList
          data={results}
          keyExtractor={(i) => String(i.id)}
          renderItem={({ item }) => (
            <ProductCard
              product={item}
              onPress={(id) => router.push(`/id?id=${id}`)}
            />
          )}
          numColumns={2}
          columnWrapperStyle={{ justifyContent: "space-between", marginBottom: 12 }}
          contentContainerStyle={{ paddingHorizontal: 12, paddingTop: 12, paddingBottom: 48 }}
          ListEmptyComponent={() => (
            <View style={styles.empty}>
              <Text style={styles.emptyText}>No results for “{q}”</Text>
            </View>
          )}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background.primary },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderBottomWidth: 1,
    borderColor: AppColors.gray[200],
  },
  backButton: { marginRight: 8 },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: AppColors.text.primary,
  },
  container: { flex: 1 },
  searchRow: {
    flexDirection: "row",
    padding: 12,
    alignItems: "center",
  },
  input: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: AppColors.gray[200],
    paddingHorizontal: 12,
    backgroundColor: AppColors.background.secondary,
    color: AppColors.text.primary,
  },
  clear: { marginLeft: 8 },
  clearText: { color: AppColors.primary[600], fontWeight: "700" },
  empty: { padding: 24, alignItems: "center" },
  emptyText: { color: AppColors.text.secondary },
});
