import AppColors from "@/constants/Colors";
import { Feather, MaterialIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";



type Address = {
  id: string;
  name: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state?: string;
  postalCode?: string;
  isDefault?: boolean;
};

const STORAGE_KEY = "USER_ADDRESSES_V1";

export default function AddressesScreen() {
  const router = useRouter();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState<Address | null>(null);

  // form state
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("");
  const [stateVal, setStateVal] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [isDefault, setIsDefault] = useState(false);

  useEffect(() => {
    loadAddresses();
  }, []);

  useEffect(() => {
    // persist changes
    saveAddresses();
  }, [addresses]);

  async function loadAddresses() {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) setAddresses(JSON.parse(raw));
    } catch (e) {
      console.warn("Failed to load addresses", e);
    }
  }

  async function saveAddresses() {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(addresses));
    } catch (e) {
      console.warn("Failed to save addresses", e);
    }
  }

  function openAdd() {
    clearForm();
    setEditing(null);
    setModalVisible(true);
  }

  function openEdit(addr: Address) {
    setEditing(addr);
    setName(addr.name);
    setPhone(addr.phone);
    setLine1(addr.line1);
    setLine2(addr.line2 ?? "");
    setCity(addr.city);
    setStateVal(addr.state ?? "");
    setPostalCode(addr.postalCode ?? "");
    setIsDefault(!!addr.isDefault);
    setModalVisible(true);
  }

  function clearForm() {
    setName("");
    setPhone("");
    setLine1("");
    setLine2("");
    setCity("");
    setStateVal("");
    setPostalCode("");
    setIsDefault(false);
  }

  function generateId() {
    return Math.random().toString(36).slice(2, 9);
  }

  function saveForm() {
    if (!name.trim() || !line1.trim() || !city.trim()) {
      Alert.alert("Missing fields", "Please provide name, address line and city.");
      return;
    }

    if (editing) {
      const updated = addresses.map((a) =>
        a.id === editing.id
          ? { ...a, name, phone, line1, line2, city, state: stateVal, postalCode, isDefault }
          : a
      );
      // if setting default, unset others
      const final = isDefault ? updated.map((a) => ({ ...a, isDefault: a.id === editing.id })) : updated;
      setAddresses(final);
    } else {
      const newAddr: Address = {
        id: generateId(),
        name,
        phone,
        line1,
        line2,
        city,
        state: stateVal,
        postalCode,
        isDefault: !!isDefault,
      };
      const final = isDefault
        ? addresses.map((a) => ({ ...a, isDefault: false })).concat({ ...newAddr, isDefault: true })
        : addresses.concat({ ...newAddr, isDefault: false });
      setAddresses(final);
    }

    setModalVisible(false);
    clearForm();
  }

  function confirmDelete(id: string) {
    Alert.alert("Delete address", "Are you sure you want to delete this address?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => deleteAddress(id) },
    ]);
  }

  function deleteAddress(id: string) {
    setAddresses(addresses.filter((a) => a.id !== id));
  }

  function setAsDefault(id: string) {
    setAddresses(addresses.map((a) => ({ ...a, isDefault: a.id === id })));
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <View style={styles.leftHeader}>
          <TouchableOpacity
            onPress={() => router.push("/profile")}
            style={styles.backBtn}
            activeOpacity={0.7}
          >            
            <Feather name="arrow-left" size={24} color={AppColors.text.primary} />
          </TouchableOpacity>

          <Text style={styles.title}>Addresses</Text>
        </View>

        <TouchableOpacity style={styles.addBtn} onPress={openAdd} activeOpacity={0.8}>
          <Feather name="plus" size={18} color={AppColors.text.inverse} />
        </TouchableOpacity>
      </View>


      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {addresses.length === 0 ? (
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyText}>No addresses yet. Tap + to add one.</Text>
          </View>
        ) : (
          addresses.map((addr) => (
            <View key={addr.id} style={styles.card}>
              <View style={{ flex: 1 }}>
                <View style={styles.rowTop}>
                  <Text style={styles.name}>{addr.name}</Text>
                  {addr.isDefault ? (
                    <View style={styles.defaultBadge}>
                      <Text style={styles.defaultText}>Default</Text>
                    </View>
                  ) : null}
                </View>

                <Text style={styles.addressText}>{addr.line1}{addr.line2 ? `, ${addr.line2}` : ""}</Text>
                <Text style={styles.addressText}>{addr.city}{addr.state ? `, ${addr.state}` : ""}{addr.postalCode ? ` - ${addr.postalCode}` : ""}</Text>
                {addr.phone ? <Text style={styles.addressText}>📞 {addr.phone}</Text> : null}
              </View>

              <View style={styles.actions}>
                <TouchableOpacity onPress={() => openEdit(addr)} style={styles.iconBtn}>
                  <Feather name="edit-2" size={16} color={AppColors.primary[700]} />
                </TouchableOpacity>

                <TouchableOpacity onPress={() => confirmDelete(addr.id)} style={styles.iconBtn}>
                  <MaterialIcons name="delete-outline" size={18} color={AppColors.error} />
                </TouchableOpacity>

                {!addr.isDefault ? (
                  <TouchableOpacity onPress={() => setAsDefault(addr.id)} style={styles.iconBtn}>
                    <Text style={styles.setDefault}>Set</Text>
                  </TouchableOpacity>
                ) : null}
              </View>
            </View>
          ))
        )}

        <View style={{ height: 48 }} />
      </ScrollView>

      {/* Modal for add/edit */}
      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{editing ? "Edit address" : "Add new address"}</Text>

            <TextInput placeholder="Full name" value={name} onChangeText={setName} style={styles.input} />
            <TextInput placeholder="Phone (optional)" value={phone} onChangeText={setPhone} style={styles.input} keyboardType="phone-pad" />
            <TextInput placeholder="Address line 1" value={line1} onChangeText={setLine1} style={styles.input} />
            <TextInput placeholder="Address line 2 (optional)" value={line2} onChangeText={setLine2} style={styles.input} />
            <TextInput placeholder="City" value={city} onChangeText={setCity} style={styles.input} />
            <TextInput placeholder="State (optional)" value={stateVal} onChangeText={setStateVal} style={styles.input} />
            <TextInput placeholder="Postal code (optional)" value={postalCode} onChangeText={setPostalCode} style={styles.input} keyboardType="numeric" />

            <View style={styles.modalActionsRow}>
              <TouchableOpacity onPress={() => { setIsDefault((v) => !v); }} style={[styles.defaultToggle, isDefault && styles.defaultToggleActive]}>
                <Feather name={isDefault ? "check-circle" : "circle"} size={18} color={isDefault ? AppColors.text.inverse : AppColors.text.primary} />
                <Text style={styles.defaultToggleLabel}> Use as default</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.modalBtnsRow}>
              <TouchableOpacity onPress={() => { setModalVisible(false); clearForm(); }} style={styles.cancelBtn}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={saveForm} style={styles.saveBtn}>
                <Text style={styles.saveText}>Save</Text>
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
  header: {
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: { fontSize: 22, fontWeight: "800", color: AppColors.text.primary },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: AppColors.primary[700],
    alignItems: "center",
    justifyContent: "center",
  },
  scroll: { padding: 16 },
  emptyWrap: { padding: 40, alignItems: "center" },
  emptyText: { color: AppColors.text.secondary },
  card: {
    flexDirection: "row",
    padding: 12,
    backgroundColor: AppColors.background.primary,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: AppColors.gray[100],
    alignItems: "center",
  },
  rowTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  name: { fontWeight: "800", fontSize: 15, color: AppColors.text.primary },
  addressText: { color: AppColors.text.secondary, marginTop: 4, fontSize: 13 },
  actions: { marginLeft: 12, alignItems: "flex-end", justifyContent: "space-between", height: 80 },
  iconBtn: { padding: 6 },
  setDefault: { color: AppColors.primary[700], fontWeight: "700", fontSize: 12 },
  defaultBadge: { backgroundColor: AppColors.primary[700], paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  defaultText: { color: AppColors.text.inverse, fontSize: 11, fontWeight: "700" },

  modalBackdrop: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.35)" },
  modalCard: {
    backgroundColor: AppColors.background.primary,
    padding: 16,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.gray[100],
  },
  modalTitle: { fontSize: 16, fontWeight: "800", color: AppColors.text.primary, marginBottom: 12 },
  input: {
    backgroundColor: AppColors.background.secondary,
    padding: 10,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: AppColors.gray[50],
    color: AppColors.text.primary,
  },
  modalActionsRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginVertical: 8 },
  defaultToggle: { flexDirection: "row", alignItems: "center" },
  defaultToggleActive: { /* noop - kept for future styling */ },
  defaultToggleLabel: { color: AppColors.text.primary, fontWeight: "700", marginLeft: 8 },

  modalBtnsRow: { flexDirection: "row", justifyContent: "flex-end", marginTop: 8 },
  cancelBtn: { paddingVertical: 12, paddingHorizontal: 16, marginRight: 8 },
  cancelText: { color: AppColors.text.secondary },
  saveBtn: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: AppColors.primary[700],
    borderRadius: 10,
    ...Platform.select({ android: { elevation: 2 }, ios: { shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 2 } }),
  },
  leftHeader: {
    flexDirection: "row",
    alignItems: "center",
  },

  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },


  saveText: { color: AppColors.text.inverse, fontWeight: "800" },
});
