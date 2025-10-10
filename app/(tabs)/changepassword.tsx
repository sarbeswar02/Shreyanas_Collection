import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  Keyboard,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AppColors from "@/constants/Colors";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";

export default function ChangePasswordScreen() {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const onSubmit = () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert("Error", "Please fill all fields");
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert("Error", "New password and confirm password do not match");
      return;
    }
    // TODO: Add API call to change password
    Alert.alert("Success", "Password changed successfully");
    router.back();
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.push("/profile")}
          style={styles.backIcon}
          activeOpacity={0.7}
        >
          <Feather name="arrow-left" size={24} color={AppColors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>Change Password</Text>
      </View>

      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.content}>
            <View style={styles.card}>
              <Text style={styles.label}>Current Password</Text>
              <View style={styles.inputRow}>
                <Feather name="lock" size={18} style={styles.inputIcon} />
                <TextInput
                  placeholder="Enter current password"
                  placeholderTextColor={AppColors.gray[400]}
                  value={currentPassword}
                  onChangeText={setCurrentPassword}
                  secureTextEntry
                  style={styles.input}
                  returnKeyType="next"
                />
              </View>

              <Text style={styles.label}>New Password</Text>
              <View style={styles.inputRow}>
                <Feather name="lock" size={18} style={styles.inputIcon} />
                <TextInput
                  placeholder="Enter new password"
                  placeholderTextColor={AppColors.gray[400]}
                  value={newPassword}
                  onChangeText={setNewPassword}
                  secureTextEntry
                  style={styles.input}
                  returnKeyType="next"
                />
              </View>

              <Text style={styles.label}>Confirm Password</Text>
              <View style={styles.inputRow}>
                <Feather name="lock" size={18} style={styles.inputIcon} />
                <TextInput
                  placeholder="Re-enter new password"
                  placeholderTextColor={AppColors.gray[400]}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry
                  style={styles.input}
                  returnKeyType="done"
                />
              </View>

              <TouchableOpacity style={styles.cta} onPress={onSubmit} activeOpacity={0.9}>
                <Text style={styles.ctaText}>Save Changes</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cancel}
                onPress={() => router.push("/profile")}
                activeOpacity={0.8}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background.secondary, padding: 16 },

  header: { flexDirection: "row", alignItems: "center", marginBottom: 24 },
  backIcon: { marginRight: 12, padding: 4 },
  title: { fontSize: 22, fontWeight: "800", color: AppColors.text.primary },

  container: { flex: 1 },
  content: { flex: 1, alignItems: "center" },
  card: {
    width: "100%",
    backgroundColor: AppColors.background.primary,
    borderRadius: 16,
    padding: 18,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 18,
    elevation: 8,
  },

  label: { width: "100%", color: AppColors.text.secondary, alignSelf: "flex-start", marginBottom: 6 },
  inputRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: AppColors.background.tertiary,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: AppColors.gray[200],
  },
  inputIcon: { marginRight: 10, color: AppColors.primary[600] },
  input: { flex: 1, fontSize: 15, color: AppColors.text.primary },

  cta: {
    width: "100%",
    marginTop: 12,
    borderRadius: 12,
    backgroundColor: AppColors.primary[600],
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
  },
  ctaText: { color: AppColors.text.inverse, fontWeight: "800", fontSize: 16 },

  cancel: { marginTop: 12, paddingVertical: 12 },
  cancelText: { color: AppColors.text.secondary },
});