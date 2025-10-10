// app/(tabs)/sambalpuri.tsx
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

const { width } = Dimensions.get("window");
const CARD_WIDTH = Math.round((width - 40) / 2);
const CARD_HEIGHT = 260;

// ------------------ SAMPLE PRODUCTS ------------------
const PRODUCTS = [
    { id: "s1", title: "Red Silk Saree", price: 2499, discount: 20, image: require("../../assets/images/fixed_saree3.png"), category: "Saree", inStock: true, rating: 4.6 },
    { id: "s2", title: "Green Cotton Saree", price: 1899, image: require("../../assets/images/fixed_saree4.png"), category: "Saree", inStock: true, rating: 4.2 },
    { id: "k1", title: "Men's Casual Shirt", price: 999, image: require("../../assets/images/fixed_saree4.png"), category: "Men's Shirt", inStock: true, rating: 4.1 },
    { id: "k2", title: "Blue Kurta", price: 1299, image: require("../../assets/images/fixed_saree4.png"), category: "Kurta", inStock: true, rating: 4.5 },
    { id: "kt1", title: "Pink Kurti", price: 799, image: require("../../assets/images/fixed_saree4.png"), category: "Kurti", inStock: true, rating: 4.2 },
    { id: "p1", title: "Fabric Piece", price: 499, image: require("../../assets/images/fixed_saree4.png"), category: "Pieces", inStock: true, rating: 4.0 },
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
export default function Sambalpuri() {
    const router = useRouter();
    const cart = useCart();
    const favs = useFavs();

    const [searchText, setSearchText] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("Saree");

    const categories: string[] = useMemo(() => ["All", ...Array.from(new Set(PRODUCTS.map((p) => p.category)))], []);

    const filteredProducts = useMemo(() => {
        let data = [...PRODUCTS];
        if (selectedCategory !== "All") data = data.filter((p) => p.category === selectedCategory);
        if (searchText.trim() !== "") data = data.filter((p) => p.title.toLowerCase().includes(searchText.toLowerCase()));
        return data;
    }, [selectedCategory, searchText]);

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

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: AppColors.background.primary }}>
            <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
            <Stack.Screen options={{ title: "Sambalpuri Shop" }} />

            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 12 }}>
                    <Ionicons name="arrow-back" size={24} color={AppColors.text.primary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Sambalpuri Cloth</Text>
            </View>


            {/* Search */}
            <View style={styles.searchWrap}>
                <TextInput
                    placeholder="Search products..."
                    value={searchText}
                    onChangeText={setSearchText}
                    style={styles.searchInput}
                />
                <Ionicons name="search" size={20} color={AppColors.gray[500]} style={{ marginLeft: -30 }} />
            </View>

            {/* Categories */}
            <View style={styles.filterWrap}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingLeft: 12 }}>
                    {categories.map((cat) => (
                        <TouchableOpacity
                            key={cat}
                            style={[styles.filterButton, selectedCategory === cat && { backgroundColor: AppColors.primary[600] }]}
                            onPress={() => setSelectedCategory(cat)}
                        >
                            <Text style={[styles.filterText, selectedCategory === cat && { color: "#fff" }]}>{cat}</Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            {/* Products Grid */}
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

                            {item.discount ? (
                                <View style={styles.discountBadgeContainer}>
                                    <Text style={styles.discountBadge}>{item.discount}% OFF</Text>
                                </View>
                            ) : null}

                            {item.rating && (
                                <View style={styles.ratingPill}>
                                    <Text style={styles.starsText}>{renderStars(item.rating)}</Text>
                                    <Text style={styles.ratingText}>{item.rating.toFixed(1)}</Text>
                                </View>
                            )}

                            <TouchableOpacity style={styles.likeBtn} onPress={() => handleToggleFav(item)}>
                                <Text style={{ color: inFav ? "red" : "white", fontSize: 18 }}>{inFav ? "♥" : "🤍"}</Text>
                            </TouchableOpacity>

                            <Text style={styles.title} numberOfLines={1}>{item.title}</Text>

                            <View style={styles.priceRow}>
                                <Text style={styles.priceAfter}>₹{priceAfterDiscount}</Text>
                                {item.discount ? <Text style={styles.priceBefore}>₹{item.price}</Text> : null}
                            </View>

                            <Text style={[styles.stockText, { color: item.inStock ? "green" : "red" }]}>
                                {item.inStock ? "In Stock" : "Out of Stock"}
                            </Text>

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
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    header: { flexDirection: "row", alignItems: "center", padding: 12, borderBottomWidth: 1, borderColor: AppColors.gray[200] },
    headerTitle: { fontSize: 18, fontWeight: "700", color: AppColors.text.primary },
    searchWrap: { flexDirection: "row", alignItems: "center", marginHorizontal: 12, marginTop: 12, backgroundColor: AppColors.gray[100], borderRadius: 10, paddingHorizontal: 10 },
    searchInput: { flex: 1, height: 40 },
    filterWrap: { flexDirection: "row", alignItems: "center", marginTop: 12, paddingBottom: 8 },
    filterButton: { backgroundColor: AppColors.gray[200], paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, marginRight: 8 },
    filterText: { fontSize: 12, fontWeight: "600", color: AppColors.text.primary },
    card: { width: CARD_WIDTH, backgroundColor: '#f0f0f0', borderRadius: 12, overflow: "hidden", marginBottom: 12, padding: 8, justifyContent: "space-between" },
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
    addToCartBtn: { marginTop: 6, backgroundColor: AppColors.accent[500], height: 32, borderRadius: 6, alignItems: "center", justifyContent: "center" },
    addToCartText: { color: AppColors.text.inverse, fontWeight: "700", fontSize: 12 },
});
