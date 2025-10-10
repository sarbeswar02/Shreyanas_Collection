import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Modal,
  TextInput,
  Alert,
  ScrollView,
  Platform,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useIsFocused } from "@react-navigation/native";

import AppColors from "@/constants/Colors";
import { useCart } from "@/context/CartContext";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Feather, Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

const ADDRESSES_KEY = "USER_ADDRESSES_V1";
const PAYMENTS_KEY = "USER_PAYMENTS_V1";

type Address = {
  id: string;
  name: string;
  phone?: string;
  line1: string;
  line2?: string;
  city: string;
  state?: string;
  postalCode?: string;
  isDefault?: boolean;
};

type PaymentMethod = {
  id: string;
  type: string;
  label: string;
  expiry?: string;
  isDefault?: boolean;
};

export default function CheckoutScreen() {
  const cart = useCart();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [payments, setPayments] = useState<PaymentMethod[]>([]);

  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [selectedPaymentId, setSelectedPaymentId] = useState<string | null>(null); // null => COD

  const [paymentModalVisible, setPaymentModalVisible] = useState(false);
  const [newPaymentLabel, setNewPaymentLabel] = useState("");
  const [newPaymentType, setNewPaymentType] = useState("Card");

  useEffect(() => {
    // load initially
    loadAddresses();
    loadPayments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // reload whenever screen becomes focused (so edits made on other screens reflect here)
    if (isFocused) {
      loadAddresses();
      loadPayments();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isFocused]);

  useEffect(() => {
    // if a default address exists and nothing selected yet, preselect it
    const defAddr = addresses.find((a) => a.isDefault);
    if (defAddr) setSelectedAddressId((prev) => prev ?? defAddr.id);
  }, [addresses]);

  useEffect(() => {
    // if a default payment exists and none selected yet, preselect it
    const defPay = payments.find((p) => p.isDefault);
    if (defPay) setSelectedPaymentId((prev) => prev ?? defPay.id);
  }, [payments]);

  async function loadAddresses() {
    try {
      const raw = await AsyncStorage.getItem(ADDRESSES_KEY);
      if (raw) {
        const parsed: Address[] = JSON.parse(raw);
        setAddresses(parsed);
        // auto-select default if available
        const def = parsed.find((p) => p.isDefault);
        if (def) setSelectedAddressId(def.id);
      } else {
        setAddresses([]);
        setSelectedAddressId(null);
      }
    } catch (e) {
      console.warn("Failed to load addresses in checkout", e);
    }
  }

  async function loadPayments() {
    try {
      const raw = await AsyncStorage.getItem(PAYMENTS_KEY);
      if (raw) {
        const parsed: PaymentMethod[] = JSON.parse(raw);
        setPayments(parsed);
        const def = parsed.find((p) => p.isDefault);
        if (def) setSelectedPaymentId(def.id);
      } else {
        setPayments([]);
        setSelectedPaymentId(null); // default to COD
      }
    } catch (e) {
      console.warn("Failed to load payments in checkout", e);
    }
  }

  const total = useMemo(() => {
    return cart.items.reduce((acc, it) => acc + (Number(it.price || 0) * (Number(it.qty) || 1)), 0);
  }, [cart.items]);

  function openManageAddresses() {
    router.push("/addresses");
  }

  function openManagePayments() {
    router.push("/payments");
  }

  async function addPayment() {
    if (!newPaymentLabel.trim()) {
      Alert.alert("Missing label", "Enter a label for the payment method (eg. Visa **** 1234)");
      return;
    }

    const pm: PaymentMethod = {
      id: Math.random().toString(36).slice(2, 9),
      type: newPaymentType,
      label: newPaymentLabel,
      isDefault: payments.length === 0, // first one added becomes default
    };

    const next = payments.concat(pm);
    setPayments(next);

    try {
      await AsyncStorage.setItem(PAYMENTS_KEY, JSON.stringify(next));
    } catch (e) {
      console.warn("Failed to persist new payment", e);
    }

    setNewPaymentLabel("");
    setPaymentModalVisible(false);

    // auto-select if it is default or first
    if (pm.isDefault) setSelectedPaymentId(pm.id);
  }

  function selectAddress(id: string) {
    setSelectedAddressId(id);
  }

  function selectPayment(id: string | null) {
    // pass null for COD
    setSelectedPaymentId(id);
  }

  function validateAndPlaceOrder() {
    if (cart.items.length === 0) {
      Alert.alert("Cart empty", "Add some items before placing an order.");
      return;
    }

    const addr = addresses.find((a) => a.id === selectedAddressId);
    if (!addr) {
      Alert.alert("Choose address", "Please select or add a delivery address.");
      return;
    }

    // selectedPaymentId === null means COD
    if (selectedPaymentId === null) {
      // OK (COD)
    } else {
      const paymentExists = payments.some((p) => p.id === selectedPaymentId);
      if (!paymentExists) {
        Alert.alert("Choose payment", "Please select or add a payment method.");
        return;
      }
    }

    const payment = payments.find((p) => p.id === selectedPaymentId) || { label: "Cash on Delivery" };

    Alert.alert(
      "Order placed",
      `Order total ₹${total.toFixed(2)}\nDeliver to: ${addr.line1}, ${addr.city}\nPayment: ${payment.label}`,
      [
        {
          text: "OK",
          onPress: () => {
            cart.clearCart();
            router.replace("/");
          },
        },
      ]
    );
  }

  return (
    
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={20} color={AppColors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>Checkout</Text>
      </View>

      <ScrollView contentContainerStyle={[styles.container, { paddingBottom: insets.bottom + 24 }]}> 
        {/* Order summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order summary</Text>
          <Text style={styles.summaryText}>{cart.items.length} item(s)</Text>

          <FlatList
            data={cart.items}
            keyExtractor={(it) => String(it.id)}
            renderItem={({ item }) => (
              <View style={styles.lineItem}>
                <Text style={styles.itemTitle}>{item.title}</Text>
                <Text style={styles.itemPrice}>₹{(Number(item.price) * Number(item.qty || 1)).toFixed(2)}</Text>
              </View>
            )}
            scrollEnabled={false}
          />

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>₹{total.toFixed(2)}</Text>
          </View>
        </View>

        {/* Address selector */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Delivery address</Text>
            <TouchableOpacity onPress={openManageAddresses} style={styles.smallLink}>
              <Text style={styles.smallLinkText}>Manage</Text>
            </TouchableOpacity>
          </View>

          {addresses.length === 0 ? (
            <TouchableOpacity onPress={openManageAddresses} style={styles.emptyAction}>
              <Text style={styles.emptyActionText}>No addresses — tap to add</Text>
            </TouchableOpacity>
          ) : (
            addresses.map((a) => (
              <TouchableOpacity
                key={a.id}
                style={[styles.addressCard, selectedAddressId === a.id && styles.addressCardSelected]}
                onPress={() => selectAddress(a.id)}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.addressName}>
                    {a.name} {a.phone ? ` • ${a.phone}` : ""}
                  </Text>
                  <Text style={styles.addressLine}>
                    {a.line1}
                    {a.line2 ? `, ${a.line2}` : ""}
                  </Text>
                  <Text style={styles.addressLine}>
                    {a.city}
                    {a.state ? `, ${a.state}` : ""}
                    {a.postalCode ? ` - ${a.postalCode}` : ""}
                  </Text>
                </View>
                {selectedAddressId === a.id && <Feather name="check" size={18} color={AppColors.primary[700]} />}
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* Payment selector */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Payment</Text>
            <TouchableOpacity onPress={openManagePayments} style={styles.smallLink}>
              <Text style={styles.smallLinkText}>Manage</Text>
            </TouchableOpacity>
          </View>

          {/* Cash on Delivery option (selected when selectedPaymentId === null) */}
          <TouchableOpacity
            style={[styles.paymentCard, selectedPaymentId === null && styles.addressCardSelected]}
            onPress={() => selectPayment(null)}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.addressName}>Cash on Delivery</Text>
            </View>
            {selectedPaymentId === null && <Feather name="check" size={18} color={AppColors.primary[700]} />}
          </TouchableOpacity>

          {payments.map((p) => (
            <TouchableOpacity
              key={p.id}
              style={[styles.paymentCard, selectedPaymentId === p.id && styles.addressCardSelected]}
              onPress={() => selectPayment(p.id)}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.addressName}>{p.label}</Text>
                <Text style={styles.addressLine}>
                  {p.type}
                  {p.expiry ? ` • Expires ${p.expiry}` : ""}
                </Text>
              </View>
              {selectedPaymentId === p.id && <Feather name="check" size={18} color={AppColors.primary[700]} />}
            </TouchableOpacity>
          ))}

          <TouchableOpacity style={styles.addPaymentBtn} onPress={() => setPaymentModalVisible(true)}>
            <Text style={styles.addPaymentText}>+ Add payment method</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 24 }} />
      </ScrollView>

      {/* Sticky Order Now */}
      <View style={[styles.sticky, { paddingBottom: insets.bottom + 12 }]}>
        <View style={styles.stickyInner}>
          <View>
            <Text style={styles.stickyTotalLabel}>Pay</Text>
            <Text style={styles.stickyTotal}>₹{total.toFixed(2)}</Text>
          </View>

          <TouchableOpacity style={styles.orderBtn} onPress={validateAndPlaceOrder} activeOpacity={0.9}>
            <Text style={styles.orderText}>Order now</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Add payment modal */}
      <Modal visible={paymentModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Add payment</Text>

            <TextInput placeholder="Label (eg. Visa **** 1234)" value={newPaymentLabel} onChangeText={setNewPaymentLabel} style={styles.input} />

            <View style={{ flexDirection: "row", marginTop: 8 }}>
              {["Card", "UPI", "Debit Card"].map((t) => (
                <TouchableOpacity
                  key={t}
                  onPress={() => setNewPaymentType(t)}
                  style={[styles.typeBtn, newPaymentType === t && { backgroundColor: AppColors.primary[700] }]}
                >
                  <Text style={[styles.typeBtnText, newPaymentType === t && { color: AppColors.text.inverse }]}>{t}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={{ flexDirection: "row", justifyContent: "flex-end", marginTop: 16 }}>
              <TouchableOpacity onPress={() => setPaymentModalVisible(false)} style={styles.modalActionBtn}>
                <Text style={styles.modalActionCancel}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={addPayment} style={[styles.modalActionBtn, styles.modalActionSave]}>
                <Text style={styles.modalActionSaveText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background.secondary },
  header: { padding: 12, flexDirection: "row", alignItems: "center" },
  backBtn: { padding: 8 },
  title: { fontSize: 20, fontWeight: "800", color: AppColors.text.primary, marginLeft: 8 },
  container: { padding: 16 },
  section: { marginBottom: 18, backgroundColor: AppColors.background.primary, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: AppColors.gray[100] },
  sectionTitle: { fontWeight: "800", color: AppColors.text.primary, marginBottom: 8 },
  summaryText: { color: AppColors.text.secondary, marginBottom: 8 },
  lineItem: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 6 },
  itemTitle: { color: AppColors.text.primary },
  itemPrice: { color: AppColors.text.primary, fontWeight: "700" },
  totalRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 12, borderTopWidth: 1, borderColor: AppColors.gray[50], paddingTop: 12 },
  totalLabel: { color: AppColors.text.secondary },
  totalValue: { fontWeight: "800", color: AppColors.text.primary },
  sectionHeaderRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  smallLink: { padding: 6 },
  smallLinkText: { color: AppColors.primary[700], fontWeight: "700" },
  emptyAction: { padding: 12, borderRadius: 10, borderWidth: 1, borderColor: AppColors.gray[50] },
  emptyActionText: { color: AppColors.text.secondary },
  addressCard: { flexDirection: "row", padding: 12, borderRadius: 10, alignItems: "center", marginTop: 8, borderWidth: 1, borderColor: AppColors.gray[50], backgroundColor: AppColors.background.secondary },
  addressCardSelected: { borderColor: AppColors.primary[700], backgroundColor: AppColors.background.primary },
  addressName: { fontWeight: "700", color: AppColors.text.primary },
  addressLine: { color: AppColors.text.secondary, marginTop: 4 },
  paymentCard: { flexDirection: "row", padding: 12, borderRadius: 10, alignItems: "center", marginTop: 8, borderWidth: 1, borderColor: AppColors.gray[50], backgroundColor: AppColors.background.secondary },
  addPaymentBtn: { marginTop: 10, padding: 10, borderRadius: 10, alignItems: "center", borderWidth: 1, borderColor: AppColors.gray[100] },
  addPaymentText: { color: AppColors.primary[700], fontWeight: "700" },
  sticky: { position: "absolute", left: 12, right: 12, bottom: 12, zIndex: 30 },
  stickyInner: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: AppColors.background.primary, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: AppColors.gray[100] },
  stickyTotalLabel: { color: AppColors.text.secondary, fontWeight: "700" },
  stickyTotal: { color: AppColors.text.primary, fontWeight: "900", fontSize: 18 },
  orderBtn: { backgroundColor: AppColors.primary[700], paddingVertical: 12, paddingHorizontal: 18, borderRadius: 10 },
  orderText: { color: AppColors.text.inverse, fontWeight: "800" },

  // modal
  modalOverlay: { flex: 1, justifyContent: "center", backgroundColor: "rgba(0,0,0,0.35)", padding: 16 },
  modalCard: { backgroundColor: AppColors.background.primary, borderRadius: 12, padding: 16 },
  modalTitle: { fontWeight: "800", fontSize: 16, color: AppColors.text.primary, marginBottom: 12 },
  input: { borderWidth: 1, borderColor: AppColors.gray[50], borderRadius: 10, padding: 10, color: AppColors.text.primary, backgroundColor: AppColors.background.secondary },
  typeBtn: { flex: 1, padding: 10, borderRadius: 8, borderWidth: 1, borderColor: AppColors.gray[100], marginRight: 8, alignItems: "center" },
  typeBtnText: { fontWeight: "700", color: AppColors.text.primary },
  modalActionBtn: { padding: 10, marginLeft: 8 },
  modalActionSave: { backgroundColor: AppColors.primary[700], borderRadius: 8 },
  modalActionSaveText: { color: AppColors.text.inverse, fontWeight: "800", paddingHorizontal: 10 },
  modalActionCancel: { color: AppColors.text.primary, paddingHorizontal: 10 },
});