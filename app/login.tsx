import AppColors from "@/constants/Colors";
import { Feather, MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Stack } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  ImageBackground,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  StatusBar,
  Keyboard,
  ScrollView,
  SafeAreaView,
  KeyboardAvoidingView,
} from "react-native";
import { useAuth } from "@/context/AuthContext";

const BACKGROUND = require("../assets/images/saree7.png");

export default function LoginScreen() {
  const router = useRouter();
  const { login, isAuthenticated } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const passwordRef = useRef<TextInput | null>(null);
  const lift = useRef(new Animated.Value(0)).current;

  // Animate card on keyboard show/hide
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

  // Navigate to tabs after login
  useEffect(() => {
    if (isAuthenticated) router.replace("/(tabs)");
  }, [isAuthenticated, router]);

  const onSubmit = async () => {
    setErr(null);
    if (!email || !password) {
      setErr("Please enter email and password.");
      return;
    }
    setLoading(true);
    const res = await login(email.trim(), password);
    console.log("Login result:", res);
    setLoading(false);
    if (res && res.ok) {
      // success - navigation handled by useEffect
    }
    if (!res.ok) setErr(res.error ?? "Login failed");
  };

  const onSocial = (provider: string) => {
    setErr(`${provider} sign in is a demo (not configured).`);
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
                <Text style={styles.headline}>Find your perfect saree</Text>
                <Text style={styles.sub}>Sign in to continue shopping</Text>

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
                    returnKeyType="next"
                    onSubmitEditing={() => passwordRef.current?.focus()}
                    blurOnSubmit={false}
                  />
                </View>

                {/* Password */}
                <View style={styles.inputRow}>
                  <MaterialIcons name="lock-outline" size={18} color={AppColors.gray[500]} style={styles.inputIcon} />
                  <TextInput
                    ref={passwordRef}
                    placeholder="Password"
                    placeholderTextColor={AppColors.gray[400]}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    style={styles.input}
                    returnKeyType="done"
                    onSubmitEditing={onSubmit}
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword((s) => !s)}
                    style={styles.eyeBtn}
                    activeOpacity={0.7}
                  >
                    <Feather name={showPassword ? "eye" : "eye-off"} size={16} color={AppColors.gray[600]} />
                  </TouchableOpacity>
                </View>

                {err && <Text style={styles.error}>{err}</Text>}

                <TouchableOpacity style={styles.cta} onPress={onSubmit} disabled={loading} activeOpacity={0.85}>
                  {loading ? (
                    <ActivityIndicator color={AppColors.text.inverse} />
                  ) : (
                    <Text style={styles.ctaText}>Log in</Text>
                  )}
                </TouchableOpacity>

                {/* OR divider */}
                <View style={styles.orRow}>
                  <View style={styles.orLine} />
                  <Text style={styles.orText}>OR</Text>
                  <View style={styles.orLine} />
                </View>

                {/* Social */}
                <View style={styles.socialRow}>
                  <TouchableOpacity style={styles.socialBtn} onPress={() => onSocial("Google")}>
                    <Feather name="user" size={18} color={AppColors.primary[700]} />
                    <Text style={styles.socialText}>Google</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.socialBtn} onPress={() => onSocial("Phone")}>
                    <Feather name="phone" size={18} color={AppColors.primary[700]} />
                    <Text style={styles.socialText}>Phone</Text>
                  </TouchableOpacity>
                </View>

                {/* Signup */}
                <View style={styles.bottomRow}>
                  <Text style={styles.bottomText}>Don't have an account?</Text>
                  <TouchableOpacity onPress={() => router.push("/signup")}>
                    <Text style={styles.bottomLink}> Register</Text>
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
  bg: { flex: 1, width: "100%", height: "100%" },
  dim: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.45)" },
  safe: { flex: 1 },
  scrollContent: { flexGrow: 1, justifyContent: "center", paddingHorizontal: 20, paddingVertical: 20 },
  card: {
    backgroundColor: "rgba(255,255,255,0.94)",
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
  sub: { fontSize: 13, color: AppColors.text.secondary, textAlign: "center", marginBottom: 18 },
  inputRow: { flexDirection: "row", alignItems: "center", marginBottom: 12, position: "relative" },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, height: 48, borderRadius: 12, paddingHorizontal: 12, backgroundColor: "rgba(250,250,250,1)", borderWidth: 1, borderColor: AppColors.gray[200], color: AppColors.text.primary },
  eyeBtn: { position: "absolute", right: 10, padding: 6 },
  error: { color: AppColors.error, textAlign: "center", marginBottom: 8 },
  cta: { height: 52, borderRadius: 12, backgroundColor: AppColors.primary[600], alignItems: "center", justifyContent: "center", marginTop: 6 },
  ctaText: { color: AppColors.text.inverse, fontWeight: "800", fontSize: 16 },
  orRow: { flexDirection: "row", alignItems: "center", marginVertical: 14 },
  orLine: { flex: 1, height: 1, backgroundColor: AppColors.gray[200] },
  orText: { marginHorizontal: 10, color: AppColors.text.secondary, fontWeight: "700" },
  socialRow: { flexDirection: "row", justifyContent: "space-between" },
  socialBtn: { flexDirection: "row", alignItems: "center", borderRadius: 10, paddingVertical: 10, paddingHorizontal: 14, backgroundColor: "rgba(255,255,255,0.98)", borderWidth: 1, borderColor: AppColors.gray[200], flex: 1, justifyContent: "center", marginHorizontal: 4 },
  socialText: { marginLeft: 8, color: AppColors.text.primary, fontWeight: "700" },
  bottomRow: { flexDirection: "row", justifyContent: "center", marginTop: 14 },
  bottomText: { color: AppColors.text.secondary },
  bottomLink: { color: AppColors.primary[700], fontWeight: "800" },
});
