// app/id.tsx
import AppColors from "@/constants/Colors";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import React, { useMemo, useState, useCallback } from "react";
import {
  Alert,
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useCart } from "../context/CartContext";
import { useFavs } from "../context/FavoritesContext";

/* Sample products with details */
const PRODUCTS: any = {
  s1: {
    id: "s1",
    title: "Red Silk Saree",
    price: 2499,
    discount: 20,
    image: require("../assets/images/fixed_saree3.png"),
    description: "Elegant red silk saree with golden zari border.",
    rating: 4.6,
    reviews: 124,
    inStock: true,
    details: {
      Fabric: "Silk",
      Length: "6.3 meters",
      Color: "Red",
      Occasion: "Weddings, Festivals",
      WashCare: "Dry Clean Only",
    },
  },
  s2: {
    id: "s2",
    title: "Green Cotton Saree",
    price: 1899,
    discount: 0,
    image: require("../assets/images/fixed_saree4.png"),
    description: "Lightweight cotton saree, perfect for daily wear.",
    rating: 4.2,
    reviews: 64,
    inStock: true,
    details: {
      Fabric: "Cotton",
      Length: "6 meters",
      Color: "Green",
      Occasion: "Casual, Daily Wear",
      WashCare: "Machine Washable",
    },
  },
  s3: { id: "s3", title: "Blue Banarasi Saree", price: 3299, discount: 10, image: require("../assets/images/fixed_saree5.png"), description: "Traditional Banarasi weave, ideal for weddings and festivals.", rating: 4.8, reviews: 220, inStock: true,details: {
      Fabric: "Cotton",
      Length: "6 meters",
      Color: "Green",
      Occasion: "Casual, Daily Wear",
      WashCare: "Machine Washable",
    }, },
  s4: { id: "s4", title: "Yellow Chiffon Saree", price: "₹1,599", image: require("../assets/images/fixed_saree6.png"), description: "Lightweight chiffon saree with soft drape.", rating: 4.1, reviews: 37, inStock: true,details: {
      Fabric: "Cotton",
      Length: "6 meters",
      Color: "Green",
      Occasion: "Casual, Daily Wear",
      WashCare: "Machine Washable",
    }, }, 
  s5: { id: "s5", title: "Pink Silk Saree", price: "₹2,899", image: require("../assets/images/fixed_saree3.png"), category: "Silk Saree", description: "Beautiful pink silk saree with intricate designs.", rating: 4.5, reviews: 89, inStock: true,details: {
      Fabric: "Cotton",
      Length: "6 meters",
      Color: "Green",
      Occasion: "Casual, Daily Wear",
      WashCare: "Machine Washable",
    }, }, 
  s6: { id: "s6", title: "Kanchi Cotton Saree", price: "₹1,799", image: require("../assets/images/fixed_saree4.png"), category: "Kanchi Cotton", description: "Authentic Kanchi cotton saree with vibrant colors.", rating: 4.3, reviews: 45, inStock: true,details: {
      Fabric: "Cotton",
      Length: "6 meters",
      Color: "Green",
      Occasion: "Casual, Daily Wear",
      WashCare: "Machine Washable",
    }, },
};
  // Add other products similarly...


/* Helpers */
const parsePrice = (p: number | string) => {
  if (typeof p === "number") return p;
  const digits = String(p).replace(/[^\d]/g, "");
  const n = Number(digits);
  return isNaN(n) ? 0 : n;
};
const formatPrice = (p: number | string) =>
  typeof p === "number" ? `₹${p}` : `${p}`;

