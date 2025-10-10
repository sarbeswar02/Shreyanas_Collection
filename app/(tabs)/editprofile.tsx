import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Image,
  Alert,
  Platform,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import AppColors from "@/constants/Colors";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";

export default function EditProfileScreen() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [avatar, setAvatar] = useState<string | null>(null);
  const [loadingImagePerm, setLoadingImagePerm] = useState(false);

  useEffect(() => {
    (async () => {
      if (Platform.OS !== "web") {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== "granted") {
          Alert.alert(
            "Permissions needed",
            "We need permission to access your photos to update your avatar."
          );
        }
      }
    })();
  }, []);

  const pickImage = async () => {
    try {
      setLoadingImagePerm(true);
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setAvatar(result.assets[0].uri);
      }
    } catch (err) {
      console.warn(err);
      Alert.alert("Error", "Could not select image");
    } finally {
      setLoadingImagePerm(false);
    }
  };

  const goBack = () => router.back();

  const validateEmail = (e: string) => {
    const re = /^(([^<>()\[\]\\.,;:\s@\"]+(\.[^<>()\[\]\\.,;:\s@\"]+)*)|(\".+\"))@(([^<>()[\]\\.,;:\s@\"]+\.)+[^<>()[\]\\.,;:\s@\"]{2,})$/i;
    return re.test(String(e).toLowerCase());
  };

  const onSave = () => {
    if (!name.trim() || !email.trim()) {
      Alert.alert("Error", "Please fill all fields");
      return;
    }
    if (!validateEmail(email)) {
      Alert.alert("Invalid email", "Please enter a valid email address");
      return;
    }
    // TODO: call your API to save the profile
    Alert.alert("Success", "Profile updated successfully");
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
        <Text style={styles.title}>Edit Profile</Text>
      </View>

      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.content}>
            <View style={styles.card}>
              <TouchableOpacity style={styles.avatarWrap} onPress={pickImage} activeOpacity={0.8}>
                {avatar ? (
                  <Image source={{ uri: avatar }} style={styles.avatar} />
                ) : (
                  <View style={styles.placeholder}> 
                    <Feather name="user" size={40} color={AppColors.primary[600]} />
                    <Text style={styles.placeholderText}>Add Photo</Text>
                  </View>
                )}

                <View style={styles.avatarEdit}>
                  <Feather name="camera" size={14} color={AppColors.text.inverse} />
                </View>
              </TouchableOpacity>

              <Text style={styles.label}>Full name</Text>
              <View style={styles.inputRow}>
                <Feather name="user" size={18} style={styles.inputIcon} />
                <TextInput
                  placeholder="Your full name"
                  placeholderTextColor={AppColors.gray[400]}
                  value={name}
                  onChangeText={setName}
                  style={styles.input}
                  returnKeyType="next"
                />
              </View>

              <Text style={[styles.label, { marginTop: 8 }]}>Email</Text>
              <View style={styles.inputRow}>
                <Feather name="mail" size={18} style={styles.inputIcon} />
                <TextInput
                  placeholder="you@example.com"
                  placeholderTextColor={AppColors.gray[400]}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  style={styles.input}
                  returnKeyType="done"
                />
              </View>

              <TouchableOpacity style={styles.cta} onPress={onSave} activeOpacity={0.9}>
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

  avatarWrap: {
    width: 112,
    height: 112,
    borderRadius: 18,
    overflow: "hidden",
    marginBottom: 14,
    backgroundColor: AppColors.gray[50],
    alignItems: "center",
    justifyContent: "center",
  },
  avatar: { width: "100%", height: "100%" },
  placeholder: { alignItems: "center" },
  placeholderText: { marginTop: 6, color: AppColors.gray[500], fontSize: 12 },
  avatarEdit: {
    position: "absolute",
    bottom: 6,
    right: 6,
    backgroundColor: AppColors.primary[600],
    width: 30,
    height: 30,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: AppColors.background.primary,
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