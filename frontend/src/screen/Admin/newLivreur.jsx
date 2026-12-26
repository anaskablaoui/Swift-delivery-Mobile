import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import {
  ArrowLeft,
  User,
  UserPlus,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  Truck,
  Bike,
  Car,
  Check,
} from 'lucide-react-native';

import AdminHeader from '../../Components/AdminHeader';
import axios from 'axios';
import { useAuth } from '../../Context/authContext';
import { retryRequest } from '../../services/retryRequest';

import API_URL from '../../services/apiConfig';


const initialValues = {
  nom: '',
  prenom: '',
  email: '',
  telephone: '',
  password: '',
  passwordConfirm: '',
  type_vehicule: '',
};

const VEHICLES = [
  { value: 'moto', label: 'Moto', icon: Bike },
  { value: 'voiture', label: 'Voiture', icon: Car },
  { value: 'velo', label: 'Vélo', icon: Bike },
];

// Composant réutilisable pour les champs

function FormInput({
  label,
  value,
  onChangeText,
  placeholder,
  icon: Icon,
  keyboardType = 'default',
  secure = false,
  error,
}) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>

      <View
        style={[
          styles.inputContainer,
          error && styles.inputError,
        ]}
      >
        <Icon size={20} color="#198754" />

        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#9CA3AF"
          keyboardType={keyboardType}
          secureTextEntry={secure && !showPassword}
          autoCapitalize={
            secure || keyboardType === 'email-address'
              ? 'none'
              : 'sentences'
          }
          autoCorrect={
            !secure && keyboardType !== 'email-address'
          }
        />

        {secure && (
          <TouchableOpacity
            accessibilityLabel={
              showPassword
                ? 'Masquer le mot de passe'
                : 'Afficher le mot de passe'
            }
            onPress={() =>
              setShowPassword(previous => !previous)
            }
          >
            {showPassword ? (
              <EyeOff size={20} color="#6B7280" />
            ) : (
              <Eye size={20} color="#6B7280" />
            )}
          </TouchableOpacity>
        )}
      </View>

      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : null}
    </View>
  );
}

// Page principale

