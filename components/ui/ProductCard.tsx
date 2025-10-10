import React, { useCallback } from "react";
import { View, Text, TouchableOpacity, Image, StyleSheet, Dimensions } from "react-native";
import AppColors from "@/constants/Colors";
import { useCart } from "@/context/CartContext";
import { useFavs } from "@/context/FavoritesContext";

const { width } = Dimensions.get("window");
const CARD_WIDTH = Math.round((width - 40) / 2);
const CARD_HEIGHT = 260;

export type ProductCardModel = {
  id: string | number;
  title: string;
  price: number;
  discount?: number;
  image?: any;
  rating?: number;
  inStock?: boolean;
  category?: string;
};

type Props = {
  product: ProductCardModel;
  onPress?: (id: string) => void;
};

export default function ProductCard({ product, onPress }: Props) {
  const cart = useCart();
  const favs = useFavs();

  const productId = String(product.id); // ensure id is string
  const inStock = product.inStock ?? true; // default to true if undefined

  const priceAfterDiscount = product.discount ? Math.round(product.price - (product.price * product.discount) / 100) : product.price;

  const handleToggleFav = useCallback(() => {
    if (favs.isFav(productId)) favs.removeFav(productId);
    else favs.addFav({ id: productId, title: product.title, price: product.price, image: product.image });
  }, [favs, productId, product]);

  const handleAddToCart = useCallback(() => {
    if (!inStock) return;
    cart.addToCart({ id: productId, title: product.title, price: product.price, image: product.image, qty: 1 });
  }, [cart, product, productId, inStock]);

  const handlePress = () => {
    if (onPress) onPress(productId);
  };

  const renderStars = (r?: number) => {
    if (!r) return null;
    const rounded = Math.round(r * 2) / 2;
    const full = Math.floor(rounded);
    const half = rounded - full >= 0.5;
    let out = '';
    for (let i = 0; i < full; i++) out += '★';
    if (half) out += '☆';
    while (out.length < 5) out += '☆';
    return out;
  };

  return (
    <TouchableOpacity style={[styles.card, { height: CARD_HEIGHT }]} activeOpacity={0.85} onPress={handlePress}>
      <Image source={product.image} style={styles.cardImage} resizeMode="cover" />

      {product.discount ? (
        <View style={styles.discountBadgeContainer}>
          <Text style={styles.discountBadge}>{product.discount}% OFF</Text>
        </View>
      ) : null}

      {product.rating ? (
        <View style={styles.ratingPill}>
          <Text style={styles.starsText}>{renderStars(product.rating)}</Text>
          <Text style={styles.ratingText}>{product.rating.toFixed(1)}</Text>
        </View>
      ) : null}

      <TouchableOpacity style={styles.likeBtn} onPress={handleToggleFav}>
        <Text style={{ color: favs.isFav(productId) ? 'red' : 'white', fontSize: 18 }}>{favs.isFav(productId) ? '♥' : '🤍'}</Text>
      </TouchableOpacity>

      <Text style={styles.title} numberOfLines={1}>{product.title}</Text>

      <View style={styles.priceRow}>
        <Text style={styles.priceAfter}>₹{priceAfterDiscount}</Text>
        {product.discount ? <Text style={styles.priceBefore}>₹{product.price}</Text> : null}
      </View>

      <Text style={[styles.stockText, { color: inStock ? 'green' : 'red' }]}>{inStock ? 'In Stock' : 'Out of Stock'}</Text>

      <TouchableOpacity style={[styles.addToCartBtn, !inStock && { backgroundColor: AppColors.gray[300] }]} onPress={handleAddToCart} disabled={!inStock}>
        <Text style={styles.addToCartText}>Add to Cart</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    backgroundColor: '#f0f0f0',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 12,
    padding: 8,
    justifyContent: 'space-between',
  },
  cardImage: { width: '100%', height: 120, borderRadius: 12 },
  likeBtn: { position: 'absolute', top: 8, right: 8 },
  discountBadgeContainer: { position: 'absolute', top: 8, left: 8, backgroundColor: 'red', borderRadius: 6, paddingHorizontal: 4, paddingVertical: 2 },
  discountBadge: { color: '#fff', fontSize: 10, fontWeight: '700' },
  ratingPill: { position: 'absolute', top: 8, right: 32, flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.55)', borderRadius: 12, paddingHorizontal: 6, paddingVertical: 2 },
  starsText: { color: '#FFD700', fontSize: 12, marginRight: 4, fontWeight: '700' },
  ratingText: { fontSize: 12, fontWeight: '700', color: '#fff' },
  title: { fontSize: 13, fontWeight: '600', color: AppColors.text.primary, marginTop: 6 },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  priceAfter: { fontSize: 14, fontWeight: '700', color: AppColors.primary[600] },
  priceBefore: { fontSize: 12, color: AppColors.text.secondary, textDecorationLine: 'line-through' },
  stockText: { fontSize: 12, marginTop: 2 },
  addToCartBtn: { marginTop: 6, backgroundColor: AppColors.accent[500], height: 32, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  addToCartText: { color: AppColors.text.inverse, fontWeight: '700', fontSize: 12 },
});