export default function ProductDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const cart = useCart();
  const favs = useFavs();
  const [qty, setQty] = useState<number>(1);

  const product = id ? PRODUCTS[id as keyof typeof PRODUCTS] : null;
  const inCart = useMemo(() => cart.items.some((i) => i.id === id), [cart.items, id]);
  const isFav = useMemo(() => favs.isFav(id ?? ""), [favs, id]);

  if (!product) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Product not found</Text>
      </View>
    );
  }

  const productPriceNumber = parsePrice(product.price);
  const priceAfterDiscountNumber = product.discount
    ? Math.round(productPriceNumber - (productPriceNumber * product.discount) / 100)
    : productPriceNumber;
  const priceAfterDiscountText = `₹${priceAfterDiscountNumber}`;
  const priceBeforeText = formatPrice(product.price);

  const { width: screenW } = Dimensions.get("window");

  const renderStars = (r?: number) => {
    if (r == null) return null;
    const rounded = Math.round(r * 2) / 2;
    const full = Math.floor(rounded);
    const half = rounded - full >= 0.5;
    let out = "";
    for (let i = 0; i < full; i++) out += "★";
    if (half) out += "☆";
    for (let i = out.length; i < 5; i++) out += "☆";
    return out;
  };

  const handleAddToCart = useCallback(() => {
    if (!product.inStock) {
      Alert.alert("Out of stock", "This product is currently out of stock.");
      return;
    }

    cart.addToCart({
      id: product.id,
      title: product.title,
      price: product.price,
      image: product.image,
      qty,
    });

    Alert.alert("Added", `${qty} item(s) added to cart`);
  }, [cart, product, qty]);

  const handleGoToCart = useCallback(() => router.push("/cart"), [router]);

  const handleToggleFav = useCallback(() => {
    if (isFav) {
      favs.removeFav(product.id);
      Alert.alert("Removed", "Removed from favourites");
    } else {
      favs.addFav({
        id: product.id,
        title: product.title,
        price: product.price,
        image: product.image,
      });
      Alert.alert("Added", "Added to favourites");
    }
  }, [favs, isFav, product]);

  const handleBuyNow = useCallback(() => {
    Alert.alert("Buy Now", "Proceed to checkout (mock)");
    // Navigate to checkout page here if needed
  }, []);

  return (
    <ScrollView style={styles.container}>
      <Stack.Screen options={{ title: product.title }} />

      <Image
        source={product.image}
        style={[styles.image, { height: screenW * 0.6 }]}
        resizeMode="contain"
      />

      <View style={styles.body}>
        {/* Title + Favorite */}
        <View style={styles.headerRow}>
          <Text style={styles.title}>{product.title}</Text>
          <TouchableOpacity onPress={handleToggleFav}>
            <Text
  style={[
    styles.favIcon,
    { fontSize: 24, lineHeight: 24 }, // make lineHeight same as fontSize
    isFav && { color: AppColors.primary[600] },
  ]}
>
  {isFav ? "❤️" : "🤍"} {/* filled vs empty heart emoji */}
</Text>

          </TouchableOpacity>
        </View>

        {/* Description */}
        <Text style={styles.desc}>{product.description}</Text>

        {/* Price + Discount + Rating */}
        <View style={styles.rowTop}>
          {product.discount ? (
            <View style={styles.priceRow}>
              <Text style={styles.priceAfter}>{priceAfterDiscountText}</Text>
              <Text style={styles.priceBefore}>{priceBeforeText}</Text>
              <Text style={styles.discountBadge}>{product.discount}% OFF</Text>
            </View>
          ) : (
            <Text style={styles.price}>{formatPrice(product.price)}</Text>
          )}

          {product.rating && (
            <View style={styles.ratingPill}>
              <Text style={styles.starsText}>{renderStars(product.rating)}</Text>
              <Text style={styles.ratingText}>{product.rating.toFixed(1)}</Text>
              {product.reviews ? <Text style={styles.reviewsSmall}> ({product.reviews})</Text> : null}
            </View>
          )}
        </View>

        {/* Stock status */}
        <Text style={[styles.stockText, { color: product.inStock ? "green" : "red" }]}>
          {product.inStock ? "In Stock" : "Out of Stock"}
        </Text>

        {/* Quantity Selector */}
        {product.inStock && (
          <View style={styles.qtyRow}>
            <Text style={{ fontWeight: "700" }}>Quantity:</Text>
            <View style={styles.qtyControls}>
              <TouchableOpacity onPress={() => setQty((q) => Math.max(1, q - 1))}>
                <Text style={styles.qtyBtn}>−</Text>
              </TouchableOpacity>
              <Text style={styles.qtyValue}>{qty}</Text>
              <TouchableOpacity onPress={() => setQty((q) => q + 1)}>
                <Text style={styles.qtyBtn}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Product Details Section */}
        {product.details && (
          <View style={styles.detailsSection}>
            <Text style={styles.detailsTitle}>Product Details</Text>
            {Object.entries(product.details).map(([key, value]) => (
              <View key={key} style={styles.detailRow}>
                <Text style={styles.detailKey}>{key}:</Text>
                <Text style={styles.detailValue}>{String(value)}</Text>
              </View>
            ))}

          </View>
        )}

        {/* Buttons: Add to Cart + Buy Now / Go to Cart */}
        {inCart ? (
          <TouchableOpacity style={[styles.button, styles.goToCartButton]} onPress={handleGoToCart}>
            <Text style={styles.buttonText}>Go to Cart</Text>
          </TouchableOpacity>
        ) : (
          product.inStock && (
            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={[styles.button, styles.addToCartButton]}
                activeOpacity={0.85}
                onPress={handleAddToCart}
              >
                <Text style={styles.buttonText}>Add to Cart</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.buyNowButton]}
                activeOpacity={0.85}
                onPress={handleBuyNow}
              >
                <Text style={styles.buttonText}>Buy Now</Text>
              </TouchableOpacity>
            </View>
          )
        )}

      </View>
    </ScrollView>
  );
}

