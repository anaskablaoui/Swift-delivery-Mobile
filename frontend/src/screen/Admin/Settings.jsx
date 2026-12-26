
import React, {
  useEffect,
  useState,
  useCallback,
} from 'react';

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
  Settings as SettingsIcon,
  Wallet,
  Route,
  Truck,
  Save,
  RefreshCw,
  Info,
} from 'lucide-react-native';

import AdminHeader from '../../Components/AdminHeader';

import axios from 'axios';

import { useAuth } from '../../Context/authContext';
import { retryRequest } from '../../services/retryRequest';
import API_URL from '../../services/apiConfig';
// Composant pour les champs de tarification

function PriceInput({
  label,
  description,
  value,
  onChangeText,
  icon: Icon,
  error,
  disabled,
}) {

  return (

    <View style={styles.inputGroup}>

      <Text style={styles.label}>
        {label}
      </Text>

      <Text style={styles.description}>
        {description}
      </Text>

      <View
        style={[
          styles.inputContainer,
          error && styles.inputError,
        ]}
      >

        <Icon size={22} color="#198754" />

        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder="0.00"
          placeholderTextColor="#9CA3AF"
          keyboardType="decimal-pad"
          editable={!disabled}
        />

        <View style={styles.currencyContainer}>

          <Text style={styles.currencyText}>
            DHS
          </Text>

        </View>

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

export default function Settings({ navigation }) {

  const { authData, logout } = useAuth();

  const token = authData?.accessToken;

  const [setting, setSetting] = useState({
    prixbase: '',
    tarifKm: '',
    fraisLivreur: '',
  });

  const [errors, setErrors] = useState({});

  const [loading, setLoading] = useState(true);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState('');

  // API GET : Récupérer les paramètres

  const fetchSettings = useCallback(async (signal) => {

    try {

      setLoading(true);

      setError('');

      if (!token) {

        setError(
          'Session absente. Reconnectez-vous.'
        );

        return false;

      }

      const response = await axios.get(

        `${API_URL}/settings`,

        {
          headers: {
            accessToken: token,
          },

          timeout: 15000,

          signal,
        }

      ).catch((e) => retryRequest(e, logout));

      if (signal?.aborted) return false;

      const data = response.data;

      if (
        !data ||
        typeof data !== 'object' ||
        Array.isArray(data)
      ) {

        throw new Error(
          'Format de réponse inattendu.'
        );

      }

      setSetting({

        ...data,

        prixbase: String(data.prixbase ?? ''),

        tarifKm: String(data.tarifKm ?? ''),

        fraisLivreur: String(
          data.fraisLivreur ?? ''
        ),

      });

      setErrors({});

      console.log(
        'Paramètres récupérés avec succès'
      );

      return true;

    } catch (err) {

      if (signal?.aborted) return false;

      console.log(
        'Erreur Settings :',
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

      } else if (err.response?.status === 403) {

        setError(
          "Vous n'avez pas les droits nécessaires."
        );

      } else {

        setError(
          'Impossible de récupérer les paramètres.'
        );

      }

      return false;

    } finally {

      if (!signal?.aborted) {

        setLoading(false);

      }

    }

  }, [token]);

  // Chargement automatique des paramètres

  useEffect(() => {

    const controller = new AbortController();

    fetchSettings(controller.signal);

    return () => controller.abort();

  }, [fetchSettings]);

  // Modifier un champ

  const updateField = (name, value) => {

    setSetting(previous => ({
      ...previous,
      [name]: value,
    }));

    setErrors(previous => ({
      ...previous,
      [name]: '',
    }));

  };

  // Convertir les valeurs en nombres

  const toNumber = value => {

    return Number(
      String(value).trim().replace(',', '.')
    );

  };

  // Validation du formulaire

  const validateForm = () => {

    const newErrors = {};

    // Vérification du tarif de base

    if (!setting.prixbase.trim()) {

      newErrors.prixbase =
        'Le tarif de base est obligatoire.';

    } else if (

      !Number.isFinite(
        toNumber(setting.prixbase)
      ) ||

      toNumber(setting.prixbase) <= 0

    ) {

      newErrors.prixbase =
        'Le tarif doit être positif.';

    }

    // Vérification du tarif par kilomètre

    if (!setting.tarifKm.trim()) {

      newErrors.tarifKm =
        'Le tarif par kilomètre est obligatoire.';

    } else if (

      !Number.isFinite(
        toNumber(setting.tarifKm)
      ) ||

      toNumber(setting.tarifKm) <= 0

    ) {

      newErrors.tarifKm =
        'Le tarif doit être positif.';

    }

    // Vérification des frais du livreur

    if (

      setting.fraisLivreur.trim() &&

      (

        !Number.isFinite(
          toNumber(setting.fraisLivreur)
        ) ||

        toNumber(setting.fraisLivreur) < 0

      )

    ) {

      newErrors.fraisLivreur =
        'Veuillez saisir un montant valide.';

    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;

  };

  // API PUT : Enregistrer les paramètres

  const onSubmit = async () => {

    if (saving || loading) return;

    if (!token) {

      Alert.alert(
        'Session absente',
        'Veuillez vous reconnecter.'
      );

      return;

    }

    if (!validateForm()) {

      Alert.alert(
        'Informations invalides',
        'Veuillez vérifier les tarifs saisis.'
      );

      return;

    }

    try {

      setSaving(true);

      const data = {

        ...setting,

        prixbase: toNumber(setting.prixbase),

        tarifKm: toNumber(setting.tarifKm),

        fraisLivreur: setting.fraisLivreur.trim()
          ? toNumber(setting.fraisLivreur)
          : '',

      };

      await axios.put(

        `${API_URL}/settings`,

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
        'Paramètres enregistrés avec succès'
      );

      // Actualiser les paramètres après modification

      const refreshed = await fetchSettings();

      Alert.alert(

        'Succès',

        refreshed
          ? 'Les paramètres ont été enregistrés.'
          : 'Les paramètres ont été enregistrés, mais leur actualisation a échoué.'

      );

    } catch (err) {

      console.log(
        'Erreur modification Settings :',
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

      } else if (err.response?.status === 403) {

        Alert.alert(
          'Accès refusé',
          "Vous n'avez pas les droits nécessaires."
        );

      } else {

        Alert.alert(

          'Erreur',

          err.response?.data?.message ||
          err.response?.data?.error ||
          'Impossible de modifier les paramètres.'

        );

      }

    } finally {

      setSaving(false);

    }

  };

  return (

    <SafeAreaView style={styles.container}>

      <AdminHeader title="Paramètres" />

      {/* Bouton Retour */}

      <TouchableOpacity

        style={styles.backButton}

        onPress={() => navigation.goBack()}

        disabled={saving}

      >

        <ArrowLeft size={22} color="#198754" />

        <Text style={styles.backText}>
          Retour au profil
        </Text>

      </TouchableOpacity>

      {loading ? (

        <View style={styles.center}>

          <ActivityIndicator
            size="large"
            color="#198754"
          />

          <Text style={styles.loadingText}>
            Chargement des paramètres...
          </Text>

        </View>

      ) : error ? (

        <View style={styles.center}>

          <Text style={styles.errorMessage}>
            {error}
          </Text>

          <TouchableOpacity

            style={styles.saveButton}

            onPress={() => fetchSettings()}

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

            {/* En-tête de la page */}

            <View style={styles.pageHeader}>

              <View style={styles.headerIcon}>

                <SettingsIcon
                  size={40}
                  color="#198754"
                />

              </View>

              <Text style={styles.pageTitle}>
                Configuration système
              </Text>

              <Text style={styles.subtitle}>
                Gérez les tarifs de livraison
                de votre plateforme.
              </Text>

            </View>

            {/* Carte de configuration */}

            <View style={styles.card}>

              <View style={styles.sectionHeader}>

                <Wallet
                  size={24}
                  color="#198754"
                />

                <Text style={styles.sectionTitle}>
                  Tarification des livraisons
                </Text>

              </View>

              {/* Tarif de base */}

              <PriceInput

                label="Tarif de base"

                description="Montant de base d’une livraison."

                value={setting.prixbase}

                onChangeText={value =>
                  updateField('prixbase', value)
                }

                icon={Wallet}

                error={errors.prixbase}

                disabled={saving}

              />

              <View style={styles.separator} />

              {/* Tarif par kilomètre */}

              <PriceInput

                label="Tarif par kilomètre"

                description="Montant appliqué par kilomètre."

                value={setting.tarifKm}

                onChangeText={value =>
                  updateField('tarifKm', value)
                }

                icon={Route}

                error={errors.tarifKm}

                disabled={saving}

              />

              <View style={styles.separator} />

              {/* Frais du livreur */}

              <PriceInput

                label="Frais du livreur"

                description="Montant configuré pour le livreur."

                value={setting.fraisLivreur}

                onChangeText={value =>
                  updateField('fraisLivreur', value)
                }

                icon={Truck}

                error={errors.fraisLivreur}

                disabled={saving}

              />

            </View>

            {/* Message informatif */}

            <View style={styles.infoCard}>

              <Info
                size={23}
                color="#198754"
              />

              <Text style={styles.infoText}>
                Vérifiez les montants avant
                d’enregistrer les nouveaux tarifs
                de livraison.
              </Text>

            </View>

            {/* Bouton Enregistrer */}

            <TouchableOpacity

              style={[
                styles.saveButton,
                saving && styles.disabledButton,
              ]}

              onPress={onSubmit}

              disabled={saving}

            >

              {saving ? (

                <ActivityIndicator
                  color="#FFFFFF"
                />

              ) : (

                <Save
                  size={22}
                  color="#FFFFFF"
                />

              )}

              <Text style={styles.saveText}>

                {saving
                  ? 'Enregistrement...'
                  : 'Enregistrer les paramètres'}

              </Text>

            </TouchableOpacity>

            {/* Bouton Réinitialiser */}

            <TouchableOpacity

              style={styles.resetButton}

              onPress={() => fetchSettings()}

              disabled={saving}

            >

              <RefreshCw
                size={19}
                color="#198754"
              />

              <Text style={styles.resetText}>
                Réinitialiser les modifications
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

  pageHeader: {
    alignItems: 'center',
    marginBottom: 25,
  },

  headerIcon: {
    width: 85,
    height: 85,
    borderRadius: 43,
    backgroundColor: '#E7F3EB',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },

  pageTitle: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#1F2937',
    textAlign: 'center',
  },

  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 21,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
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
    marginBottom: 25,
  },

  sectionTitle: {
    flex: 1,
    fontSize: 17,
    fontWeight: 'bold',
    color: '#1F2937',
  },

  inputGroup: {
    marginBottom: 8,
  },

  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 6,
  },

  description: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 12,
    lineHeight: 18,
  },

  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E9EDF3',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 14,
    minHeight: 58,
    gap: 12,
  },

  input: {
    flex: 1,
    fontSize: 20,
    fontWeight: '600',
    color: '#1F2937',
    paddingVertical: 12,
  },

  currencyContainer: {
    backgroundColor: '#D1E7DD',
    borderRadius: 7,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },

  currencyText: {
    color: '#198754',
    fontSize: 13,
    fontWeight: 'bold',
  },

  separator: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 20,
  },

  inputError: {
    borderColor: '#DC2626',
  },

  errorText: {
    color: '#DC2626',
    fontSize: 12,
    marginTop: 7,
  },

  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E7F3EB',
    borderWidth: 1,
    borderColor: '#D1E7DD',
    borderRadius: 12,
    padding: 15,
    marginBottom: 20,
    gap: 12,
  },

  infoText: {
    flex: 1,
    color: '#198754',
    fontSize: 13,
    lineHeight: 20,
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

  disabledButton: {
    opacity: 0.6,
  },

  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#198754',
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    padding: 15,
    marginTop: 12,
    gap: 8,
  },

  resetText: {
    color: '#198754',
    fontSize: 14,
    fontWeight: '500',
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
