import React, { useState } from "react";
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, FlatList, Platform, Alert, StatusBar, Modal, TextInput, ScrollView } from "react-native";
import AppColors from "@/constants/Colors";
import { Feather, MaterialIcons, Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

type PaymentMethod = {
  id: string;
  type: "Card" | "UPI" | "Debit Card";
  label: string;
  expiry?: string;
  isDefault?: boolean;
};

export default function PaymentsScreen() {
  const router = useRouter();
  const [methods, setMethods] = useState<PaymentMethod[]>([
    { id: "1", type: "Card", label: "Visa **** 1234", expiry: "12/25", isDefault: true },
    { id: "2", type: "UPI", label: "user@upi" },
  ]);

  const [modalVisible, setModalVisible] = useState(false);
  const [type, setType] = useState<PaymentMethod['type']>("Card");
  const [label, setLabel] = useState("");
  const [expiry, setExpiry] = useState("");
  const [isDefault, setIsDefault] = useState(false);

  function openAdd() {
    setType("Card");
    setLabel("");
    setExpiry("");
    setIsDefault(false);
    setModalVisible(true);
  }

  function saveMethod() {
    if (!label.trim()) {
      Alert.alert("Missing field", "Please provide a card or UPI label.");
      return;
    }

    const newMethod: PaymentMethod = {
      id: Math.random().toString(36).slice(2, 9),
      type,
      label,
      expiry: type === "Card" || type === "Debit Card" ? expiry || undefined : undefined,
      isDefault: !!isDefault,
    };

    const final = isDefault
      ? methods.map(m => ({ ...m, isDefault: false })).concat({ ...newMethod, isDefault: true })
      : methods.concat({ ...newMethod, isDefault: false });
    setMethods(final);
    setModalVisible(false);
  }

  function setAsDefault(id: string) {
    setMethods(methods.map(m => ({ ...m, isDefault: m.id === id })));
  }

  function deleteMethod(id: string) {
    Alert.alert("Delete Payment Method", "Are you sure you want to remove this method?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => setMethods(methods.filter(m => m.id !== id)) },
    ]);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={AppColors.background.secondary} />

      <View style={styles.header}>
         <TouchableOpacity
                    onPress={() => router.push("/profile")}
                    style={styles.backBtn}
                    activeOpacity={0.7}
                  >
          <Ionicons name="arrow-back" size={24} color={AppColors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>Payment Methods</Text>
        <TouchableOpacity style={styles.addBtn} onPress={openAdd} activeOpacity={0.8}>
          <Feather name="plus" size={18} color={AppColors.text.inverse} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={methods}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={{ flex: 1 }}>
              <View style={styles.rowTop}>
                <Text style={styles.label}>{item.label}</Text>
                {item.isDefault && <View style={styles.defaultBadge}><Text style={styles.defaultText}>Default</Text></View>}
              </View>
              <Text style={styles.type}>{item.type}{item.expiry ? ` • Expires ${item.expiry}` : ''}</Text>
            </View>

            <View style={styles.actions}>
              {!item.isDefault && (
                <TouchableOpacity onPress={() => setAsDefault(item.id)} style={styles.iconBtn}>
                  <Text style={styles.setDefault}>Set Default</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity onPress={() => deleteMethod(item.id)} style={styles.iconBtn}>
                <MaterialIcons name="delete-outline" size={18} color={AppColors.error} />
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      {/* Add Payment Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView>
              <Text style={styles.modalTitle}>Add Payment Method</Text>

              <Text style={styles.labelInput}>Type</Text>
              <View style={styles.typeRow}>
                {['Card', 'Debit Card', 'UPI'].map(t => (
                  <TouchableOpacity key={t} style={[styles.typeBtn, type === t && { backgroundColor: AppColors.primary[700] }]} onPress={() => setType(t as PaymentMethod['type'])}>
                    <Text style={[styles.typeBtnText, type === t && { color: AppColors.text.inverse }]}>{t}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.labelInput}>Label</Text>
              <TextInput style={styles.input} value={label} onChangeText={setLabel} placeholder="Card / UPI name" />

              {(type === 'Card' || type === 'Debit Card') && (
                <>
                  <Text style={styles.labelInput}>Expiry</Text>
                  <TextInput style={styles.input} value={expiry} onChangeText={setExpiry} placeholder="MM/YY" />
                </>
              )}

              <View style={{ marginTop: 16 }}>
                <TouchableOpacity style={styles.saveBtn} onPress={saveMethod}>
                  <Text style={styles.saveText}>Save</Text>
                </TouchableOpacity>

                <TouchableOpacity style={[styles.saveBtn, { backgroundColor: AppColors.gray[300], marginTop: 8 }]} onPress={() => setModalVisible(false)}>
                  <Text style={[styles.saveText, { color: AppColors.text.primary }]}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background.secondary },
  header: {
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
    paddingHorizontal: 16,
    paddingBottom: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: AppColors.background.secondary,
  },
  backBtn: { padding: 4 },
  title: { fontSize: 22, fontWeight: "800", color: AppColors.text.primary, flex: 1 },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: AppColors.primary[700],
    alignItems: "center",
    justifyContent: "center",
  },
  list: { padding: 16 },
  card: {
    flexDirection: "row",
    padding: 16,
    backgroundColor: AppColors.background.primary,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: AppColors.gray[100],
    alignItems: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
  },
  rowTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  label: { fontWeight: "700", fontSize: 16, color: AppColors.text.primary },
  type: { fontSize: 14, color: AppColors.text.secondary, marginTop: 4 },
  actions: { flexDirection: "row", alignItems: "center" },
  iconBtn: { marginLeft: 12 },
  setDefault: { color: AppColors.primary[700], fontWeight: "700", fontSize: 12 },
  defaultBadge: { backgroundColor: AppColors.primary[700], paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  defaultText: { color: AppColors.text.inverse, fontSize: 11, fontWeight: "700" },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', padding: 16 },
  modalContent: { backgroundColor: AppColors.background.primary, borderRadius: 12, padding: 16 },
  modalTitle: { fontSize: 18, fontWeight: '800', marginBottom: 16, color: AppColors.text.primary },
  labelInput: { fontSize: 14, fontWeight: '700', marginTop: 12, color: AppColors.text.primary },
  input: { borderWidth: 1, borderColor: AppColors.gray[200], borderRadius: 8, padding: 10, marginTop: 6, color: AppColors.text.primary },
  typeRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  typeBtn: { flex: 1, padding: 10, borderRadius: 8, borderWidth: 1, borderColor: AppColors.gray[200], marginHorizontal: 4, alignItems: 'center' },
  typeBtnText: { color: AppColors.text.primary, fontWeight: '700' },
  saveBtn: { backgroundColor: AppColors.primary[700], padding: 12, borderRadius: 10, alignItems: 'center' },
  saveText: { color: AppColors.text.inverse, fontWeight: '800', fontSize: 16 },
});