/* Styles */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: AppColors.background.primary },
  image: { width: "100%" },
  body: { padding: 16 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  title: { fontSize: 22, fontWeight: "700", color: AppColors.text.primary },
  favIcon: { fontSize: 24, color: AppColors.text.secondary },
  desc: { fontSize: 14, color: AppColors.text.secondary, marginTop: 12, lineHeight: 20 },
  rowTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 8 },
  priceRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  priceAfter: { fontSize: 18, fontWeight: "700", color: AppColors.primary[600] },
  priceBefore: { fontSize: 14, color: AppColors.text.secondary, textDecorationLine: "line-through" },
  discountBadge: { fontSize: 12, color: "white", backgroundColor: "red", paddingHorizontal: 6, borderRadius: 6 },
  price: { fontSize: 18, fontWeight: "600", color: AppColors.primary[600] },
  stockText: { fontSize: 14, fontWeight: "600", marginTop: 4 },

  /* Quantity selector */
  qtyRow: { flexDirection: "row", alignItems: "center", marginTop: 12, gap: 12 },
  qtyControls: { flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: AppColors.gray[400], borderRadius: 6, overflow: "hidden" },
  qtyBtn: { fontSize: 20, paddingHorizontal: 12, fontWeight: "700", backgroundColor: "transparent" },
  qtyValue: { fontSize: 16, paddingHorizontal: 12 },

  /* Product Details */
  detailsSection: { marginTop: 16, padding: 12, backgroundColor: "#f8f8f8", borderRadius: 10 },
  detailsTitle: { fontSize: 16, fontWeight: "700", marginBottom: 8, color: AppColors.text.primary },
  detailRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 4 },
  detailKey: { fontSize: 14, fontWeight: "600", color: AppColors.text.secondary },
  detailValue: { fontSize: 14, color: AppColors.text.primary },

  /* Buttons */
  buttonRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 16, gap: 12 },
  button: { height: 48, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  addToCartButton: { flex: 1, backgroundColor: AppColors.accent[500] },
  buyNowButton: { flex: 1, backgroundColor: AppColors.primary[600] },
  goToCartButton: { backgroundColor: AppColors.primary[600], marginTop: 16 },
  buttonText: { color: AppColors.text.inverse, fontWeight: "700", fontSize: 15 },

  /* Rating */
  ratingPill: {
    paddingHorizontal: 10,
    height: 34,
    borderRadius: 18,
    backgroundColor: "rgba(0,0,0,0.55)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  starsText: { color: "#FFD700", fontSize: 13, marginRight: 6, fontWeight: "700" },
  ratingText: { color: AppColors.text.inverse, fontSize: 13, fontWeight: "700" },
  reviewsSmall: { color: AppColors.text.inverse, fontSize: 12, marginLeft: 4 },

  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  error: { color: AppColors.error, fontSize: 16 },
});
