import AppColors from '@/constants/Colors';
import { Feather, MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type Testimonial = {
  id: string;
  name: string;
  title: string;
  rating: number;
  comment: string;
};

export default function TestimonialsPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState('');

  const testimonials: Testimonial[] = [
    { id: '1', name: 'Asha R.', title: 'Happy customer', rating: 5, comment: 'Absolutely loved the saree — amazing craftsmanship and arrived quickly!' },
    { id: '2', name: 'Neeraj M.', title: 'Happy customer', rating: 4, comment: 'Great variety and colours. Support helped with sizing and exchange was smooth.' },
    { id: '3', name: 'Priya S.', title: 'Happy customer', rating: 5, comment: 'Perfect for festive shopping. Packaging felt premium.' },
  ];

  const validateEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  const handleSubscribe = () => {
    setError('');
    if (!email) { setError('Please enter your email.'); return; }
    if (!validateEmail(email)) { setError('Please enter a valid email address.'); return; }
    setSubscribed(true);
    Alert.alert('Subscribed', "Thanks — you'll receive emails from Screyansh Collection.");
  };

  const renderItem = ({ item }: { item: Testimonial }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.titleText}>{item.title}</Text>
        </View>
        <View style={styles.stars}>
          {Array.from({ length: 5 }).map((_, i) => (
            <MaterialIcons key={i} name="star" size={16} color={i < item.rating ? AppColors.warning : AppColors.gray[400]} />
          ))}
        </View>
      </View>
      <Text style={styles.comment}>{item.comment}</Text>
    </View>
  );

  const goBack = () => router.back();

  const ListHeader = () => (
    <View style={{ paddingBottom: 16 }}>
      <View style={styles.header}>
        <TouchableOpacity onPress={goBack} style={styles.backIcon} activeOpacity={0.7}>
          <Feather name="arrow-left" size={24} color={AppColors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>What Customers Say</Text>
      </View>
    </View>
  );

  const ListFooter = () => (
    <>
      <View style={styles.subscribeBox}>
        <Text style={styles.subHeading}>Subscribe to our Platform</Text>
        <Text style={styles.subText}>Promotions, new products and sales. Delivered directly to your inbox.</Text>
        <View style={styles.formRow}>
          <View style={styles.inputWrap}>
            <Feather name="mail" size={18} style={styles.mailIcon} />
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="Enter your email"
              keyboardType="email-address"
              autoCapitalize="none"
              style={styles.input}
            />
          </View>
          <TouchableOpacity onPress={handleSubscribe} style={[styles.button, subscribed && styles.buttonSubscribed]}>
            <Text style={styles.buttonText}>{subscribed ? 'Subscribed' : 'Subscribe'}</Text>
          </TouchableOpacity>
        </View>
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>
      <Text style={styles.footer}>Screyansh Collection — Saree shopping made beautiful.</Text>
    </>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <FlatList
        data={testimonials}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={ListHeader}
        ListFooterComponent={ListFooter}
        contentContainerStyle={styles.list}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppColors.background.secondary },
  container: { padding: 16 },

  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  backIcon: { marginRight: 12, padding: 4 },
  title: { fontSize: 22, fontWeight: '800', color: AppColors.text.primary },

  list: { paddingHorizontal: 16, paddingBottom: 16 },
  card: { backgroundColor: AppColors.background.primary, borderRadius: 12, padding: 12, marginBottom: 10 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  name: { fontWeight: '600', color: AppColors.text.primary },
  titleText: { color: AppColors.text.secondary, fontSize: 12 },
  stars: { flexDirection: 'row' },
  comment: { color: AppColors.text.primary },

  subscribeBox: { marginTop: 14, padding: 14, borderRadius: 12, backgroundColor: AppColors.background.tertiary },
  subHeading: { fontSize: 16, fontWeight: '700', color: AppColors.text.primary, marginBottom: 4 },
  subText: { color: AppColors.text.secondary, fontSize: 13, marginBottom: 8 },
  formRow: { flexDirection: 'row', alignItems: 'center' },
  inputWrap: { flex: 1, position: 'relative' },
  mailIcon: { position: 'absolute', left: 10, top: 12, color: AppColors.text.secondary },
  input: { paddingVertical: 8, paddingLeft: 36, paddingRight: 12, borderRadius: 10, borderWidth: 1, borderColor: AppColors.gray[300], backgroundColor: AppColors.background.primary },
  button: { marginLeft: 8, backgroundColor: AppColors.primary[500], paddingVertical: 10, paddingHorizontal: 14, borderRadius: 10 },
  buttonSubscribed: { backgroundColor: AppColors.success },
  buttonText: { color: AppColors.text.inverse, fontWeight: '600' },
  error: { color: AppColors.error, marginTop: 8 },
  footer: { marginTop: 12, color: AppColors.text.tertiary, fontSize: 12 },
});
