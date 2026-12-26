
import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  Truck,
  Bike,
  Car,
  Save,
  RefreshCw,
} from 'lucide-react-native';

import AdminHeader from '../../Components/AdminHeader';
import axios from 'axios';
import { useAuth } from '../../Context/authContext';
import { retryRequest } from '../../services/retryRequest';
import API_URL from '../../services/apiConfig';


const VEHICLES = [
  { value: 'moto', label: 'Moto', icon: Bike },
  { value: 'voiture', label: 'Voiture', icon: Car },
  { value: 'velo', label: 'Vélo', icon: Bike },
];

const initialValues = {
  nom: '',
  prenom: '',
  email: '',
  telephone: '',
  type_vehicule: '',
};

// Composant pour les champs du formulaire

function FormInput({
  label,
  value,
  onChangeText,
  placeholder,
  icon: Icon,
  keyboardType = 'default',
  error,
}) {
  return (
    <View style={styles.inputGroup}>

      <Text style={styles.label}>
        {label}
      </Text>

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
          autoCapitalize={
            keyboardType === 'email-address'
              ? 'none'
              : 'sentences'
          }
        />

      </View>

      {error ? (
        <Text style={styles.errorText}>
          {error}
        </Text>
      ) : null}

    </View>
  );
}

// Page principale

