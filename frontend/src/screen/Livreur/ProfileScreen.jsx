import React, { useEffect, useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  KeyboardAvoidingView, Platform, StatusBar, Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { User, Lock, Phone, Mail, Camera, LogOut, Check } from 'lucide-react-native';
import axios from 'axios';
import API_URL from '../../services/apiConfig';
import { useAuth } from '../../Context/authContext';
import styles, { colors } from './styles';

export default function ProfileScreen({ navigation }) {
  const { authData, logout } = useAuth();
  const accessToken = authData?.accessToken;

  const [profileData, setProfileData] = useState({});
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [updatingPassword, setUpdatingPassword] = useState(false);
  const [updatingInfo, setUpdatingInfo] = useState(false);
  const [error, setError] = useState('');
  const [refreshIndex, setRefreshIndex] = useState(0);

  // Récupération du profil au montage ou après changement du token.
  useEffect(() => {
    setProfileData({});
    setEditPhone('');
    setEditEmail('');
    setError('');

    if (!accessToken) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);

    axios.get(`${API_URL}/auth/me`, {
      headers: { accessToken },
      signal: controller.signal,
    })
    .then(response => {
      if (controller.signal.aborted) return;

      setProfileData(response.data);
      setEditPhone(response.data.telephone ?? '');
      setEditEmail(response.data.email ?? '');
    })
    .catch(e => {
      if (controller.signal.aborted) return;
      setError('Impossible de récupérer le profil.');
      console.log('Statut de la requête :', e.response?.status);
    })
    .finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });

    return () => controller.abort();
  }, [accessToken, refreshIndex]);

  const handleUpdatePassword = () => {
    if (!accessToken || updatingPassword) return;

    if (!oldPassword || !newPassword || !confirmPassword) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs.');
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('Erreur', 'Les mots de passe ne correspondent pas.');
      return;
    }

    setUpdatingPassword(true);

    axios.put(`${API_URL}/auth/password`, {
      oldPassword, newPassword, confirmPassword,
    }, {
      headers: { accessToken },
    })
    .then(() => {
      Alert.alert('Succès', 'Mot de passe mis à jour avec succès !');
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    })
    .catch(e => {
      Alert.alert('Erreur', typeof e.response?.data?.message === 'string'
        ? e.response.data.message : 'Impossible de modifier le mot de passe.');
    })
    .finally(() => setUpdatingPassword(false));
  };

  const handleUpdateInfo = () => {
    if (!accessToken || updatingInfo) return;

    const telephone = editPhone.trim();
    const email = editEmail.trim();

    if (!telephone || !email) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs.');
      return;
    }

    setUpdatingInfo(true);

    axios.put(`${API_URL}/auth/me`, { telephone, email }, {
      headers: { accessToken },
    })
    .then(() => {
      setProfileData(previous => ({ ...previous, telephone, email }));
      setEditPhone(telephone);
      setEditEmail(email);
      Alert.alert('Succès', 'Informations personnelles mises à jour !');
    })
    .catch(e => {
      Alert.alert('Erreur', typeof e.response?.data?.message === 'string'
        ? e.response.data.message : 'Impossible de modifier les informations.');
    })
    .finally(() => setUpdatingInfo(false));
  };

  const handleImportImage = () => {
    Alert.alert('Photo de profil', "L'importation reste à implémenter.");
  };

  const handleLogout = async () => {
  try {
    await logout();
  } catch (e) {
    console.log('Erreur de déconnexion :', e.message);

    Alert.alert(
      'Erreur',
      'Impossible de se déconnecter.'
    );
  }
};

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Chargement du profil...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}>
        <ScrollView contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">

          <View style={[styles.row, styles.profileHeader]}>
            <Text style={[styles.title, styles.profileHeaderTitle]}>Profil</Text>
            <TouchableOpacity style={styles.profileLogout} onPress={handleLogout}>
              <LogOut color={colors.danger} size={18} />
              <Text style={styles.profileLogoutText}>Déconnexion</Text>
            </TouchableOpacity>
          </View>

          {!!error && (
            <View style={styles.profileError}>
              <Text style={styles.errorText}>{error}</Text>
              <TouchableOpacity style={styles.button}
                onPress={() => setRefreshIndex(previous => previous + 1)}>
                <Text style={styles.buttonText}>Réessayer</Text>
              </TouchableOpacity>
            </View>
          )}

          {!error && !!accessToken && (
            <>
              <View style={[styles.card, styles.row]}>
                <View style={styles.profileAvatarColumn}>
                  <View style={styles.profileAvatar}>
                    <User color={colors.primary} size={32} strokeWidth={2} />
                  </View>
                  <View style={styles.profileRole}>
                    <Text style={styles.profileRoleText}>
                      Rôle : {profileData.role ?? 'Livreur'}
                    </Text>
                  </View>
                </View>

                <View style={styles.profileInfo}>
                  <Text style={styles.profileName}>
                    {profileData.nom} {profileData.prenom}
                  </Text>
                  <View style={styles.profileMeta}>
                    <Mail color={colors.secondary} size={14} />
                    <Text style={styles.profileMetaText}>{profileData.email}</Text>
                  </View>
                  <View style={styles.profileMeta}>
                    <Phone color={colors.secondary} size={14} />
                    <Text style={styles.profileMetaText}>{profileData.telephone}</Text>
                  </View>
                </View>
              </View>

              <View style={styles.card}>
                <View style={[styles.row, styles.profileFormHeader]}>
                  <Lock color={colors.primary} size={18} />
                  <Text style={[styles.cardTitle, styles.profileFormTitle]}>
                    Changer le mot de passe
                  </Text>
                </View>

                <Text style={styles.label}>Ancien mot de passe :</Text>
                <TextInput style={styles.input} secureTextEntry
                  placeholder="••••••••" placeholderTextColor={colors.secondary}
                  value={oldPassword} autoCapitalize="none"
                  onChangeText={setOldPassword} editable={!updatingPassword} />

                <Text style={styles.label}>Nouveau mot de passe :</Text>
                <TextInput style={styles.input} secureTextEntry
                  placeholder="••••••••" placeholderTextColor={colors.secondary}
                  value={newPassword} autoCapitalize="none"
                  onChangeText={setNewPassword} editable={!updatingPassword} />

                <Text style={styles.label}>Confirmer le mot de passe :</Text>
                <TextInput style={styles.input} secureTextEntry
                  placeholder="••••••••" placeholderTextColor={colors.secondary}
                  value={confirmPassword} autoCapitalize="none"
                  onChangeText={setConfirmPassword} editable={!updatingPassword} />

                <TouchableOpacity style={[styles.button, styles.profileAction,
                    updatingPassword && styles.disabledButton]}
                  onPress={handleUpdatePassword} disabled={updatingPassword}>
                  {updatingPassword ? <ActivityIndicator color={colors.white} /> : (
                    <>
                      <Check color={colors.white} size={16} />
                      <Text style={styles.buttonText}>Valider</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>

              <View style={styles.card}>
                <View style={[styles.row, styles.profileFormHeader]}>
                  <User color={colors.primary} size={18} />
                  <Text style={[styles.cardTitle, styles.profileFormTitle]}>
                    Modifier les informations
                  </Text>
                </View>

                <Text style={styles.label}>Téléphone :</Text>
                <TextInput style={styles.input} keyboardType="phone-pad"
                  placeholder="0600606060" placeholderTextColor={colors.secondary}
                  value={editPhone} onChangeText={setEditPhone} editable={!updatingInfo} />

                <Text style={styles.label}>Email :</Text>
                <TextInput style={styles.input} keyboardType="email-address"
                  placeholder="nom@gmail.com" placeholderTextColor={colors.secondary}
                  autoCapitalize="none" value={editEmail}
                  onChangeText={setEditEmail} editable={!updatingInfo} />

                <Text style={styles.label}>Photo de profil :</Text>
                <TouchableOpacity style={[styles.row, styles.profileImport]}
                  onPress={handleImportImage}>
                  <Camera color={colors.secondary} size={16} />
                  <Text style={styles.profileImportText}>Importer une image</Text>
                </TouchableOpacity>

                <TouchableOpacity style={[styles.button, styles.profileAction,
                    updatingInfo && styles.disabledButton]}
                  onPress={handleUpdateInfo} disabled={updatingInfo}>
                  {updatingInfo ? <ActivityIndicator color={colors.white} /> : (
                    <>
                      <Check color={colors.white} size={16} />
                      <Text style={styles.buttonText}>Valider</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
