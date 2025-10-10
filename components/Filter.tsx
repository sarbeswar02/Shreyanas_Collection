import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Dimensions,
} from "react-native";
import AppColors from "@/constants/Colors";

const { width } = Dimensions.get("window");

export type FilterModel = {
  minPrice?: number | null;
  maxPrice?: number | null;
  colors?: string[]; // color hex strings
  sort?: "lowToHigh" | "highToLow" | null;
};

type Props = {
  visible: boolean;
  onClose: () => void;
  onApply: (filters: FilterModel) => void;
  initial?: FilterModel;
  availableColors?: string[]; // optional palette to show
};

export default function FilterComponent({ visible, onClose, onApply, initial, availableColors = ["#F44336", "#E91E63", "#9C27B0", "#3F51B5", "#03A9F4", "#4CAF50", "#FF9800", "#795548"] }: Props) {
  const [minPrice, setMinPrice] = useState<string>("");
  const [maxPrice, setMaxPrice] = useState<string>("");
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [sort, setSort] = useState<"lowToHigh" | "highToLow" | null>(null);

  useEffect(() => {
    // initialize from props when modal opens
    if (visible) {
      setMinPrice(initial?.minPrice != null ? String(initial.minPrice) : "");
      setMaxPrice(initial?.maxPrice != null ? String(initial.maxPrice) : "");
      setSelectedColors(initial?.colors ? [...initial.colors] : []);
      setSort(initial?.sort ?? null);
    }
  }, [visible, initial]);

  const toggleColor = (c: string) => {
    if (selectedColors.includes(c)) setSelectedColors((s) => s.filter((x) => x !== c));
    else setSelectedColors((s) => [...s, c]);
  };

  const handleApply = () => {
    const payload: FilterModel = {
      minPrice: minPrice === "" ? null : Number(minPrice),
      maxPrice: maxPrice === "" ? null : Number(maxPrice),
      colors: selectedColors,
      sort,
    };
    onApply(payload);
    onClose();
  };

  const handleReset = () => {
    setMinPrice("");
    setMaxPrice("");
    setSelectedColors([]);
    setSort(null);
  };

  return (
    <Modal animationType="slide" visible={visible} transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.headerRow}>
            <Text style={styles.header}>Filters</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeText}>Close</Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
            {/* Price range */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Price range</Text>
              <View style={styles.rangeRow}>
                <TextInput
                  keyboardType="numeric"
                  placeholder="Min"
                  placeholderTextColor={AppColors.text.tertiary}
                  style={styles.rangeInput}
                  value={minPrice}
                  onChangeText={setMinPrice}
                />
                <Text style={styles.to}>to</Text>
                <TextInput
                  keyboardType="numeric"
                  placeholder="Max"
                  placeholderTextColor={AppColors.text.tertiary}
                  style={styles.rangeInput}
                  value={maxPrice}
                  onChangeText={setMaxPrice}
                />
              </View>
              <Text style={styles.hint}>Leave empty for no limit</Text>
            </View>

            {/* Colours */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Colours</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>
                {availableColors.map((c) => {
                  const selected = selectedColors.includes(c);
                  return (
                    <TouchableOpacity
                      key={c}
                      onPress={() => toggleColor(c)}
                      style={[styles.colorSwatch, { backgroundColor: c, borderWidth: selected ? 3 : 1, borderColor: selected ? AppColors.primary[600] : "#ccc" }]}
                    />
                  );
                })}
              </ScrollView>
            </View>

            {/* Sort */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Sort</Text>
              <View style={styles.sortRow}>
                <TouchableOpacity style={[styles.sortChip, sort === "lowToHigh" && styles.sortChipActive]} onPress={() => setSort("lowToHigh")}>
                  <Text style={[styles.sortChipText, sort === "lowToHigh" && { color: "#fff" }]}>Price: Low → High</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.sortChip, sort === "highToLow" && styles.sortChipActive]} onPress={() => setSort("highToLow")}>
                  <Text style={[styles.sortChipText, sort === "highToLow" && { color: "#fff" }]}>Price: High → Low</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Actions */}
            <View style={styles.actionsRow}>
              <TouchableOpacity style={styles.resetBtn} onPress={handleReset}>
                <Text style={styles.resetText}>Reset</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.applyBtn} onPress={handleApply}>
                <Text style={styles.applyText}>Apply</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.35)", justifyContent: "flex-end" },
  sheet: { backgroundColor: AppColors.background.primary, borderTopLeftRadius: 16, borderTopRightRadius: 16, padding: 16, maxHeight: "85%" },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  header: { fontSize: 18, fontWeight: "700", color: AppColors.text.primary },
  closeBtn: { padding: 6 },
  closeText: { color: AppColors.text.secondary },
  section: { marginTop: 12 },
  sectionTitle: { fontSize: 14, fontWeight: "700", color: AppColors.text.primary },
  rangeRow: { flexDirection: "row", alignItems: "center", marginTop: 8 },
  rangeInput: { flex: 1, height: 44, borderRadius: 8, borderWidth: 1, borderColor: AppColors.gray[200], paddingHorizontal: 12, backgroundColor: AppColors.background.secondary, color: AppColors.text.primary },
  to: { marginHorizontal: 8, color: AppColors.text.secondary },
  hint: { marginTop: 6, color: AppColors.text.secondary, fontSize: 12 },
  colorSwatch: { width: 40, height: 40, borderRadius: 20, marginRight: 10 },
  sortRow: { flexDirection: "row", gap: 8, marginTop: 8 },
  sortChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: AppColors.gray[200], backgroundColor: AppColors.background.secondary },
  sortChipActive: { backgroundColor: AppColors.primary[600], borderColor: AppColors.primary[600] },
  sortChipText: { color: AppColors.text.primary, fontWeight: "700" },
  actionsRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 16 },
  resetBtn: { flex: 1, borderWidth: 1, borderColor: AppColors.gray[200], paddingVertical: 10, borderRadius: 8, alignItems: "center", marginRight: 8 },
  applyBtn: { flex: 1, backgroundColor: AppColors.primary[600], paddingVertical: 10, borderRadius: 8, alignItems: "center" },
  resetText: { color: AppColors.text.primary, fontWeight: "700" },
  applyText: { color: "#fff", fontWeight: "700" },
});
