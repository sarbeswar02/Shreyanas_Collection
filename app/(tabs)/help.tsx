// app/help.tsx
import React, { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View, Linking, Platform, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AppColors from "@/constants/Colors";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

const PHONE_NUMBER = "+911234567890"; 
const WHATSAPP_NUMBER = "+911234567890"; 

const FAQS = [
  { question: "How can I track my order?", answer: "You can track your order from the Orders section in your profile." },
  { question: "What is the return policy?", answer: "Returns are accepted within 7 days of delivery in original condition." },
  { question: "How can I change my password?", answer: "Go to Profile → Change Password to update your password." },
];

export default function HelpScreen() {
  const router = useRouter();
  const [expanded, setExpanded] = useState<number | null>(null);

  const callCustomerCare = () => Linking.openURL(`tel:${PHONE_NUMBER}`);

  const openWhatsApp = () => {
    const url = Platform.OS === "android"
      ? `whatsapp://send?phone=${WHATSAPP_NUMBER}`
      : `https://wa.me/${WHATSAPP_NUMBER.replace("+", "")}`;
    Linking.canOpenURL(url)
      .then((supported) => supported ? Linking.openURL(url) : alert("WhatsApp is not installed"))
      .catch(() => alert("Something went wrong"));
  };

  const toggleFAQ = (index: number) => setExpanded(expanded === index ? null : index);
  const goBack = () => router.back();

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.push("/profile")}
            style={styles.backIcon}
            activeOpacity={0.7}
          >
            <Feather name="arrow-left" size={24} color={AppColors.text.primary} />
          </TouchableOpacity>
          <Text style={styles.title}>Customer Support</Text>
        </View>

        {/* Contact */}
        <TouchableOpacity style={styles.row} onPress={callCustomerCare}>
          <Feather name="phone" size={24} color={AppColors.primary[700]} />
          <Text style={styles.rowText}>Call Us: {PHONE_NUMBER}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.row} onPress={openWhatsApp}>
          <MaterialCommunityIcons name="whatsapp" size={24} color="#25D366" />
          <Text style={styles.rowText}>WhatsApp: {WHATSAPP_NUMBER}</Text>
        </TouchableOpacity>

        <View style={styles.info}>
          <Text style={styles.infoText}>
            Our support team is available from 9 AM to 6 PM IST, Monday to Saturday.
          </Text>
        </View>

        {/* FAQs */}
        <Text style={[styles.title, { marginTop: 24 }]}>Frequently Asked Questions</Text>
        {FAQS.map((faq, idx) => (
          <View key={idx} style={styles.faqCard}>
            <TouchableOpacity style={styles.faqHeader} onPress={() => toggleFAQ(idx)}>
              <Text style={styles.faqQuestion}>{faq.question}</Text>
              <Feather name={expanded === idx ? "chevron-up" : "chevron-down"} size={18} color={AppColors.gray[500]} />
            </TouchableOpacity>
            {expanded === idx && <Text style={styles.faqAnswer}>{faq.answer}</Text>}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background.secondary },
  container: { padding: 16 },

  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  backIcon: { marginRight: 12, padding: 4 },
  title: { fontSize: 22, fontWeight: "800", color: AppColors.text.primary },

  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 12,
    backgroundColor: AppColors.background.primary,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: AppColors.gray[200],
  },
  rowText: { fontSize: 16, marginLeft: 12, color: AppColors.text.primary, fontWeight: "600" },

  info: { marginBottom: 24 },
  infoText: { color: AppColors.text.secondary, fontSize: 14, lineHeight: 20 },

  faqCard: {
    backgroundColor: AppColors.background.primary,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: AppColors.gray[200],
    overflow: "hidden",
  },
  faqHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  faqQuestion: { fontSize: 16, fontWeight: "700", color: AppColors.text.primary },
  faqAnswer: { paddingHorizontal: 12, paddingBottom: 12, color: AppColors.text.secondary, fontSize: 14, lineHeight: 20 },
});
