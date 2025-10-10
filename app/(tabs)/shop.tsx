import React, { useState, useMemo, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  TextInput,
  ScrollView,
  StatusBar,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Stack, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import AppColors from "@/constants/Colors";
import { useCart } from "@/context/CartContext";
import { useFavs } from "@/context/FavoritesContext";
import FilterComponent, { FilterModel } from "@/components/Filter";

const { width } = Dimensions.get("window");
const CARD_WIDTH = Math.round((width - 40) / 2);
const CARD_HEIGHT = 260; // fixed height for uniform rows

// ------------------ SAMPLE PRODUCTS ------------------
const PRODUCTS = [
  { id: "s1", title: "Red Silk Saree", price: 2499, discount: 20, image: require("../../assets/images/fixed_saree3.png"), category: "Silk Saree", inStock: true, rating: 4.6, reviews: 124 },
  { id: "s2", title: "Green Cotton Saree", price: 1899, discount: 0, image: require("../../assets/images/fixed_saree4.png"), category: "Kanchi Cotton", inStock: true, rating: 4.2, reviews: 64 },
  { id: "s3", title: "Blue Banarasi Saree", price: 3299, discount: 10, image: require("../../assets/images/fixed_saree5.png"), category: "Banarasi Saree", inStock: true, rating: 4.8, reviews: 220 },
  { id: "s4", title: "Yellow Chiffon Saree", price: 1599, discount: 0, image: require("../../assets/images/fixed_saree6.png"), category: "Sambalpuri Saree", inStock: true, rating: 4.1, reviews: 37 },
  { id: "s5", title: "Pink Silk Saree", price: 2899, discount: 15, image: require("../../assets/images/fixed_saree3.png"), category: "Silk Saree", inStock: true, rating: 4.5, reviews: 88 },
  { id: "s6", title: "Kanchi Cotton Saree", price: 1799, discount: 0, image: require("../../assets/images/fixed_saree4.png"), category: "Kanchi Cotton", inStock: true, rating: 4.3, reviews: 52 },
];

// ------------------ HELPER ------------------
const renderStars = (r?: number) => {
  if (!r) return null;
  const rounded = Math.round(r * 2) / 2;
  const full = Math.floor(rounded);
  const half = rounded - full >= 0.5;
  const max = 5;
  let out = "";
  for (let i = 0; i < full; i++) out += "★";
  if (half) out += "☆";
  for (let i = out.length; i < max; i++) out += "☆";
  return out;
};

// ------------------ COMPONENT ------------------
export default function AllProductsPage() {
  const router = useRouter();
  const cart = useCart();
  const favs = useFavs();

  const [searchText, setSearchText] = useState<string>("");
  const [selectedFilter, setSelectedFilter] = useState<string>("All");
  // sortMode: 'default' = original ordering, 'lowToHigh', 'highToLow'
  const [sortMode, setSortMode] = useState<'default' | 'lowToHigh' | 'highToLow'>('default');
  const [filterVisible, setFilterVisible] = useState(false);
  const [appliedFilters, setAppliedFilters] = useState<FilterModel | null>(null);

  const categories: string[] = useMemo(() => ["All", ...Array.from(new Set(PRODUCTS.map((p) => p.category)))], []);

  const filteredProducts = useMemo(() => {
    let data = [...PRODUCTS];

    // category & search
    if (selectedFilter !== "All") data = data.filter((p) => p.category === selectedFilter);
    if (searchText.trim() !== "") data = data.filter((p) => p.title.toLowerCase().includes(searchText.toLowerCase()));

    // apply price/color/etc from appliedFilters
    if (appliedFilters) {
      if (appliedFilters.minPrice != null) data = data.filter((p) => p.price >= appliedFilters.minPrice!);
      if (appliedFilters.maxPrice != null) data = data.filter((p) => p.price <= appliedFilters.maxPrice!);
      // if appliedFilters.sort is set, it has priority
      if (appliedFilters.sort === "lowToHigh") data.sort((a, b) => a.price - b.price);
      else if (appliedFilters.sort === "highToLow") data.sort((a, b) => b.price - a.price);
      else {
        // no sort in appliedFilters -> fall back to sortMode
        if (sortMode === "lowToHigh") data.sort((a, b) => a.price - b.price);
        else if (sortMode === "highToLow") data.sort((a, b) => b.price - a.price);
      }
    } else {
      // no applied filters -> use sortMode
      if (sortMode === "lowToHigh") data.sort((a, b) => a.price - b.price);
      else if (sortMode === "highToLow") data.sort((a, b) => b.price - a.price);
      // default = keep original ordering
    }

    return data;
  }, [searchText, selectedFilter, sortMode, appliedFilters]);

  const handleToggleFav = useCallback(
    (p: typeof PRODUCTS[number]) => {
      if (favs.isFav(p.id)) favs.removeFav(p.id);
      else favs.addFav({ id: p.id, title: p.title, price: p.price, image: p.image });
    },
    [favs]
  );

  const handleAddToCart = useCallback(
    (p: typeof PRODUCTS[number]) => {
      if (!p.inStock) return;
      cart.addToCart({ id: p.id, title: p.title, price: p.price, image: p.image, qty: 1 });
    },
    [cart]
  );

  const onPressProduct = useCallback(
    (id: string) => {
      router.push(`/id?id=${id}`);
    },
    [router]
  );

  // cycle sortMode: default -> lowToHigh -> highToLow -> default
  const handleToggleSort = useCallback(() => {
    setSortMode((prev) => {
      const next = prev === 'default' ? 'lowToHigh' : prev === 'lowToHigh' ? 'highToLow' : 'default';
      // if user changes sort, update appliedFilters.sort so the UI reflects sorting even when other filters exist
      setAppliedFilters((af) => (af ? { ...af, sort: next === 'default' ? null : next } : af));
      return next;
    });
  }, []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: AppColors.background.primary }}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <Stack.Screen options={{ title: "Shop" }} />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Shop</Text>
      </View>

      {/* SEARCH */}
      <View style={styles.searchWrap}>
        <TextInput placeholder="Search products..." value={searchText} onChangeText={setSearchText} style={styles.searchInput} />
        <Ionicons name="search" size={20} color={AppColors.gray[500]} style={{ marginLeft: -30 }} />
      </View>

      {/* Sort & Filter Row */}
      <View style={styles.sortFilterRow}>
        <TouchableOpacity style={styles.sortButton} onPress={handleToggleSort}>
          <Ionicons
            name={sortMode === 'default' ? 'swap-vertical' : sortMode === 'lowToHigh' ? 'arrow-up' : 'arrow-down'}
            size={20}
            color={AppColors.text.primary}
          />
          <Text style={{ marginLeft: 6 }}>{sortMode === 'default' ? 'Default' : sortMode === 'lowToHigh' ? 'Low → High' : 'High → Low'}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.filterBtn} onPress={() => setFilterVisible(true)}>
          <Ionicons name="options" size={20} color="#fff" />
          <Text style={{ marginLeft: 6, color: "#fff" }}>Filter</Text>
        </TouchableOpacity>
      </View>

      {/* Category */}
      <View style={styles.filterWrap}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingLeft: 12 }}>
          {categories.map((cat: string) => (
            <TouchableOpacity
              key={cat}
              style={[styles.filterButton, selectedFilter === cat && { backgroundColor: AppColors.primary[600] }]}
              onPress={() => setSelectedFilter(cat)}
            >
              <Text style={[styles.filterText, selectedFilter === cat && { color: "#fff" }]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* PRODUCTS GRID */}
      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={{ justifyContent: "space-between", marginBottom: 12, paddingHorizontal: 12 }}
        contentContainerStyle={{ paddingBottom: 24, paddingTop: 12 }}
        renderItem={({ item }) => {
          const priceAfterDiscount = item.discount ? Math.round(item.price - (item.price * item.discount) / 100) : item.price;
          const inFav = favs.isFav(item.id);

          return (
            <TouchableOpacity
              style={[styles.card, { height: CARD_HEIGHT }]}
              activeOpacity={0.85}
              onPress={() => onPressProduct(item.id)}
            >
              <Image source={item.image} style={styles.cardImage} resizeMode="cover" />

              {/* Discount Badge */}
              {item.discount ? (
                <View style={styles.discountBadgeContainer}>
                  <Text style={styles.discountBadge}>{item.discount}% OFF</Text>
                </View>
              ) : null}

              {/* Rating */}
              {item.rating && (
                <View style={styles.ratingPill}>
                  <Text style={styles.starsText}>{renderStars(item.rating)}</Text>
                  <Text style={styles.ratingText}>{item.rating.toFixed(1)}</Text>
                </View>
              )}

              {/* Like Button */}
              <TouchableOpacity
                style={styles.likeBtn}
                onPress={() => handleToggleFav(item)}
              >
                <Text style={{ color: inFav ? "red" : "white", fontSize: 18 }}>{inFav ? "♥" : "♡"}</Text>
              </TouchableOpacity>

              {/* Title */}
              <Text style={styles.title} numberOfLines={1}>{item.title}</Text>

              {/* Price + Stock */}
              <View style={styles.priceRow}>
                <Text style={styles.priceAfter}>₹{priceAfterDiscount}</Text>
                {item.discount ? <Text style={styles.priceBefore}>₹{item.price}</Text> : null}
              </View>
              <Text style={[styles.stockText, { color: item.inStock ? "green" : "red" }]}>
                {item.inStock ? "In Stock" : "Out of Stock"}
              </Text>

              {/* Add to Cart */}
              <TouchableOpacity
                style={[styles.addToCartBtn, !item.inStock && { backgroundColor: AppColors.gray[300] }]}
                onPress={() => handleAddToCart(item)}
                disabled={!item.inStock}
              >
                <Text style={styles.addToCartText}>Add to Cart</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          );
        }}
      />

      {/* Filter Modal */}
      <FilterComponent
        visible={filterVisible}
        onClose={() => setFilterVisible(false)}
        onApply={(filters) => setAppliedFilters(filters)}
        initial={appliedFilters || undefined}
      />
    </SafeAreaView>
  );
}

// ------------------ STYLES ------------------
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background.secondary },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderBottomWidth: 1,
    borderColor: AppColors.gray[200],
  },
  headerTitle: { fontSize: 18, fontWeight: "700", color: AppColors.text.primary },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 12,
    marginTop: 12,
    backgroundColor: AppColors.gray[100],
    borderRadius: 10,
    paddingHorizontal: 10,
  },
  searchInput: { flex: 1, height: 40 },
  filterWrap: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
    paddingBottom: 8,
  },
  filterButton: {
    backgroundColor: AppColors.gray[200],
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginRight: 8,
  },
  filterText: { fontSize: 12, fontWeight: "600", color: AppColors.text.primary },
  sortFilterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  sortButton: { flexDirection: "row", alignItems: "center" },
  filterBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: AppColors.primary[600],
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 12,
  },
  card: {
    width: CARD_WIDTH,
    backgroundColor: '#f0f0f0',
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 12,
    padding: 8,
    justifyContent: "space-between",
  },
  cardImage: { width: "100%", height: 120, borderRadius: 12 },
  likeBtn: { position: "absolute", top: 8, right: 8 },
  discountBadgeContainer: { position: "absolute", top: 8, left: 8, backgroundColor: "red", borderRadius: 6, paddingHorizontal: 4, paddingVertical: 2 },
  discountBadge: { color: "#fff", fontSize: 10, fontWeight: "700" },
  ratingPill: { position: "absolute", top: 8, right: 32, flexDirection: "row", alignItems: "center", backgroundColor: "rgba(0,0,0,0.55)", borderRadius: 12, paddingHorizontal: 6, paddingVertical: 2 },
  starsText: { color: "#FFD700", fontSize: 12, marginRight: 4, fontWeight: "700" },
  ratingText: { fontSize: 12, fontWeight: "700", color: "#fff" },
  title: { fontSize: 13, fontWeight: "600", color: AppColors.text.primary, marginTop: 6 },
  priceRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 4 },
  priceAfter: { fontSize: 14, fontWeight: "700", color: AppColors.primary[600] },
  priceBefore: { fontSize: 12, color: AppColors.text.secondary, textDecorationLine: "line-through" },
  stockText: { fontSize: 12, marginTop: 2 },
  addToCartBtn: {
    marginTop: 6,
    backgroundColor: AppColors.accent[500],
    height: 32,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  addToCartText: { color: AppColors.text.inverse, fontWeight: "700", fontSize: 12 },
});