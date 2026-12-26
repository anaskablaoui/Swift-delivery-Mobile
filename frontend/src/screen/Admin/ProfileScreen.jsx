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
  Alert,
  Image,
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
} from 'lucide-react-native';

import * as ImagePicker from 'expo-image-picker';
import axios from 'axios';
import { useAuth } from '../../Context/authContext';
import { retryRequest } from '../../services/retryRequest';
import API_URL from '../../services/apiConfig';

export default function ProfileScreen({ navigation }) {

  const [profileData, setProfileData] = useState({});
  const [profileImage, setProfileImage] = useState(null);

  const { authData, logout } = useAuth();
  const token = authData?.accessToken;

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [editPhone, setEditPhone] = useState('');
  const [editEmail, setEditEmail] = useState('');

  // Vérifier que le nouveau fichier est chargé

  useEffect(() => {
    console.log('NOUVEAU PROFILESCREEN CHARGE');
  }, []);

  // Récupération du profil

  useEffect(() => {

    if (!token) return;

    const controller = new AbortController();

    const fetchProfile = async () => {

      try {

        const response = await axios.get(
          `${API_URL}/auth/me`,
          {
            headers: {
              accessToken: token,
            },
            timeout: 15000,
            signal: controller.signal,
          }
        ).catch((e) => retryRequest(e, logout));

        if (controller.signal.aborted) return;

        setProfileData(response.data);

        setEditPhone(
          String(response.data.telephone ?? '')
        );

        setEditEmail(response.data.email ?? '');

        console.log('Profil récupéré avec succès');

      } catch (error) {

        if (controller.signal.aborted) return;

        console.log('Erreur profil :', error.message);
        console.log('Status :', error.response?.status);

        Alert.alert(
          'Erreur',
          error.response?.status === 401
            ? 'Session expirée. Veuillez vous reconnecter.'
            : 'Impossible de récupérer le profil.'
        );

      }
    };

    fetchProfile();

    return () => controller.abort();

  }, [token]);

  // Modification du mot de passe

  const handleUpdatePassword = async () => {

    if (!token) {
      Alert.alert(
        'Session absente',
        'Veuillez vous reconnecter.'
      );
      return;
    }

    if (!oldPassword || !newPassword || !confirmPassword) {

      Alert.alert(
        'Erreur',
        'Veuillez remplir tous les champs.'
      );

      return;
    }

    if (newPassword !== confirmPassword) {

      Alert.alert(
        'Erreur',
        'Les mots de passe ne correspondent pas.'
      );

      return;
    }

    try {

      await axios.put(
        `${API_URL}/auth/password`,
        {
          oldPassword,
          newPassword,
          confirmPassword,
        },
        {
          headers: {
            accessToken: token,
          },
          timeout: 15000,
        }
      ).catch((e) => retryRequest(e, logout));

      Alert.alert(
        'Succès',
        'Mot de passe mis à jour avec succès !'
      );

      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');

    } catch (error) {

      console.log(
        'Erreur modification mot de passe :',
        error.message
      );

      Alert.alert(
        'Erreur',
        error.response?.data?.message ||
        error.response?.data?.error ||
        'Impossible de modifier le mot de passe.'
      );

    }
  };

  // Modification des informations personnelles

  const handleUpdateInfo = async () => {

    if (!token) {

      Alert.alert(
        'Session absente',
        'Veuillez vous reconnecter.'
      );

      return;
    }

    if (!editPhone.trim() || !editEmail.trim()) {

      Alert.alert(
        'Erreur',
        'Veuillez remplir tous les champs.'
      );

      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editEmail.trim())) {

      Alert.alert(
        'Erreur',
        'Veuillez saisir un email valide.'
      );

      return;
    }

    try {

      await axios.put(
        `${API_URL}/auth/me`,
        {
          telephone: editPhone.trim(),
          email: editEmail.trim(),
        },
        {
          headers: {
            accessToken: token,
          },
          timeout: 15000,
        }
      ).catch((e) => retryRequest(e, logout));

      setProfileData(previous => ({
        ...previous,
        telephone: editPhone.trim(),
        email: editEmail.trim(),
      }));

      Alert.alert(
        'Succès',
        profileImage
          ? 'Informations mises à jour. La photo reste locale.'
          : 'Informations personnelles mises à jour !'
      );

    } catch (error) {

      console.log(
        'Erreur modification profil :',
        error.message
      );

      Alert.alert(
        'Erreur',
        error.response?.data?.message ||
        error.response?.data?.error ||
        'Impossible de modifier les informations.'
      );

    }
  };

  // Importation de la photo de profil

  const handleImportImage = async () => {

    console.log('NOUVEAU PROFIL - TEST IMAGE');

    try {

      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {

        Alert.alert(
          'Autorisation nécessaire',
          "Veuillez autoriser l'accès à votre galerie."
        );

        return;
      }

      const result =
        await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.8,
        });

      if (!result.canceled && result.assets?.length > 0) {

        setProfileImage(result.assets[0].uri);

        console.log('Photo sélectionnée avec succès');

      }

    } catch (error) {

      console.log(
        'Erreur importation image :',
        error.message
      );

      Alert.alert(
        'Erreur',
        "Impossible d'importer l'image."
      );

    }
  };

  // Déconnexion

  const handleLogout = () => {

    Alert.alert(
      'Déconnexion',
      'Voulez-vous vraiment vous déconnecter ?',
      [
        {
          text: 'Annuler',
          style: 'cancel',
        },
        {
          text: 'Déconnexion',
          style: 'destructive',

          onPress: async () => {

            try {

              await logout();

            } catch (error) {

              Alert.alert(
                'Erreur',
                'Impossible de se déconnecter.'
              );

            }
          },
        },
      ]
    );
  };

  return (

    <SafeAreaView style={styles.safeArea}>

      <StatusBar
        barStyle="dark-content"
        backgroundColor="#F8FAFC"
      />

      <KeyboardAvoidingView
        behavior={
          Platform.OS === 'ios'
            ? 'padding'
            : 'height'
        }
        style={styles.flex}
      >

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >

          {/* Header */}

          <View style={styles.header}>

            <Text style={styles.headerTitle}>
              Profil
            </Text>

            <TouchableOpacity
              style={styles.logoutHeaderBtn}
              activeOpacity={0.7}
              onPress={handleLogout}
            >

              <LogOut
                color="#DC2626"
                size={18}
              />

              <Text style={styles.logoutHeaderText}>
                Déconnexion
              </Text>

            </TouchableOpacity>

          </View>

          {/* Carte utilisateur */}

          <View style={styles.userCard}>

            <View style={styles.avatarContainer}>

              <View style={styles.avatarCircle}>

                {profileImage ? (

                  <Image
                    source={{ uri: profileImage }}
                    style={styles.avatarImage}
                    resizeMode="cover"
                  />

                ) : (

                  <User
                    color="#16793E"
                    size={32}
                    strokeWidth={2}
                  />

                )}

              </View>

              <View style={styles.roleBadge}>

                <Text style={styles.roleText}>
                  Rôle: {profileData.role}
                </Text>

              </View>

            </View>

            <View style={styles.userInfo}>

              <Text style={styles.userName}>
                {profileData.nom} {profileData.prenom}
              </Text>

              <View style={styles.metaRow}>

                <Mail
                  color="#6B7280"
                  size={14}
                />

                <Text style={styles.metaText}>
                  {profileData.email}
                </Text>

              </View>

              <View style={styles.metaRow}>

                <Phone
                  color="#6B7280"
                  size={14}
                />

                <Text style={styles.metaText}>
                  {profileData.telephone}
                </Text>

              </View>

            </View>

          </View>

          {/* Bloc 1 : Changer le mot de passe */}

          <View style={styles.formCard}>

            <View style={styles.cardHeader}>

              <Lock
                color="#16793E"
                size={18}
              />

              <Text style={styles.cardTitle}>
                Changer le mot de passe
              </Text>

            </View>

            <View style={styles.inputGroup}>

              <Text style={styles.label}>
                Ancien mot de passe :
              </Text>

              <TextInput
                style={styles.input}
                secureTextEntry
                placeholder="••••••••"
                placeholderTextColor="#9CA3AF"
                value={oldPassword}
                onChangeText={setOldPassword}
                autoCapitalize="none"
              />

            </View>

            <View style={styles.inputGroup}>

              <Text style={styles.label}>
                Nouveau mot de passe :
              </Text>

              <TextInput
                style={styles.input}
                secureTextEntry
                placeholder="••••••••"
                placeholderTextColor="#9CA3AF"
                value={newPassword}
                onChangeText={setNewPassword}
                autoCapitalize="none"
              />

            </View>

            <View style={styles.inputGroup}>

              <Text style={styles.label}>
                Confirmer mot de passe :
              </Text>

              <TextInput
                style={styles.input}
                secureTextEntry
                placeholder="••••••••"
                placeholderTextColor="#9CA3AF"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                autoCapitalize="none"
              />

            </View>

            <TouchableOpacity
              style={styles.validateButton}
              activeOpacity={0.8}
              onPress={handleUpdatePassword}
            >

              <Check
                color="#FFFFFF"
                size={16}
                strokeWidth={2.5}
              />

              <Text style={styles.validateButtonText}>
                Valider
              </Text>

            </TouchableOpacity>

          </View>

          {/* Bloc 2 : Informations personnelles */}

          <View style={styles.formCard}>

            <View style={styles.cardHeader}>

              <User
                color="#16793E"
                size={18}
              />

              <Text style={styles.cardTitle}>
                Modifier les informations
              </Text>

            </View>

            <View style={styles.inputGroup}>

              <Text style={styles.label}>
                Téléphone :
              </Text>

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

              <Text style={styles.label}>
                Email :
              </Text>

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

            {/* Photo de profil */}

            <View style={styles.inputGroup}>

              <Text style={styles.label}>
                Photo de profil :
              </Text>

              {profileImage && (

                <Image
                  source={{ uri: profileImage }}
                  style={styles.previewImage}
                  resizeMode="cover"
                />

              )}

              <TouchableOpacity
                style={styles.importButton}
                activeOpacity={0.7}
                onPress={handleImportImage}
              >

                <Camera
                  color="#4B5563"
                  size={16}
                />

                <Text style={styles.importButtonText}>

                  {profileImage
                    ? 'Changer la photo'
                    : 'Importer une image'}

                </Text>

              </TouchableOpacity>

              {profileImage && (

                <TouchableOpacity
                  style={styles.removeImageButton}
                  onPress={() => setProfileImage(null)}
                >

                  <Text style={styles.removeImageText}>
                    Retirer la photo
                  </Text>

                </TouchableOpacity>

              )}

            </View>

            <TouchableOpacity
              style={styles.validateButton}
              activeOpacity={0.8}
              onPress={handleUpdateInfo}
            >

              <Check
                color="#FFFFFF"
                size={16}
                strokeWidth={2.5}
              />

              <Text style={styles.validateButtonText}>
                Valider
              </Text>

            </TouchableOpacity>

          </View>

        </ScrollView>

      </KeyboardAvoidingView>

    </SafeAreaView>

  );
}

// STYLES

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
    paddingBottom: 110,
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
    shadowOffset: {
      width: 0,
      height: 2,
    },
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
    overflow: 'hidden',
  },

  avatarImage: {
    width: 60,
    height: 60,
    borderRadius: 30,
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
    shadowOffset: {
      width: 0,
      height: 2,
    },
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

  previewImage: {
    width: 90,
    height: 90,
    borderRadius: 45,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#16793E',
  },

  removeImageButton: {
    alignSelf: 'flex-start',
    marginTop: 10,
    paddingVertical: 5,
  },

  removeImageText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#DC2626',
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
    shadowOffset: {
      width: 0,
      height: 3,
    },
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