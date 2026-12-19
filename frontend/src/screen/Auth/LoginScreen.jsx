import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Truck,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Check,
  ArrowRight,
} from 'lucide-react-native';

import { saveAuthData, getAuthData, removeAuthData } from '../../services/storageService.js';
import axios from 'axios';
import {useAuth} from '../../Context/authContext.jsx'
import { Alert } from 'react-native';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [focusedInput, setFocusedInput] = useState(null);
  const {login} = useAuth()

const handleLogin = async () => {

  if (!email.trim() || !password) {
    Alert.alert(
      'Erreur',
      'Veuillez remplir tous les champs.'
    );
    return;
  }

  try {
    const response = await axios.post(
      'http://172.20.10.10:3000/api/auth/login',
      {
        email: email.trim(),
        password: password
      },
      {
        timeout: 10000
      }
    );

    await login(response.data);

  } catch (error) {
    Alert.alert(
      'Erreur de connexion',
      error.response?.data?.message ||
      'Vérifiez vos identifiants et la connexion au serveur.'
    );
  }
};

  return (
    <ImageBackground
      // Remplace par ton image de carte floutée locale : require('../assets/map-bg.png')
      source={{ uri: 'https://images.unsplash.com/photo-1524661135-423995f22d0b?q=80&w=1000&auto=format&fit=crop' }}
      style={styles.background}
      blurRadius={6}
    >
      <View style={styles.overlay}>
        <SafeAreaView style={styles.safeArea}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
          >
            <ScrollView
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
            >
              {/* En-tête Logo */}
              <View style={styles.header}>
                <View style={styles.logoRow}>
                  <View style={styles.logoBox}>
                    <Truck color="#16793E" size={26} strokeWidth={2.2} />
                  </View>
                  <Text style={styles.logoText}>Livreo</Text>
                </View>
                <Text style={styles.subtitleHeader}>
                  Vos livraisons, notre priorité
                </Text>
              </View>

              {/* Carte Blanche Principale */}
              <View style={styles.card}>
                {/* Onglets Connexion / Inscription */}
                <View style={styles.tabContainer}>
                  <TouchableOpacity style={[styles.tab, styles.activeTab]}>
                    <Text style={styles.activeTabText}>Connexion</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.tab}
                    onPress={() => navigation.navigate('register')}
                  >
                    <Text style={styles.inactiveTabText}>Inscription</Text>
                  </TouchableOpacity>
                </View>

                {/* Titre */}
                <Text style={styles.title}>Bon retour</Text>
                <Text style={styles.subtitle}>
                  Connectez-vous pour suivre vos livraisons.
                </Text>

                {/* Champ Email */}
                <Text style={styles.label}>Email</Text>
                <View
                  style={[
                    styles.inputWrapper,
                    focusedInput === 'email' && styles.inputWrapperFocused,
                  ]}
                >
                  <Mail color="#6B7280" size={18} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="nom@exemple.com"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={email}
                    onChangeText={setEmail}
                    onFocus={() => setFocusedInput('email')}
                    onBlur={() => setFocusedInput(null)}
                  />
                </View>

                {/* Champ Mot de passe */}
                <View style={styles.passwordLabelRow}>
                  <Text style={styles.label}>Mot de passe</Text>
                  <TouchableOpacity onPress={() => console.log('Mot de passe oublié')}>
                    <Text style={styles.forgotPassword}>Mot de passe oublié ?</Text>
                  </TouchableOpacity>
                </View>
                <View
                  style={[
                    styles.inputWrapper,
                    focusedInput === 'password' && styles.inputWrapperFocused,
                  ]}
                >
                  <Lock color="#6B7280" size={18} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="••••••••••••"
                    placeholderTextColor="#9CA3AF"
                    secureTextEntry={!showPassword}
                    value={password}
                    onChangeText={setPassword}
                    onFocus={() => setFocusedInput('password')}
                    onBlur={() => setFocusedInput(null)}
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    style={styles.eyeIcon}
                  >
                    {showPassword ? (
                      <EyeOff color="#6B7280" size={18} />
                    ) : (
                      <Eye color="#6B7280" size={18} />
                    )}
                  </TouchableOpacity>
                </View>

                {/* Case à cocher Se souvenir de moi */}
                <TouchableOpacity
                  style={styles.checkboxRow}
                  activeOpacity={0.8}
                  onPress={() => setRememberMe(!rememberMe)}
                >
                  <View
                    style={[
                      styles.checkbox,
                      rememberMe && styles.checkboxChecked,
                    ]}
                  >
                    {rememberMe && <Check color="#FFFFFF" size={13} strokeWidth={3} />}
                  </View>
                  <Text style={styles.checkboxLabel}>Se souvenir de moi</Text>
                </TouchableOpacity>

                {/* Bouton Principal */}
                <TouchableOpacity
                  style={styles.primaryButton}
                  activeOpacity={0.85}
                  onPress={handleLogin}
                >
                  <Text style={styles.primaryButtonText}>Se connecter</Text>
                  <ArrowRight color="#FFFFFF" size={18} strokeWidth={2.5} />
                </TouchableOpacity>

                {/* Lien vers Inscription */}
                <View style={styles.footerRow}>
                  <Text style={styles.footerText}>Pas encore de compte ? </Text>
                  <TouchableOpacity onPress={() => navigation.navigate('register')}>
                    <Text style={styles.footerLink}>Créer un compte</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(116, 136, 124, 0.72)', // Teinte vert-gris de la carte
  },
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 30,
  },
  header: {
    marginBottom: 28,
    paddingHorizontal: 4,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  logoBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  logoText: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  subtitleHeader: {
    fontSize: 14,
    color: '#F3F4F6',
    fontWeight: '500',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 22,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 8,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: 14,
    padding: 4,
    marginBottom: 22,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  activeTab: {
    backgroundColor: '#16793E',
  },
  activeTabText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  inactiveTabText: {
    color: '#374151',
    fontWeight: '600',
    fontSize: 14,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 20,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#374151',
    marginBottom: 8,
  },
  passwordLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
  },
  forgotPassword: {
    fontSize: 12,
    fontWeight: '700',
    color: '#16793E',
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 50,
  },
  inputWrapperFocused: {
    borderColor: '#16793E',
    backgroundColor: '#F9FAFB',
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: '#111827',
  },
  eyeIcon: {
    padding: 4,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 22,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  checkboxChecked: {
    backgroundColor: '#16793E',
    borderColor: '#16793E',
  },
  checkboxLabel: {
    fontSize: 13,
    color: '#374151',
    fontWeight: '500',
  },
  primaryButton: {
    backgroundColor: '#16793E',
    borderRadius: 14,
    height: 52,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 18,
  },
  footerText: {
    fontSize: 13,
    color: '#6B7280',
  },
  footerLink: {
    fontSize: 13,
    fontWeight: '700',
    color: '#16793E',
  },
});