export default function NewLivreur({ navigation }) {
  const { authData, logout } = useAuth();

  const token = authData?.accessToken;

  const [form, setForm] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // Modifier les champs du formulaire

  const updateField = (name, value) => {
    setForm(previous => ({
      ...previous,
      [name]: value,
    }));

    setErrors(previous => ({
      ...previous,
      [name]: '',
    }));
  };

  // Validation du formulaire

  const validateForm = () => {
    const newErrors = {};

    if (!form.nom.trim()) {
      newErrors.nom = 'Le nom est obligatoire.';
    }

    if (!form.prenom.trim()) {
      newErrors.prenom = 'Le prénom est obligatoire.';
    }

    if (!form.email.trim()) {
      newErrors.email = "L'email est obligatoire.";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        form.email.trim()
      )
    ) {
      newErrors.email = 'Email invalide.';
    }

    if (!form.telephone.trim()) {
      newErrors.telephone =
        'Le téléphone est obligatoire.';
    }

    if (!form.password.trim()) {
      newErrors.password =
        'Le mot de passe est obligatoire.';
    }

    if (!form.passwordConfirm) {
      newErrors.passwordConfirm =
        'Veuillez confirmer le mot de passe.';
    } else if (
      form.password !== form.passwordConfirm
    ) {
      newErrors.passwordConfirm =
        'Les mots de passe ne correspondent pas.';
    }

    if (!form.type_vehicule) {
      newErrors.type_vehicule =
        'Veuillez sélectionner un véhicule.';
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // API : Ajouter un nouveau livreur

  const onSubmit = async () => {
    if (saving) return;

    // Vérification du token

    if (!token) {
      Alert.alert(
        'Session absente',
        'Veuillez vous reconnecter.'
      );

      return;
    }

    // Vérification du formulaire

    if (!validateForm()) {
      Alert.alert(
        'Formulaire incomplet',
        'Veuillez vérifier les informations saisies.'
      );

      return;
    }

    try {
      setSaving(true);

      const data = {
        ...form,
        nom: form.nom.trim(),
        prenom: form.prenom.trim(),
        email: form.email.trim(),
        telephone: form.telephone.trim(),
      };

      console.log('API URL :', API_URL);

      // Appel direct au backend

      await axios.post(
        `${API_URL}/livreurs`,
        data,
        {
          headers: {
            accessToken: token,
            'Content-Type': 'application/json',
          },
          timeout: 15000,
        }
      ).catch((e) => retryRequest(e, logout));

      console.log(
        'Nouveau livreur ajouté avec succès'
      );

      Alert.alert(
        'Succès',
        'Le nouveau livreur a été ajouté avec succès.',
        [
          {
            text: 'OK',
            onPress: () => {
              setForm(initialValues);
              navigation.goBack();
            },
          },
        ],
        { cancelable: false }
      );

    } catch (error) {

      console.log('API URL :', API_URL);

      console.log(
        'Erreur NewLivreur :',
        error.message
      );

      console.log(
        'Status :',
        error.response?.status
      );

      console.log(
        'Backend :',
        error.response?.data?.message ||
        error.response?.data?.error ||
        'Aucun message détaillé'
      );

      if (error.response?.status === 401) {

        Alert.alert(
          'Session expirée',
          'Veuillez vous reconnecter.'
        );

      } else {

        Alert.alert(
          'Erreur',
          error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          "Impossible d'ajouter le livreur."
        );

      }

    } finally {

      setSaving(false);

    }
  };

  return (
    <SafeAreaView style={styles.container}>

      <AdminHeader title="Nouveau livreur" />

      {/* Bouton Retour */}

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
        disabled={saving}
      >
        <ArrowLeft size={22} color="#198754" />

        <Text style={styles.backText}>
          Retour aux livreurs
        </Text>
      </TouchableOpacity>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={
          Platform.OS === 'ios'
            ? 'padding'
            : undefined
        }
      >
        <ScrollView
          style={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >

          {/* En-tête de la page */}

          <View style={styles.pageHeader}>

            <View style={styles.headerIcon}>
              <UserPlus
                size={38}
                color="#198754"
              />
            </View>

            <Text style={styles.pageTitle}>
              Ajouter un livreur
            </Text>

            <Text style={styles.subtitle}>
              Créez un nouveau compte livreur.
            </Text>

          </View>

          {/* 1. Informations personnelles */}

          <View style={styles.card}>

            <View style={styles.sectionHeader}>

              <User size={23} color="#198754" />

              <Text style={styles.sectionTitle}>
                Informations personnelles
              </Text>

            </View>

            <FormInput
              label="Nom"
              value={form.nom}
              onChangeText={value =>
                updateField('nom', value)
              }
              placeholder="Entrez le nom"
              icon={User}
              error={errors.nom}
            />

            <FormInput
              label="Prénom"
              value={form.prenom}
              onChangeText={value =>
                updateField('prenom', value)
              }
              placeholder="Entrez le prénom"
              icon={User}
              error={errors.prenom}
            />

            <FormInput
              label="Email"
              value={form.email}
              onChangeText={value =>
                updateField('email', value)
              }
              placeholder="Entrez l'email"
              icon={Mail}
              keyboardType="email-address"
              error={errors.email}
            />

            <FormInput
              label="Téléphone"
              value={form.telephone}
              onChangeText={value =>
                updateField('telephone', value)
              }
              placeholder="06 / 07 XX XX XX XX"
              icon={Phone}
              keyboardType="phone-pad"
              error={errors.telephone}
            />

          </View>

          {/* 2. Informations professionnelles */}

          <View style={styles.card}>

            <View style={styles.sectionHeader}>

              <Truck size={23} color="#198754" />

              <Text style={styles.sectionTitle}>
                Informations professionnelles
              </Text>

            </View>

            <Text style={styles.label}>
              Type de véhicule
            </Text>

            <View style={styles.vehiclesContainer}>

              {VEHICLES.map(vehicle => {

                const Icon = vehicle.icon;

                const selected =
                  form.type_vehicule === vehicle.value;

                return (

                  <TouchableOpacity
                    key={vehicle.value}
                    style={[
                      styles.vehicleButton,
                      selected && styles.activeVehicle,
                    ]}
                    onPress={() =>
                      updateField(
                        'type_vehicule',
                        vehicle.value
                      )
                    }
                  >

                    <Icon
                      size={29}
                      color={
                        selected
                          ? '#FFFFFF'
                          : '#198754'
                      }
                    />

                    <Text
                      style={[
                        styles.vehicleText,
                        selected &&
                          styles.activeVehicleText,
                      ]}
                    >
                      {vehicle.label}
                    </Text>

                  </TouchableOpacity>

                );

              })}

            </View>

            {errors.type_vehicule ? (

              <Text style={styles.errorText}>
                {errors.type_vehicule}
              </Text>

            ) : null}

          </View>

          {/* 3. Sécurité du compte */}

          <View style={styles.card}>

            <View style={styles.sectionHeader}>

              <Lock size={23} color="#198754" />

              <Text style={styles.sectionTitle}>
                Sécurité du compte
              </Text>

            </View>

            <FormInput
              label="Mot de passe"
              value={form.password}
              onChangeText={value =>
                updateField('password', value)
              }
              placeholder="Entrez le mot de passe"
              icon={Lock}
              secure
              error={errors.password}
            />

            <FormInput
              label="Confirmer le mot de passe"
              value={form.passwordConfirm}
              onChangeText={value =>
                updateField('passwordConfirm', value)
              }
              placeholder="Confirmez le mot de passe"
              icon={Lock}
              secure
              error={errors.passwordConfirm}
            />

          </View>

          {/* Bouton Ajouter */}

          <TouchableOpacity
            style={[
              styles.saveButton,
              saving && { opacity: 0.6 },
            ]}
            onPress={onSubmit}
            disabled={saving}
          >

            {saving ? (

              <ActivityIndicator color="#FFFFFF" />

            ) : (

              <Check size={22} color="#FFFFFF" />

            )}

            <Text style={styles.saveText}>
              {saving
                ? 'Création en cours...'
                : 'Ajouter le livreur'}
            </Text>

          </TouchableOpacity>

          {/* Bouton Annuler */}

          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => navigation.goBack()}
            disabled={saving}
          >

            <Text style={styles.cancelText}>
              Annuler
            </Text>

          </TouchableOpacity>

          <View style={{ height: 25 }} />

        </ScrollView>

      </KeyboardAvoidingView>

    </SafeAreaView>
  );
}

// STYLES

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },

  content: {
    flex: 1,
    paddingHorizontal: 16,
  },

  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    marginBottom: 20,
  },

  backText: {
    color: '#198754',
    fontSize: 14,
    fontWeight: '500',
  },

  pageHeader: {
    alignItems: 'center',
    marginBottom: 25,
  },

  headerIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#E7F3EB',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
  },

  pageTitle: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#1F2937',
  },

  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 7,
    textAlign: 'center',
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 18,
    marginBottom: 20,
    elevation: 3,
    shadowColor: '#000000',
    shadowOpacity: 0.08,
    shadowRadius: 5,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 20,
  },

  sectionTitle: {
    flex: 1,
    fontSize: 17,
    fontWeight: 'bold',
    color: '#1F2937',
  },

  inputGroup: {
    marginBottom: 17,
  },

  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },

  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E9EDF3',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    paddingHorizontal: 14,
    minHeight: 50,
    gap: 10,
  },

  input: {
    flex: 1,
    fontSize: 15,
    color: '#1F2937',
    paddingVertical: 12,
  },

  inputError: {
    borderColor: '#DC2626',
  },

  errorText: {
    color: '#DC2626',
    fontSize: 12,
    marginTop: 6,
  },

  vehiclesContainer: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 7,
  },

  vehicleButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E7F3EB',
    borderWidth: 1,
    borderColor: '#D1E7DD',
    borderRadius: 12,
    paddingVertical: 18,
    gap: 10,
  },

  activeVehicle: {
    backgroundColor: '#198754',
    borderColor: '#198754',
  },

  vehicleText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#198754',
  },

  activeVehicleText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#198754',
    borderRadius: 12,
    padding: 16,
    gap: 10,
  },

  saveText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },

  cancelButton: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    padding: 15,
    marginTop: 12,
  },

  cancelText: {
    color: '#6B7280',
    fontSize: 15,
    fontWeight: '600',
  },

});