import AppColors from "@/constants/Colors";
import { useFavs } from "@/context/FavoritesContext";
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
import { SafeAreaView } from "react-native-safe-area-context";

export default function FavoritesScreen() {
  const favs = useFavs();
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safe}>
      {/* 👇 Custom header with back arrow */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
          activeOpacity={0.8}
        >
          <AntDesign name="arrowleft" size={22} color={AppColors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Favourites</Text>
      </View>

      <FlatList
        data={favs.items}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => (
          <View style={styles.item}>
            {item.image ? <Image source={item.image} style={styles.thumb} /> : null}
            <View style={{ flex: 1, paddingLeft: 12 }}>
              <Text style={styles.itemTitle}>{item.title}</Text>
              <Text style={styles.itemPrice}>{item.price}</Text>
            </View>
            <TouchableOpacity
              onPress={() => favs.removeFav(item.id)}
              style={styles.removeBtn}
            >
              <Text style={{ color: AppColors.error }}>Remove</Text>
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={() => (
          <View style={{ padding: 24 }}>
            <Text style={{ color: AppColors.text.secondary }}>
              No favourites yet
            </Text>
          </View>
        )}
      />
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
  backButton: {
    marginRight: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: AppColors.text.primary,
  },
  item: {
    flexDirection: "row",
    padding: 12,
    alignItems: "center",
    borderRadius: 10,
    marginHorizontal: 12,
    marginVertical: 6,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderColor: AppColors.gray[100],
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  thumb: { width: 72, height: 72, borderRadius: 8 },
  itemTitle: { fontWeight: "600", color: AppColors.text.primary },
  itemPrice: { color: AppColors.text.secondary, marginTop: 6 },
  removeBtn: { padding: 8 },
});
