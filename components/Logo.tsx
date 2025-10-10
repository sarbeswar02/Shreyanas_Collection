import { StyleSheet, Text, TouchableOpacity, View,Image } from 'react-native'
import React from 'react'
import { MaterialIcons } from '@expo/vector-icons'
import AppColors from '@/constants/Colors'
import { useRouter } from 'expo-router'

const Logo = () => {
    const router = useRouter();
  return (
    <TouchableOpacity style={styles.logoView} onPress={() => router.push("/")}>
        <Image 
        source={require('../assets/images/logo.png')} // local image
        style={styles.logoImage}
      />
    </TouchableOpacity>
  )
}

export default Logo

const styles = StyleSheet.create({
  logoView: {
    flexDirection: "row",
    alignItems: "center",
  },
   logoImage: {
    width: 150,   
    height: 30,
    marginLeft: 0,
    resizeMode: 'contain',
  },
})