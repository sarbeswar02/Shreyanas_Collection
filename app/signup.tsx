// app/signup.tsx
import AppColors from "@/constants/Colors";
import { Stack, useRouter } from "expo-router";
import React, { useRef, useState, useEffect } from "react";
import {
  ActivityIndicator,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Animated,
  ScrollView,
  StatusBar,
  Keyboard,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../context/AuthContext";
import { Feather, MaterialIcons } from "@expo/vector-icons";

const BACKGROUND = require("../assets/images/saree8.png");

export default function SignupScreen() {
  const router = useRouter();
  const { signup, isAuthenticated } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [nameError, setNameError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [confirmError, setConfirmError] = useState<string | null>(null);

  const lift = useRef(new Animated.Value(0)).current;

  // Keyboard animation
  useEffect(() => {
    const showSub = Keyboard.addListener("keyboardDidShow", (e) => {
      Animated.spring(lift, {
        toValue: -e.endCoordinates.height / 2 + 20,
        useNativeDriver: true,
        bounciness: 8,
      }).start();
    });
    const hideSub = Keyboard.addListener("keyboardDidHide", () => {
      Animated.spring(lift, { toValue: 0, useNativeDriver: true, bounciness: 8 }).start();
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [lift]);

  // Navigate to home if authenticated
  useEffect(() => {
    if (isAuthenticated) router.replace("/(tabs)");
  }, [isAuthenticated, router]);

  // Validation helpers
  const validateEmail = (email: string) => /\S+@\S+\.\S+/.test(email);
  const validatePassword = (password: string) => password.length >= 8;

  // Real-time validation
  useEffect(() => {
    setNameError(name.trim() ? null : "Name is required.");
  }, [name]);

  useEffect(() => {
    if (!email.trim()) setEmailError("Email is required.");
    else if (!validateEmail(email)) setEmailError("Invalid email address.");
    else setEmailError(null);
  }, [email]);

  useEffect(() => {
    if (!password) setPasswordError("Password is required.");
    else if (!validatePassword(password)) setPasswordError("Password must be at least 8 characters.");
    else setPasswordError(null);
  }, [password]);

  useEffect(() => {
    if (!confirmPassword) setConfirmError("Please confirm password.");
    else if (confirmPassword !== password) setConfirmError("Passwords do not match.");
    else setConfirmError(null);
  }, [confirmPassword, password]);

  const onSubmit = async () => {
    if (nameError || emailError || passwordError || confirmError) return;

    setLoading(true);
    try {
      const res = await signup(name.trim(), email.trim(), password);
      if (!res.ok) Alert.alert("Error", res.error ?? "Signup failed");
      else router.replace("/(tabs)");
    } catch {
      Alert.alert("Error", "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <ImageBackground source={BACKGROUND} style={styles.bg} resizeMode="cover">
        <View style={styles.dim} />
        <SafeAreaView style={styles.safe}>
          <KeyboardAvoidingView
            style={styles.flex}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
          >
            <ScrollView
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <Animated.View style={[styles.card, { transform: [{ translateY: lift }] }]}>
                <Text style={styles.brand}>Shreyanas</Text>
                <Text style={styles.headline}>Create your account</Text>
                <Text style={styles.sub}>Join our family — find exclusive sarees</Text>

                {/* Name */}
                <View style={styles.inputRow}>
                  <Feather name="user" size={18} color={AppColors.gray[500]} style={styles.inputIcon} />
                  <TextInput
                    placeholder="Full name"
                    placeholderTextColor={AppColors.gray[400]}
                    value={name}
                    onChangeText={setName}
                    style={styles.input}
                  />
                </View>
                {nameError && <Text style={styles.fieldError}>{nameError}</Text>}

                {/* Email */}
                <View style={styles.inputRow}>
                  <Feather name="mail" size={18} color={AppColors.gray[500]} style={styles.inputIcon} />
                  <TextInput
                    placeholder="Email address"
                    placeholderTextColor={AppColors.gray[400]}
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    style={styles.input}
                  />
                </View>
                {emailError && <Text style={styles.fieldError}>{emailError}</Text>}

                {/* Password */}
                <View style={styles.inputRow}>
                  <MaterialIcons name="lock-outline" size={18} color={AppColors.gray[500]} style={styles.inputIcon} />
                  <TextInput
                    placeholder="Password"
                    placeholderTextColor={AppColors.gray[400]}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    style={styles.input}
                  />
                  <TouchableOpacity onPress={() => setShowPassword((s) => !s)} style={styles.eyeBtn}>
                    <Feather name={showPassword ? "eye" : "eye-off"} size={16} color={AppColors.gray[600]} />
                  </TouchableOpacity>
                </View>
                {passwordError && <Text style={styles.fieldError}>{passwordError}</Text>}

                {/* Confirm Password */}
                <View style={styles.inputRow}>
                  <MaterialIcons name="lock-outline" size={18} color={AppColors.gray[500]} style={styles.inputIcon} />
                  <TextInput
                    placeholder="Confirm Password"
                    placeholderTextColor={AppColors.gray[400]}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry={!showConfirm}
                    style={styles.input}
                  />
                  <TouchableOpacity onPress={() => setShowConfirm((s) => !s)} style={styles.eyeBtn}>
                    <Feather name={showConfirm ? "eye" : "eye-off"} size={16} color={AppColors.gray[600]} />
                  </TouchableOpacity>
                </View>
                {confirmError && <Text style={styles.fieldError}>{confirmError}</Text>}

                <TouchableOpacity style={styles.cta} onPress={onSubmit} activeOpacity={0.85} disabled={loading}>
                  {loading ? <ActivityIndicator color={AppColors.text.inverse} /> : <Text style={styles.ctaText}>Create account</Text>}
                </TouchableOpacity>

                <View style={styles.bottomRow}>
                  <Text style={styles.bottomText}>Already have an account?</Text>
                  <TouchableOpacity onPress={() => router.push("/login")}>
                    <Text style={styles.bottomLink}> Sign in</Text>
                  </TouchableOpacity>
                </View>
              </Animated.View>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </ImageBackground>
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  bg: { flex: 1 },
  dim: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.45)" },
  safe: { flex: 1 },
  scrollContent: { flexGrow: 1, justifyContent: "center", paddingHorizontal: 20, paddingVertical: 20 },
  card: {
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 18,
    padding: 22,
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 20,
    elevation: 12,
  },
  brand: { fontSize: 20, fontWeight: "800", color: AppColors.primary[700], textAlign: "center" },
  headline: { fontSize: 18, fontWeight: "700", color: AppColors.text.primary, textAlign: "center", marginTop: 6 },
  sub: { fontSize: 13, color: AppColors.text.secondary, textAlign: "center", marginBottom: 12 },
  inputRow: { flexDirection: "row", alignItems: "center", marginBottom: 4, position: "relative" },
  inputIcon: { marginRight: 10 },
  input: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    paddingHorizontal: 12,
    backgroundColor: "rgba(250,250,250,1)",
    borderWidth: 1,
    borderColor: AppColors.gray[200],
    color: AppColors.text.primary,
  },
  eyeBtn: { position: "absolute", right: 10, padding: 6 },
  fieldError: { color: AppColors.error, fontSize: 12, marginBottom: 8 },
  cta: { height: 52, borderRadius: 12, backgroundColor: AppColors.primary[600], alignItems: "center", justifyContent: "center", marginTop: 4 },
  ctaText: { color: AppColors.text.inverse, fontWeight: "800", fontSize: 16 },
  bottomRow: { flexDirection: "row", justifyContent: "center", marginTop: 14 },
  bottomText: { color: AppColors.text.secondary },
  bottomLink: { color: AppColors.primary[700], fontWeight: "800" },
});
