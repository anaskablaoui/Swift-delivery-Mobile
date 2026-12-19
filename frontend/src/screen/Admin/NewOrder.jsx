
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
  Package,
  MapPin,
  Truck,
  Navigation,
  Check,
} from 'lucide-react-native';

import AdminHeader from '../Components/AdminHeader';

import axios from 'axios';
import { useAuth } from '../../Context/authContext';

const BASE_URL = 'http://172.20.10.10:3000/api';

const TYPES = [
  { value: 'restaurant', label: 'Restaurant' },
  { value: 'pharmacie', label: 'Pharmacie' },
  { value: 'colis', label: 'Colis' },
  { value: 'courses', label: 'Courses' },
];

const initialValues = {
  type_commande: '',
  nom_retrait: '',
  adresse_retrait: '',
  telephone_retrait: '',
  nom_livraison: '',
  adresse_livraison: '',
  telephone_livraison: '',
  distanceKM: '',
  instructionSpecial: '',
};

// Composant réutilisable pour les champs

function FormInput({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = 'default',
  multiline = false,
  error,
}) {
  return (
    <View style={styles.inputGroup}>

      <Text style={styles.label}>
        {label}
      </Text>

      <TextInput
        style={[
          styles.input,
          multiline && styles.textArea,
          error && styles.inputError,
        ]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#9CA3AF"
        keyboardType={keyboardType}
        multiline={multiline}
      />

      {error ? (
        <Text style={styles.errorText}>
          {error}
        </Text>
      ) : null}

    </View>
  );
}

// Page principale

export default function NewOrder({ navigation }) {

  const { authData } = useAuth();
  const token = authData?.accessToken;

  const [form, setForm] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // Modifier un champ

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

    Object.keys(initialValues).forEach(field => {

      if (!String(form[field] ?? '').trim()) {
        newErrors[field] = 'Champ obligatoire';
      }

    });

    const distance = Number(
      form.distanceKM.replace(',', '.')
    );

    if (!Number.isFinite(distance) || distance <= 0) {

      newErrors.distanceKM =
        'La distance doit être positive.';

    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // API : Ajouter une commande

  const onSubmit = async () => {

    if (saving) return;

    if (!token) {
      Alert.alert(
        'Session indisponible',
        'Veuillez vous reconnecter.'
      );
      return;
    }

    if (!validateForm()) {

      Alert.alert(
        'Formulaire incomplet',
        'Veuillez remplir correctement tous les champs.'
      );

      return;
    }

    try {

      setSaving(true);

      const data = {
        ...form,
        distanceKM: Number(
          form.distanceKM.replace(',', '.')
        ),
      };

      // Appel direct à l'API avec Axios

      const response = await axios.post(
        `${BASE_URL}/commandes`,
        data,
        {
          headers: {
            accessToken: token,
          },
          timeout: 15000,
        }
      );

      console.log(
        'Commande créée :',
        response.status
      );

      Alert.alert(
        'Succès',
        'La commande a été créée avec succès.',
        [
          {
            text: 'OK',
            onPress: () => {
              setForm(initialValues);
              navigation.goBack();
            },
          },
        ]
      );

    } catch (error) {

      console.log(
        'Erreur création commande :',
        error.message
      );

      console.log(
        'Status :',
        error.response?.status
      );

      console.log(
        'Backend :',
        error.response?.data
      );

      if (error.response?.status === 401) {

        Alert.alert(
          'Session refusée ou expirée',
          'Veuillez vous reconnecter.'
        );

      } else {

        Alert.alert(
          'Erreur',
          error.response?.data?.message ||
          error.response?.data?.error ||
          'Impossible de créer la commande.'
        );

      }

    } finally {

      setSaving(false);

    }
  };

  return (

    <SafeAreaView style={styles.container}>

      <AdminHeader title="Nouvelle commande" />

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >

        <ArrowLeft size={21} color="#198754" />

        <Text style={styles.backText}>
          Retour aux commandes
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

          <Text style={styles.pageTitle}>
            Ajouter une commande
          </Text>

          <Text style={styles.subtitle}>
            Remplissez les informations de livraison.
          </Text>

          {/* 1. Informations générales */}

          <View style={styles.card}>

            <View style={styles.sectionHeader}>

              <Package size={23} color="#198754" />

              <Text style={styles.sectionTitle}>
                Informations générales
              </Text>

            </View>

            <Text style={styles.label}>
              Type de livraison
            </Text>

            <View style={styles.typesContainer}>

              {TYPES.map(type => (

                <TouchableOpacity
                  key={type.value}
                  style={[
                    styles.typeButton,
                    form.type_commande === type.value &&
                    styles.activeType,
                  ]}
                  onPress={() =>
                    updateField(
                      'type_commande',
                      type.value
                    )
                  }
                >

                  <Text
                    style={[
                      styles.typeText,
                      form.type_commande === type.value &&
                      styles.activeTypeText,
                    ]}
                  >
                    {type.label}
                  </Text>

                </TouchableOpacity>

              ))}

            </View>

            {errors.type_commande ? (

              <Text style={styles.errorText}>
                {errors.type_commande}
              </Text>

            ) : null}

          </View>

          {/* 2. Point de retrait */}

          <View style={styles.card}>

            <View style={styles.sectionHeader}>

              <MapPin size={23} color="#198754" />

              <Text style={styles.sectionTitle}>
                Point de retrait
              </Text>

            </View>

            <FormInput
              label="Nom du contact"
              value={form.nom_retrait}
              onChangeText={value =>
                updateField('nom_retrait', value)
              }
              placeholder="Saisir le nom"
              error={errors.nom_retrait}
            />

            <FormInput
              label="Adresse"
              value={form.adresse_retrait}
              onChangeText={value =>
                updateField('adresse_retrait', value)
              }
              placeholder="Saisir l'adresse de retrait"
              multiline
              error={errors.adresse_retrait}
            />

            <FormInput
              label="Téléphone"
              value={form.telephone_retrait}
              onChangeText={value =>
                updateField('telephone_retrait', value)
              }
              placeholder="06 / 07 XX XX XX XX"
              keyboardType="phone-pad"
              error={errors.telephone_retrait}
            />

          </View>

          {/* 3. Point de livraison */}

          <View style={styles.card}>

            <View style={styles.sectionHeader}>

              <Truck size={23} color="#198754" />

              <Text style={styles.sectionTitle}>
                Point de livraison
              </Text>

            </View>

            <FormInput
              label="Nom du contact"
              value={form.nom_livraison}
              onChangeText={value =>
                updateField('nom_livraison', value)
              }
              placeholder="Saisir le nom"
              error={errors.nom_livraison}
            />

            <FormInput
              label="Adresse"
              value={form.adresse_livraison}
              onChangeText={value =>
                updateField(
                  'adresse_livraison',
                  value
                )
              }
              placeholder="Saisir l'adresse de livraison"
              multiline
              error={errors.adresse_livraison}
            />

            <FormInput
              label="Téléphone"
              value={form.telephone_livraison}
              onChangeText={value =>
                updateField(
                  'telephone_livraison',
                  value
                )
              }
              placeholder="06 / 07 XX XX XX XX"
              keyboardType="phone-pad"
              error={errors.telephone_livraison}
            />

          </View>

          {/* 4. Détails de livraison */}

          <View style={styles.card}>

            <View style={styles.sectionHeader}>

              <Navigation size={23} color="#198754" />

              <Text style={styles.sectionTitle}>
                Détails de livraison
              </Text>

            </View>

            <FormInput
              label="Distance (KM)"
              value={form.distanceKM}
              onChangeText={value =>
                updateField('distanceKM', value)
              }
              placeholder="Exemple : 12"
              keyboardType="decimal-pad"
              error={errors.distanceKM}
            />

            <FormInput
              label="Instructions spéciales"
              value={form.instructionSpecial}
              onChangeText={value =>
                updateField(
                  'instructionSpecial',
                  value
                )
              }
              placeholder="Saisir les détails pour le livreur..."
              multiline
              error={errors.instructionSpecial}
            />

          </View>

          {/* Bouton Valider */}

          <TouchableOpacity
            style={[
              styles.validateButton,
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

            <Text style={styles.validateText}>
              {saving
                ? 'Création en cours...'
                : 'Créer la commande'}
            </Text>

          </TouchableOpacity>

          <View style={{ height: 25 }} />

        </ScrollView>

      </KeyboardAvoidingView>

    </SafeAreaView>

  );
}

// Styles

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
    marginBottom: 18,
  },

  backText: {
    color: '#198754',
    fontSize: 14,
    fontWeight: '500',
  },

  pageTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
  },

  subtitle: {
    color: '#6B7280',
    fontSize: 14,
    marginTop: 5,
    marginBottom: 20,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 18,
    marginBottom: 18,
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
    fontSize: 17,
    fontWeight: 'bold',
    color: '#1F2937',
  },

  inputGroup: {
    marginBottom: 15,
  },

  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },

  input: {
    backgroundColor: '#E9EDF3',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
    color: '#1F2937',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },

  textArea: {
    minHeight: 90,
    textAlignVertical: 'top',
  },

  inputError: {
    borderColor: '#DC2626',
  },

  errorText: {
    color: '#DC2626',
    fontSize: 12,
    marginTop: 6,
  },

  typesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },

  typeButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#F3F4F6',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },

  activeType: {
    backgroundColor: '#198754',
    borderColor: '#198754',
  },

  typeText: {
    color: '#6B7280',
    fontSize: 14,
  },

  activeTypeText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },

  validateButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#198754',
    padding: 16,
    borderRadius: 12,
    gap: 10,
    marginTop: 10,
  },

  validateText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },

});
