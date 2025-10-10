import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppColors from '@/constants/Colors';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';

export default function ContactScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [query, setQuery] = useState('');

  const handleSendMessage = () => {
    if (!name || !email || !query) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }
    Alert.alert('Message Sent', `Thank you ${name}, we will get back to you soon!`);
    setName('');
    setEmail('');
    setQuery('');
  };

  const goBack = () => router.back();

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.container}>

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.push("/profile")} style={styles.backIcon} activeOpacity={0.7}>
            <Feather name="arrow-left" size={24} color={AppColors.text.primary} />
          </TouchableOpacity>
          <Text style={styles.title}>Contact Us</Text>
        </View>

        <Text style={styles.heading}>Have A Question In Mind?</Text>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Your Name*</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Enter your full name !"
            style={styles.input}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Your Email*</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="Enter your Email !"
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Your Query*</Text>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Enter your queries !"
            multiline
            numberOfLines={4}
            style={[styles.input, styles.textArea]}
          />
        </View>

        <TouchableOpacity onPress={handleSendMessage} style={styles.button} activeOpacity={0.8}>
          <Text style={styles.buttonText}>Send Message</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background.secondary },
  container: { padding: 16 },

  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  backIcon: { marginRight: 12, padding: 4 },
  title: { fontSize: 22, fontWeight: '800', color: AppColors.text.primary },

  heading: { fontSize: 20, fontWeight: '700', color: AppColors.text.primary, marginBottom: 16 },

  formGroup: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '600', color: AppColors.text.primary, marginBottom: 6 },
  input: { borderWidth: 1, borderColor: AppColors.gray[300], borderRadius: 10, paddingVertical: 10, paddingHorizontal: 12, backgroundColor: AppColors.background.primary, color: AppColors.text.primary },
  textArea: { minHeight: 100, textAlignVertical: 'top' },

  button: { backgroundColor: AppColors.primary[500], paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 8 },
  buttonText: { color: AppColors.text.inverse, fontWeight: '700', fontSize: 16 },
});