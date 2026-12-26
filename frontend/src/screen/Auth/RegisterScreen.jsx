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
  Package,
  User,
  Smartphone,
  Mail,
  Lock,
  Check,
  ArrowRight,
} from 'lucide-react-native';
import axios from 'axios';
import API_URL from '../../services/apiConfig';

export default function RegisterScreen({ navigation }) {
  const [role, setRole] = useState('client'); // 'client' ou 'livreur'
  const [name, setName] = useState('');
  const [prenom, setPrenom] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [focusedInput, setFocusedInput] = useState(null);

  const handleRegister = () => {
    console.log('Inscription :', { role, name,prenom, phone, email, password, acceptTerms });
    // Logique de création de compte ici

    if(acceptTerms )
      
    {
      const data = {
  nom: name,
  prenom,
  telephone: phone,
  email,
  password,
  passwordConfirm: confirmPassword,
};
      axios.post (`${API_URL}/auth/register`,data).then(
        (response)=>{
          
          console.log("register successfully ")
          navigation.navigate('login')
        }
      )
      .catch((e)=>{console.log('erreur de registrement ',e)})
    }
  };

  return (
    <ImageBackground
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
                    <Truck color="#16793E" size={24} strokeWidth={2.2} />
                  </View>
                  <Text style={styles.logoText}>Livreo</Text>
                </View>
              </View>

              {/* Carte Blanche Principale */}
              <ScrollView style={styles.card}>
                {/* Onglets Connexion / Inscription */}
                <View style={styles.tabContainer}>
                  <TouchableOpacity
                    style={styles.tab}
                    onPress={() => navigation?.navigate('login')}
                  >
                    <Text style={styles.inactiveTabText}>Connexion</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.tab, styles.activeTab]}>
                    <Text style={styles.activeTabText}>Inscription</Text>
                  </TouchableOpacity>
                </View>

                {/* Titre */}
                <Text style={styles.title}>Créer un compte</Text>
                <Text style={styles.subtitle}>
                  Quelques infos et c'est parti.
                </Text>

                
                {/* Champ Nom complet */}
                <Text style={styles.label}>Nom </Text>
                <View
                  style={[
                    styles.inputWrapper,
                    focusedInput === 'nom' && styles.inputWrapperFocused,
                  ]}
                >
                  <User color="#6B7280" size={18} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Marie Dupont"
                    placeholderTextColor="#9CA3AF"
                    value={name}
                    onChangeText={setName}
                    onFocus={() => setFocusedInput('fullName')}
                    onBlur={() => setFocusedInput(null)}
                  />
                </View>

                {/* Champ Prenom */}
                <Text style={styles.label}>Prenom</Text>
                <View
                  style={[
                    styles.inputWrapper,
                    focusedInput === 'Prenom' && styles.inputWrapperFocused,
                  ]}
                >
                  <User color="#6B7280" size={18} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Marie Dupont"
                    placeholderTextColor="#9CA3AF"
                    value={prenom}
                    onChangeText={setPrenom}
                    onFocus={() => setFocusedInput('fullName')}
                    onBlur={() => setFocusedInput(null)}
                  />
                </View>

                {/* Champ Téléphone */}
                <Text style={[styles.label, styles.fieldSpacing]}>Téléphone</Text>
                <View
                  style={[
                    styles.inputWrapper,
                    focusedInput === 'phone' && styles.inputWrapperFocused,
                  ]}
                >
                  <Smartphone color="#6B7280" size={18} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="06 12 34 56 78"
                    placeholderTextColor="#9CA3AF"
                    keyboardType="phone-pad"
                    value={phone}
                    onChangeText={setPhone}
                    onFocus={() => setFocusedInput('phone')}
                    onBlur={() => setFocusedInput(null)}
                  />
                </View>

                {/* Champ Email */}
                <Text style={[styles.label, styles.fieldSpacing]}>Email</Text>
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
                <Text style={[styles.label, styles.fieldSpacing]}>Mot de passe</Text>
                <View
                  style={[
                    styles.inputWrapper,
                    focusedInput === 'password' && styles.inputWrapperFocused,
                  ]}
                >
                  <Lock color="#6B7280" size={18} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="8 caractères minimum"
                    placeholderTextColor="#9CA3AF"
                    secureTextEntry
                    value={password}
                    onChangeText={setPassword}
                    onFocus={() => setFocusedInput('password')}
                    onBlur={() => setFocusedInput(null)}
                  />
                </View>

                {/* confirm mots de pass*/}
                <Text style={[styles.label, styles.fieldSpacing]}> Confirmer Mot de passe</Text>
                <View
                  style={[
                    styles.inputWrapper,
                    focusedInput === 'confirmer mots de pass' && styles.inputWrapperFocused,
                  ]}
                >
                  <Lock color="#6B7280" size={18} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="8 caractères minimum"
                    placeholderTextColor="#9CA3AF"
                    secureTextEntry
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    onFocus={() => setFocusedInput('password')}
                    onBlur={() => setFocusedInput(null)}
                  />
                </View>

                {/* Conditions d'utilisation */}
                <TouchableOpacity
                  style={styles.checkboxRow}
                  activeOpacity={0.8}
                  onPress={() => setAcceptTerms(!acceptTerms)}
                >
                  <View
                    style={[
                      styles.checkbox,
                      acceptTerms && styles.checkboxChecked,
                    ]}
                  >
                    {acceptTerms && <Check color="#FFFFFF" size={13} strokeWidth={3} />}
                  </View>
                  <Text style={styles.checkboxLabel}>
                    J'accepte les{' '}
                    <Text style={styles.termsLink}>conditions d'utilisation</Text>
                  </Text>
                </TouchableOpacity>

                {/* Bouton Principal */}
                <TouchableOpacity
                  style={styles.primaryButton}
                  activeOpacity={0.85}
                  onPress={handleRegister}
                >
                  <Text style={styles.primaryButtonText}>Créer mon compte</Text>
                  <ArrowRight color="#FFFFFF" size={18} strokeWidth={2.5} />
                </TouchableOpacity>

                {/* Lien vers Connexion */}
                <View style={styles.footerRow}>
                  <Text style={styles.footerText}>Déjà inscrit ? </Text>
                  <TouchableOpacity onPress={() => navigation?.navigate('login')}>
                    <Text style={styles.footerLink}>Se connecter</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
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
    backgroundColor: 'rgba(116, 136, 124, 0.72)',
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
    paddingVertical: 24,
  },
  header: {
    marginBottom: 18,
    paddingHorizontal: 4,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoBox: {
    width: 40,
    height: 40,
    borderRadius: 11,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  logoText: {
    fontSize: 25,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 20,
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
    marginBottom: 18,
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
    fontSize: 21,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 16,
  },
  roleContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  roleButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 44,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  roleButtonActive: {
    borderColor: '#16793E',
    backgroundColor: '#ECFDF5',
  },
  roleText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  roleTextActive: {
    color: '#16793E',
    fontWeight: '700',
  },
  label: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#374151',
    marginBottom: 6,
  },
  fieldSpacing: {
    marginTop: 12,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderRadius: 13,
    paddingHorizontal: 14,
    height: 46,
  },
  inputWrapperFocused: {
    borderColor: '#16793E',
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: '#111827',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
    marginBottom: 18,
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
    fontSize: 12.5,
    color: '#374151',
    flexShrink: 1,
  },
  termsLink: {
    color: '#16793E',
    fontWeight: '700',
  },
  primaryButton: {
    backgroundColor: '#16793E',
    borderRadius: 14,
    height: 50,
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
    marginTop: 16,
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