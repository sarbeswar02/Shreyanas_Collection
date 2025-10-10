// app/components/SortComponent.tsx
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import AppColors from "@/constants/Colors";

export type SortOption = "default" | "hot" | "new" | "lowToHigh" | "highToLow";

type Props = {
  visible: boolean;
  onClose: () => void;
  onSelect: (option: SortOption) => void;
  initial?: SortOption;
};

export default function SortComponent({
  visible,
  onClose,
  onSelect,
  initial = "default",
}: Props) {
  const [selected, setSelected] = useState<SortOption>(initial);

  useEffect(() => {
    if (visible) setSelected(initial);
  }, [visible, initial]);

  const options: { key: SortOption; label: string }[] = [
    { key: "default", label: "Default" },
    { key: "hot", label: "Hot" },
    { key: "new", label: "New" },
    { key: "lowToHigh", label: "Price: Low → High" },
    { key: "highToLow", label: "Price: High → Low" },
  ];

  const handleSelect = (key: SortOption) => {
    setSelected(key);
    onSelect(key);
    onClose();
  };

  return (
    <Modal animationType="slide" visible={visible} transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.headerRow}>
            <Text style={styles.header}>Sort By</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeText}>Close</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 40 }}
          >
            {options.map((o) => (
              <TouchableOpacity
                key={o.key}
                style={[styles.option, selected === o.key && styles.optionSelected]}
                onPress={() => handleSelect(o.key)}
              >
                <Text style={[styles.optionText, selected === o.key && { color: "#fff" }]}>
                  {o.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.35)", justifyContent: "flex-end" },
  sheet: {
    backgroundColor: AppColors.background.primary,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 16,
    maxHeight: "50%",
  },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  header: { fontSize: 18, fontWeight: "700", color: AppColors.text.primary },
  closeBtn: { padding: 6 },
  closeText: { color: AppColors.text.secondary },
  option: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    marginTop: 8,
    backgroundColor: AppColors.background.secondary,
  },
  optionSelected: {
    backgroundColor: AppColors.primary[600],
  },
  optionText: {
    fontWeight: "700",
    color: AppColors.text.primary,
  },
});