export default function LivreurDetails({
  route,
  navigation,
}) {

  const { authData, logout } = useAuth();

  const token = authData?.accessToken;

  const id = route?.params?.id;

  const [livreur, setLivreur] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  // API GET : Récupérer les informations du livreur

  useEffect(() => {

    const controller = new AbortController();

    const fetchLivreur = async () => {

      try {

        setLoading(true);
        setError('');

        if (id == null) {
          setError('Identifiant du livreur manquant.');
          return;
        }

        if (!token) {
          setError('Session absente. Reconnectez-vous.');
          return;
        }

        const response = await axios.get(
          `${API_URL}/livreurs/${id}`,
          {
            headers: {
              accessToken: token,
            },
            timeout: 15000,
            signal: controller.signal,
          }
        ).catch((e) => retryRequest(e, logout));

        if (controller.signal.aborted) return;

        const data = response.data;

        setLivreur({
          nom: data.User?.nom || '',
          prenom: data.User?.prenom || '',
          email: data.User?.email || '',
          telephone: String(
            data.User?.telephone ?? ''
          ),
          type_vehicule: data.type_vehicule || '',
        });

        setErrors({});

        console.log(
          'Informations du livreur récupérées avec succès'
        );

      } catch (err) {

        if (controller.signal.aborted) return;

        console.log(
          'Erreur LivreurDetails :',
          err.message
        );

        console.log(
          'Status :',
          err.response?.status
        );

        if (err.response?.status === 401) {

          setError(
            'Session refusée ou expirée. Reconnectez-vous.'
          );

        } else if (err.response?.status === 404) {

          setError('Livreur introuvable.');

        } else {

          setError(
            'Impossible de récupérer les informations du livreur.'
          );

        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }

    };

    fetchLivreur();

    return () => controller.abort();

  }, [id, token, retry]);

  // Modifier un champ

  const updateField = (name, value) => {

    setLivreur(previous => ({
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

    if (!livreur.nom.trim()) {
      newErrors.nom = 'Le nom est obligatoire.';
    }

    if (!livreur.prenom.trim()) {
      newErrors.prenom = 'Le prénom est obligatoire.';
    }

    if (!livreur.email.trim()) {

      newErrors.email = "L'email est obligatoire.";

    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        livreur.email.trim()
      )
    ) {

      newErrors.email = 'Email invalide.';

    }

    if (!livreur.telephone.trim()) {

      newErrors.telephone =
        'Le téléphone est obligatoire.';

    }

    if (!livreur.type_vehicule) {

      newErrors.type_vehicule =
        'Veuillez sélectionner un véhicule.';

    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;

  };

  // API PUT : Enregistrer les modifications

  const onSubmit = async () => {

    if (saving) return;

    if (!token) {

      Alert.alert(
        'Session absente',
        'Veuillez vous reconnecter.'
      );

      return;

    }

    if (id == null) {

      Alert.alert(
        'Erreur',
        'Identifiant du livreur manquant.'
      );

      return;

    }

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
        nom: livreur.nom.trim(),
        prenom: livreur.prenom.trim(),
        email: livreur.email.trim(),
        telephone: livreur.telephone.trim(),
        type_vehicule: livreur.type_vehicule,
      };

      await axios.put(
        `${API_URL}/livreurs/${id}`,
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
        'Livreur modifié avec succès'
      );

      Alert.alert(
        'Succès',
        'Les informations du livreur ont été modifiées.',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ],
        { cancelable: false }
      );

    } catch (err) {

      console.log(
        'Erreur modification livreur :',
        err.message
      );

      console.log(
        'Status :',
        err.response?.status
      );

      if (err.response?.status === 401) {

        Alert.alert(
          'Session expirée',
          'Veuillez vous reconnecter.'
        );

      } else if (err.response?.status === 404) {

        Alert.alert(
          'Erreur',
          'Livreur introuvable.'
        );

      } else {

        Alert.alert(
          'Erreur',
          err.response?.data?.message ||
          err.response?.data?.error ||
          'Impossible de modifier le livreur.'
        );

      }

    } finally {

      setSaving(false);

    }

  };

  return (

    <SafeAreaView style={styles.container}>

      <AdminHeader title="Détails du livreur" />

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

      {loading ? (

        <View style={styles.center}>

          <ActivityIndicator
            size="large"
            color="#198754"
          />

          <Text style={styles.loadingText}>
            Chargement du livreur...
          </Text>

        </View>

      ) : error ? (

        <View style={styles.center}>

          <Text style={styles.errorMessage}>
            {error}
          </Text>

          <TouchableOpacity
            style={styles.saveButton}
            onPress={() =>
              setRetry(previous => previous + 1)
            }
          >

            <RefreshCw
              size={20}
              color="#FFFFFF"
            />

            <Text style={styles.saveText}>
              Réessayer
            </Text>

          </TouchableOpacity>

        </View>

      ) : (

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
              Profil du livreur
            </Text>

            <Text style={styles.subtitle}>
              Consultez et modifiez ses informations.
            </Text>

            {/* Carte du profil */}

            <View style={styles.profileCard}>

              <View style={styles.avatar}>

                <User
                  size={55}
                  color="#198754"
                />

              </View>

              <Text style={styles.livreurName}>
                {livreur.nom} {livreur.prenom}
              </Text>

              <Text style={styles.livreurEmail}>
                {livreur.email}
              </Text>

              <View style={styles.roleBadge}>

                <Truck size={16} color="#198754" />

                <Text style={styles.roleText}>
                  Livreur
                </Text>

              </View>

            </View>

            {/* Informations personnelles */}

            <View style={styles.card}>

              <View style={styles.sectionHeader}>

                <User size={23} color="#198754" />

                <Text style={styles.sectionTitle}>
                  Informations personnelles
                </Text>

              </View>

              <FormInput
                label="Nom"
                value={livreur.nom}
                onChangeText={value =>
                  updateField('nom', value)
                }
                placeholder="Entrez le nom"
                icon={User}
                error={errors.nom}
              />

              <FormInput
                label="Prénom"
                value={livreur.prenom}
                onChangeText={value =>
                  updateField('prenom', value)
                }
                placeholder="Entrez le prénom"
                icon={User}
                error={errors.prenom}
              />

              <FormInput
                label="Email"
                value={livreur.email}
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
                value={livreur.telephone}
                onChangeText={value =>
                  updateField('telephone', value)
                }
                placeholder="06 / 07 XX XX XX XX"
                icon={Phone}
                keyboardType="phone-pad"
                error={errors.telephone}
              />

            </View>

            {/* Informations professionnelles */}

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
                    livreur.type_vehicule === vehicle.value;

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

            {/* Bouton Enregistrer */}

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

                <Save size={22} color="#FFFFFF" />

              )}

              <Text style={styles.saveText}>

                {saving
                  ? 'Enregistrement...'
                  : 'Enregistrer les modifications'}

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

      )}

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

  pageTitle: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#1F2937',
  },

  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 5,
    marginBottom: 20,
  },

  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 25,
    alignItems: 'center',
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

  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#E7F3EB',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#D1E7DD',
    marginBottom: 15,
  },

  livreurName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1F2937',
    textAlign: 'center',
  },

  livreurEmail: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 7,
    textAlign: 'center',
  },

  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E7F3EB',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 8,
    marginTop: 15,
    gap: 7,
  },

  roleText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#198754',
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
    fontSize: 14,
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

  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },

  loadingText: {
    color: '#6B7280',
    marginTop: 15,
  },

  errorMessage: {
    color: '#DC2626',
    textAlign: 'center',
    marginBottom: 20,
  },

});
