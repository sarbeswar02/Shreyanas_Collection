import React from "react";
import { TouchableOpacity, Text, StyleSheet, ViewStyle, TextStyle } from "react-native";
import AppColors from "@/constants/Colors";

type Props = {
  label: string;
  onPress?: () => void;
  active?: boolean;
};

export default function CategoryPill({ label, onPress, active = false }: Props) {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      style={[styles.pill, active ? styles.pillActive : undefined]}
    >
      <Text style={[styles.label, active ? styles.labelActive : undefined]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create<{
  pill: ViewStyle;
  pillActive: ViewStyle;
  label: TextStyle;
  labelActive: TextStyle;
}>({
  pill: {
    backgroundColor: AppColors.background.primary,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: AppColors.gray[200],
  },
  pillActive: {
    backgroundColor: AppColors.primary[50],
    borderColor: AppColors.primary[300],
  },
  label: {
    fontSize: 13,
    color: AppColors.text.primary,
  },
  labelActive: {
    color: AppColors.primary[600],
    fontWeight: "700",
  },
});
