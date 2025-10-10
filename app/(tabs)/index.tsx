import HomeHeader from "@/components/HomeHeader";
import CategoryPill from "@/components/ui/CategoryPill";
import ProductCard, { ProductCardModel } from "@/components/ui/ProductCard";
import AppColors from "@/constants/Colors";
import useProducts from "@/hooks/useProducts";
import { useRouter } from "expo-router";
import React, { JSX, useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");
const CARD_WIDTH = Math.round((width - 40) / 2);

export default function HomeScreen(): JSX.Element {
  const router = useRouter();
  const { data, loading } = useProducts();

  // sample products (with category field)
  const PRODUCTS = [
    { id: "s1", title: "Red Silk Saree", price: 2499, discount: 20, image: require("../../assets/images/fixed_saree3.png"), category: "Silk Saree", inStock: true, rating: 4.6, reviews: 124 },
  { id: "s2", title: "Green Cotton Saree", price: 1899, discount: 0, image: require("../../assets/images/fixed_saree4.png"), category: "Kanchi Cotton", inStock: true, rating: 4.2, reviews: 64 },
  { id: "s3", title: "Blue Banarasi Saree", price: 3299, discount: 10, image: require("../../assets/images/fixed_saree5.png"), category: "Banarasi Saree", inStock: true, rating: 4.8, reviews: 220 },
  { id: "s4", title: "Yellow Chiffon Saree", price: 1599, discount: 0, image: require("../../assets/images/fixed_saree6.png"), category: "Sambalpuri Saree", inStock: true, rating: 4.1, reviews: 37 },
    // add more sample products and categories as needed
  ];

  const CATEGORIES = ["All", "Silk Saree", "Banarasi Saree", "Sambalpuri Saree", "Kanchi Cotton"];

  const HERO_BANNERS = [
    { id: "h1", title: "Durga Puja Sale", subtitle: "Up to 50% off selected items", bgColor: AppColors.primary[600] },
    { id: "h2", title: "Festive Sarees", subtitle: "New arrivals for this season", bgColor: AppColors.accent[300] },
    { id: "h3", title: "Exclusive Collection", subtitle: "Limited edition sarees", bgColor: AppColors.accent[500] },
  ];

  // selected category state
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const onPressProduct = useCallback((id: number | string) => {
    router.push(`/id?id=${id}`);
  }, [router]);

  const renderFeatured = ({ item }: { item: ProductCardModel }) => (
    <ProductCard product={item}  onPress={onPressProduct} />
  );

  const renderCategory = ({ item }: { item: string }) => (
    <CategoryPill
      label={item}
      onPress={() => setSelectedCategory(item)}
      // pass active prop to CategoryPill if it supports visual active state
      // @ts-ignore
      active={selectedCategory === item}
    />
  );

  // memoized filtered products to show in the grid
  const filteredProducts = useMemo(() => {
    if (!selectedCategory || selectedCategory === "All") return PRODUCTS;
    return PRODUCTS.filter((p) => p.category === selectedCategory);
  }, [PRODUCTS, selectedCategory]);

  return (
    <>
      {/* Status bar */}
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />

      <SafeAreaView style={{ flex: 1, backgroundColor: AppColors.background.primary }}>
        <HomeHeader lift={45} />

        {loading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="large" color={AppColors.primary[600]} />
            <Text style={styles.loadingText}>Loading products…</Text>
          </View>
        ) : (
          <FlatList
            data={[{ key: "header" }, ...PRODUCTS.map((p) => ({ key: `${p.id}`, product: p }))]}
            keyExtractor={(item) => (item as any).key}
            contentContainerStyle={{ padding: 12 }}
            renderItem={({ item }) => {
              if ((item as any).key === "header") {
                return (
                  <View style={styles.sectionWrapper}>
                    {/* Horizontal scrollable hero banners */}
                    <FlatList
                      data={HERO_BANNERS}
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={{  marginBottom: 12 }}
                      keyExtractor={(item) => item.id}
                      ItemSeparatorComponent={() => <View style={{ width: 12 }} />}
                      renderItem={({ item }) => (
                        <TouchableOpacity
                          style={{ width: width - 40, borderRadius: 12 }}
                          activeOpacity={0.9}
                          onPress={() => router.push("/(tabs)/shop")}
                        >
                          <View style={{
                            height: 140,
                            borderRadius: 12,
                            backgroundColor: item.bgColor,
                            padding: 16,
                            justifyContent: "center"
                          }}>
                            <Text style={{ fontSize: 20, fontWeight: "700", color: AppColors.text.inverse, marginBottom: 6 }}>
                              {item.title}
                            </Text>
                            <Text style={{ fontSize: 14, color: AppColors.text.inverse }}>{item.subtitle}</Text>
                          </View>
                        </TouchableOpacity>
                      )}
                    />

                    {/* Categories */}
                    <FlatList
                      data={CATEGORIES}
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      renderItem={renderCategory}
                      keyExtractor={(c) => c}
                      style={{ marginBottom: 18 }}
                    />

                    {/* Featured section */}
                    <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 12 }}>
                      <Text style={{ fontSize: 16, fontWeight: "700" }}>Featured</Text>
                      <TouchableOpacity onPress={() => router.push("/(tabs)/shop")}>
                        <Text style={{ color: AppColors.primary[700] }}>View all</Text>
                      </TouchableOpacity>
                    </View>

                    <FlatList
                      data={PRODUCTS.slice(0, 4)}
                      renderItem={renderFeatured}
                      keyExtractor={(p) => `${p.id}`}
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      ItemSeparatorComponent={() => <View style={{ width: 12 }} />}
                    />

                    {/* Recommended section (kept as-is) */}
                    <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 18, marginBottom: 12 }}>
                      <Text style={{ fontSize: 16, fontWeight: "700"}}>Recommended</Text>
                      <TouchableOpacity onPress={() => router.push("/(tabs)/shop")}>
                        <Text style={{ color: AppColors.primary[700]}}>See more</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              }
              return null;
            }}
            ListFooterComponent={() => (
              <View style={{  paddingBottom: 48 }}>
                {/* Show selected category as heading */}
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <Text style={{ fontSize: 16, fontWeight: "700", paddingHorizontal: 0 }}>
                    {selectedCategory === "All" ? "All Products" : `${selectedCategory}`}
                  </Text>
                  {/* quick clear filter */}
                  {selectedCategory !== "All" && (
                    <TouchableOpacity onPress={() => setSelectedCategory("All")}>
                      <Text style={{ color: AppColors.primary[700] }}>Clear</Text>
                    </TouchableOpacity>
                  )}
                </View>

                {/* If no products in selected category show message */}
                {filteredProducts.length === 0 ? (
                  <View style={styles.noProducts}>
                    <Text style={styles.noProductsText}>No products found in this category.</Text>
                  </View>
                ) : (
                  <FlatList
                    data={filteredProducts}
                    renderItem={({ item }) => (
                      <ProductCard product={item as any}  onPress={onPressProduct} />
                    )}
                    keyExtractor={(p) => `${(p as any).id}`}
                    numColumns={2}
                    columnWrapperStyle={{ justifyContent: "space-between", marginBottom: 12 }}
                    scrollEnabled={false}
                  />
                )}
              </View>
            )}
            showsVerticalScrollIndicator={false}
          />
        )}
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  sectionWrapper: { paddingVertical: 12},
  loadingWrap: { flex: 1, alignItems: "center", justifyContent: "center" },
  loadingText: { marginTop: 12, color: AppColors.text.secondary },
  noProducts: {
    height: 160,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    backgroundColor: AppColors.gray[50],
  },
  noProductsText: {
    color: AppColors.text.secondary,
    fontSize: 14,
  }
});
