import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  Image,
  DevSettings
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  User,
  Lock,
  Phone,
  Mail,
  Camera,
  LogOut,
  Check,
  ShieldAlert,
} from 'lucide-react-native';
import axios from 'axios';
import { useAuth } from '../../Context/authContext';
import { retryRequest } from '../../services/retryRequest';
import API_URL from '../../services/apiConfig';

export default function ProfileScreen({ navigation }) {
  // Informations utilisateur
  const [profileData, setProfileData] = useState({});

  const  {authData, logout} = useAuth()


  // États pour le changement de mot de passe
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // États pour la mise à jour des infos
  const [editPhone, setEditPhone] = useState('');
  const [editEmail, setEditEmail] = useState('');

  // Récupération du profil : une seule fois au montage (et si le token change)
  useEffect(() => {
    if (!authData?.accessToken) return;

    axios
      .get(`${API_URL}/auth/me`, {
        headers: {
          accessToken: authData.accessToken,
        },
      }).catch((e) => retryRequest(e, logout))
      .then((response) => {
        setProfileData(response.data);
        setEditPhone(response.data.telephone ?? '');
        setEditEmail(response.data.email ?? '');
        console.log('Profile retrieved:', response.data);
      })
      .catch((e) => {
        console.log('Status:', e.response?.status);
        console.log('Backend message:', e.response?.data);
      });
  }, [authData?.accessToken]);

  const handleUpdatePassword = () => {
    console.log('Mise à jour mot de passe :', { oldPassword, newPassword, confirmPassword });
    // Logique de changement de mot de passe
    axios.put(`${API_URL}/auth/password`,{oldPassword,newPassword,confirmPassword}, {headers:{accessToken:authData.accessToken}}).catch((e) => retryRequest(e, logout))
    .then((response)=>{
      alert('Mot de passe mis à jour avec succès !');

    }).catch((e)=>{
      console.log('erreur de modificatiomn de password ',e)
    });
    
    setOldPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const handleUpdateInfo = () => {
    console.log('Mise à jour informations :', { editPhone, editEmail });
    axios.put(`${API_URL}/auth/me`,{telephone:editPhone,email:editEmail},{headers:{accessToken:authData.accessToken}}).catch((e) => retryRequest(e, logout))
      .then((response)=>{
        alert('Informations personnelles mises à jour !');
        DevSettings.reload();
      })

    
  };

  const handleImportImage = () => {
    console.log('Importation d\'image...');
    // Logique avec expo-image-picker ou react-native-image-picker
  };

  const handleLogout = async () => {
    console.log('Déconnexion');
    await logout();
    navigation?.replace('Login');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header de la page */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Profil</Text>
            <TouchableOpacity
              style={styles.logoutHeaderBtn}
              activeOpacity={0.7}
              onPress={handleLogout}
            >
              <LogOut color="#DC2626" size={18} />
              <Text style={styles.logoutHeaderText}>Déconnexion</Text>
            </TouchableOpacity>
          </View>

          {/* Carte Utilisateur Principale */}
          <View style={styles.userCard}>
            <View style={styles.avatarContainer}>
              <View style={styles.avatarCircle}>
                <User color="#16793E" size={32} strokeWidth={2} />
              </View>
              <View style={styles.roleBadge}>
                <Text style={styles.roleText}>Rôle: {profileData.role}</Text>
              </View>
            </View>

            <View style={styles.userInfo}>
              <Text style={styles.userName}>{profileData.nom}{profileData.prenom}</Text>
              <View style={styles.metaRow}>
                <Mail color="#6B7280" size={14} />
                <Text style={styles.metaText}>{profileData.email}</Text>
              </View>
              <View style={styles.metaRow}>
                <Phone color="#6B7280" size={14} />
                <Text style={styles.metaText}>{profileData.telephone}</Text>
              </View>
            </View>
          </View>

          {/* Bloc 1 : Changer le mot de passe */}
          <View style={styles.formCard}>
            <View style={styles.cardHeader}>
              <Lock color="#16793E" size={18} />
              <Text style={styles.cardTitle}>Changer le mot de passe</Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Ancien mot de passe :</Text>
              <TextInput
                style={styles.input}
                secureTextEntry
                placeholder="••••••••"
                placeholderTextColor="#9CA3AF"
                value={oldPassword}
                onChangeText={setOldPassword}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Nouveau mot de passe :</Text>
              <TextInput
                style={styles.input}
                secureTextEntry
                placeholder="••••••••"
                placeholderTextColor="#9CA3AF"
                value={newPassword}
                onChangeText={setNewPassword}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Confirmer mot de passe :</Text>
              <TextInput
                style={styles.input}
                secureTextEntry
                placeholder="••••••••"
                placeholderTextColor="#9CA3AF"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
              />
            </View>

            <TouchableOpacity
              style={styles.validateButton}
              activeOpacity={0.8}
              onPress={handleUpdatePassword}
            >
              <Check color="#FFFFFF" size={16} strokeWidth={2.5} />
              <Text style={styles.validateButtonText}>Valider</Text>
            </TouchableOpacity>
          </View>

          {/* Bloc 2 : Modifier les informations personnelles */}
          <View style={styles.formCard}>
            <View style={styles.cardHeader}>
              <User color="#16793E" size={18} />
              <Text style={styles.cardTitle}>Modifier les informations</Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Téléphone :</Text>
              <TextInput
                style={styles.input}
                keyboardType="phone-pad"
                placeholder="0600606060"
                placeholderTextColor="#9CA3AF"
                value={editPhone}
                onChangeText={setEditPhone}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email :</Text>
              <TextInput
                style={styles.input}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholder="nomPrenom@gmail.com"
                placeholderTextColor="#9CA3AF"
                value={editEmail}
                onChangeText={setEditEmail}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Photo de profil :</Text>
              <TouchableOpacity
                style={styles.importButton}
                activeOpacity={0.7}
                onPress={handleImportImage}
              >
                <Camera color="#4B5563" size={16} />
                <Text style={styles.importButtonText}>Importer une image</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.validateButton}
              activeOpacity={0.8}
              onPress={handleUpdateInfo}
            >
              <Check color="#FFFFFF" size={16} strokeWidth={2.5} />
              <Text style={styles.validateButtonText}>Valider</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 110, // Space for the floating bottom bar
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.5,
  },
  logoutHeaderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
  },
  logoutHeaderText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#DC2626',
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  avatarContainer: {
    alignItems: 'center',
    marginRight: 16,
  },
  avatarCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#ECFDF5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  roleBadge: {
    backgroundColor: '#16793E',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
  },
  roleText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  userInfo: {
    flex: 1,
    gap: 5,
  },
  userName: {
    fontSize: 17,
    fontWeight: '800',
    color: '#111827',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 13,
    color: '#4B5563',
    fontWeight: '500',
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#111827',
  },
  inputGroup: {
    marginBottom: 12,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 6,
  },
  input: {
    height: 44,
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    paddingHorizontal: 12,
    fontSize: 14,
    color: '#111827',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  importButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 8,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  importButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
  },
  validateButton: {
    marginTop: 6,
    alignSelf: 'flex-end',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#16793E',
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: 12,
    shadowColor: '#16793E',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  validateButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});