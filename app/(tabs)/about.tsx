// app/tabs/profile/about.tsx
import React from "react";
import { View, StyleSheet, ScrollView, TouchableOpacity, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import AppColors from "@/constants/Colors";

export default function AboutUsScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.push("/profile")}
          style={styles.backBtn}
          activeOpacity={0.7}
        >
          <Feather name="arrow-left" size={28} color={"#000"} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>About Shreyanas</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Our Story */}
        <View style={styles.section}>
          <View style={styles.titleContainer}>
            <Text style={styles.title}>Our Story</Text>
          </View>
          <Text style={styles.body}>
            <Text style={styles.highlight}>Shreyanas Collection</Text> is your trusted destination 
            for authentic and elegant sarees. Our mission is to merge timeless tradition with 
            modern designs, offering a curated collection of <Text style={styles.highlight}>Silk, Cotton, Banarasi, and Chiffon sarees</Text>.
          </Text>
        </View>

        {/* Craftsmanship & Quality */}
        <View style={styles.section}>
          <View style={styles.titleContainer}>
            <Text style={styles.title}>Craftsmanship & Quality</Text>
          </View>
          <Text style={styles.body}>
            We work directly with artisans and weavers to ensure 
            the finest quality while supporting traditional craftsmanship. Each saree tells a story — 
            woven with <Text style={styles.highlight}>love, culture, and heritage</Text>.
          </Text>
        </View>

        {/* Why Choose Us */}
        <View style={styles.section}>
          <View style={styles.titleContainer}>
            <Text style={styles.title}>Why Choose Us</Text>
          </View>
          <View style={styles.bulletContainer}>
            <Text style={styles.bullet}>
              <Text style={styles.bulletDot}>• </Text>
              Directly sourced from skilled artisans for authentic craftsmanship.
            </Text>
            <Text style={styles.bullet}>
              <Text style={styles.bulletDot}>• </Text>
              Premium quality fabrics including Silk, Cotton, and Chiffon.
            </Text>
            <Text style={styles.bullet}>
              <Text style={styles.bulletDot}>• </Text>
              Modern designs fused with traditional elegance.
            </Text>
            <Text style={styles.bullet}>
              <Text style={styles.bulletDot}>• </Text>
              Customer-first approach with attention to detail and service.
            </Text>
          </View>
        </View>

        {/* Our Commitment */}
        <View style={styles.section}>
          <View style={styles.titleContainer}>
            <Text style={styles.title}>Our Commitment</Text>
          </View>
          <Text style={styles.body}>
            Thank you for being part of our journey. We hope you enjoy wearing our sarees as much 
            as we enjoy bringing them to you. Your satisfaction and trust are our highest priorities.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background.secondary },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: AppColors.background.primary,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },

  backBtn: { padding: 6 },

  headerTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#000", 
    marginLeft: 16,
  },

  scrollContent: {
    padding: 20,
  },

  section: {
    marginBottom: 24,
    backgroundColor: AppColors.background.primary,
    borderRadius: 16,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },

  titleContainer: {
    backgroundColor: AppColors.primary[50],
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignSelf: "flex-start",
    marginBottom: 12,
  },

  title: {
    fontSize: 22,
    fontWeight: "700",
    color: AppColors.primary[700],
  },

  body: {
    fontSize: 16,
    lineHeight: 28,
    color: AppColors.text.secondary,
  },

  bold: {
    fontWeight: "700",
    color: AppColors.primary[700],
  },

  highlight: {
    fontWeight: "600",
    color: AppColors.accent[500],
  },

  bulletContainer: {
    marginTop: 8,
  },

  bullet: {
    fontSize: 16,
    lineHeight: 26,
    color: AppColors.text.secondary,
    marginBottom: 12,
  },

  bulletDot: {
    color: AppColors.accent[500],
    fontWeight: "700",
  },
});
