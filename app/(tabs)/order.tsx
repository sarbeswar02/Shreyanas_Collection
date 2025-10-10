import AppColors from "@/constants/Colors";
import { AntDesign, Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  FlatList,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useOrders } from "@/context/OrdersContext";

const FILTERS = ["All", "Pending", "Completed", "Cancelled"];

export default function OrdersScreen() {
  const router = useRouter();
  const params = useLocalSearchParams(); // { newOrderId?: string }
  const { orders } = useOrders();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [filterOpen, setFilterOpen] = useState(false);

  // optional: highlight new order id from query
  const newOrderId = (params as any)?.newOrderId as string | undefined;

  useEffect(() => {
    if (newOrderId) {
      console.log("New order created:", newOrderId);
    }
  }, [newOrderId]);

  const filtered = useMemo(() => {
    let base = orders;
    const filterKey = filter.toLowerCase();
    if (filterKey !== "all") {
      // make the comparison null/undefined safe and case insensitive
      base = base.filter((o) => typeof o.status === "string" && o.status.toLowerCase() === filterKey);
    }
    if (!query) return base;
    const q = query.toLowerCase();
    return base.filter(
      (o) =>
        o.id.toLowerCase().includes(q) ||
        o.items.some((it) => String(it.title || "").toLowerCase().includes(q))
    );
  }, [orders, query, filter]);

  const clearSearch = () => setQuery("");

  const renderOrder = ({ item }: any) => {
    const isNew = newOrderId === item.id;
    // Fallbacks for missing status and image
    const status = typeof item.status === 'string' && item.status.length > 0 ? item.status : 'pending';
    const statusLabel = status[0].toUpperCase() + status.slice(1);
    const statusStyle =
      status === 'completed' ? styles.statusCompleted :
      status === 'pending' ? styles.statusPending :
      styles.statusCancelled;
    const firstItem = item.items && item.items.length > 0 ? item.items[0] : null;
    return (
      <TouchableOpacity
        activeOpacity={0.9}
        style={[styles.card, isNew ? styles.newOrderHighlight : null]}
        onPress={() => router.push(`/id?id=${item.id}`)}
      >
        <View style={styles.cardLeft}>
          {firstItem && firstItem.image ? (
            <Image source={firstItem.image} style={styles.thumb} />
          ) : (
            <View style={styles.thumbPlaceholder} />
          )}
          <View style={styles.cardBody}>
            <Text style={styles.orderId}>Order #{item.id.slice(0, 8)}</Text>
            <Text style={styles.orderMeta}>{item.items.length} item(s) • {new Date(item.createdAt).toLocaleString()}</Text>
            <Text style={styles.orderTotal}>₹{item.total}</Text>
          </View>
        </View>

        <View style={styles.cardRight}>
          <View style={[styles.statusPill, statusStyle]}> 
            <Text style={styles.statusText}>{statusLabel}</Text>
          </View>

          <TouchableOpacity onPress={() => router.push(`/id?id=${item.id}`)} style={styles.viewBtn}>
            <Text style={styles.viewBtnText}>View</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <AntDesign name="arrowleft" size={20} color={AppColors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Orders</Text>
      </View>

      <View style={styles.controls}>
        <View style={styles.searchWrap}>
          <Feather name="search" size={18} color={AppColors.gray[500]} />
          <TextInput
            placeholder="Search orders or items..."
            value={query}
            onChangeText={setQuery}
            style={styles.searchInput}
            placeholderTextColor={AppColors.gray[400]}
          />
          {query.length > 0 ? (
            <TouchableOpacity onPress={clearSearch} style={styles.clearIcon}>
              <AntDesign name="closecircle" size={18} color={AppColors.gray[400]} />
            </TouchableOpacity>
          ) : null}
        </View>

        <TouchableOpacity style={styles.filterBtn} onPress={() => setFilterOpen(true)}>
          <Text style={styles.filterLabel}>{filter}</Text>
          <AntDesign name="down" size={14} color={AppColors.text.primary} style={{ marginLeft: 8 }} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(o) => o.id}
        ListEmptyComponent={() => (
          <View style={styles.emptyState}>
            <Feather name="folder" size={48} color={AppColors.gray[300]} />
            <Text style={styles.emptyText}>No orders found</Text>
            <Text style={styles.emptySub}>Try changing filters or clear the search.</Text>
          </View>
        )}
        renderItem={renderOrder}
        contentContainerStyle={{ padding: 12 }}
      />

      <Modal visible={filterOpen} animationType="slide" transparent>
        <Pressable style={styles.modalOverlay} onPress={() => setFilterOpen(false)}>
          <View style={styles.modalCard}>
            {FILTERS.map((f) => (
              <TouchableOpacity
                key={f}
                style={[styles.modalItem, filter === f ? styles.modalItemActive : null]}
                onPress={() => {
                  setFilter(f);
                  setFilterOpen(false);
                }}
              >
                <Text style={[styles.modalItemText, filter === f ? styles.modalItemTextActive : null]}>{f}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background.secondary },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderBottomWidth: 1,
    borderColor: AppColors.gray[100],
  },
  backButton: { marginRight: 8 },
  headerTitle: { fontSize: 18, fontWeight: "700", color: AppColors.text.primary },

  controls: { flexDirection: "row", padding: 12, alignItems: "center", justifyContent: "space-between" },
  searchWrap: {
    flex: 1,
    height: 44,
    backgroundColor: AppColors.background.primary,
    borderRadius: 10,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: AppColors.gray[200],
  },
  searchInput: { flex: 1, marginLeft: 8, color: AppColors.text.primary },
  clearIcon: { marginLeft: 8 },

  filterBtn: {
    marginLeft: 12,
    backgroundColor: AppColors.background.primary,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: AppColors.gray[200],
    flexDirection: "row",
    alignItems: "center",
  },
  filterLabel: { fontWeight: "600", color: AppColors.text.primary },

  card: {
    backgroundColor: AppColors.background.primary,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 4,
  },
  newOrderHighlight: {
    borderWidth: 1,
    borderColor: AppColors.primary[600],
    backgroundColor: "rgba(37,99,235,0.04)",
  },
  cardLeft: { flexDirection: "row", alignItems: "center", flex: 1 },
  thumb: { width: 64, height: 64, borderRadius: 8 },
  thumbPlaceholder: { width: 64, height: 64, borderRadius: 8, backgroundColor: AppColors.gray[50] },
  cardBody: { paddingLeft: 12, flex: 1 },
  orderId: { fontWeight: "700", color: AppColors.text.primary },
  orderMeta: { color: AppColors.text.secondary, marginTop: 6 },
  orderTotal: { marginTop: 6, fontWeight: "800", color: AppColors.text.primary },

  cardRight: { alignItems: "flex-end", marginLeft: 12 },
  viewBtn: {
    marginTop: 8,
    paddingVertical: 8,
    paddingHorizontal: 14,
    backgroundColor: AppColors.primary[50],
    borderRadius: 10,
    borderWidth: 1,
    borderColor: AppColors.primary[600],
  },
  viewBtnText: { color: AppColors.primary[700], fontWeight: "700" },

  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: { fontWeight: "700", fontSize: 12 },
  statusCompleted: { backgroundColor: "rgba(16,185,129,0.12)", borderColor: "rgba(16,185,129,0.2)", borderWidth: 1 },
  statusPending: { backgroundColor: "rgba(245,158,11,0.12)", borderColor: "rgba(245,158,11,0.18)", borderWidth: 1 },
  statusCancelled: { backgroundColor: "rgba(239,68,68,0.08)", borderColor: "rgba(239,68,68,0.12)", borderWidth: 1 },

  emptyState: { alignItems: "center", padding: 40 },
  emptyText: { marginTop: 12, fontSize: 16, color: AppColors.text.secondary, fontWeight: "700" },
  emptySub: { marginTop: 6, color: AppColors.text.tertiary },

  modalOverlay: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.3)" },
  modalCard: { backgroundColor: AppColors.background.primary, padding: 12, borderTopLeftRadius: 12, borderTopRightRadius: 12 },
  modalItem: { paddingVertical: 12, paddingHorizontal: 8 },
  modalItemText: { fontSize: 16, color: AppColors.text.primary },
  modalItemActive: { backgroundColor: AppColors.primary[50], borderRadius: 8 },
  modalItemTextActive: { color: AppColors.primary[700], fontWeight: "800" },
});
