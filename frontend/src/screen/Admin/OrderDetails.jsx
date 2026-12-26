import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Modal,
  Alert,
  ActivityIndicator,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import {
  ArrowLeft,
  MapPin,
  Package,
  Truck,
  Check,
  X,
  Navigation,
} from 'lucide-react-native';

import MapView, { Marker } from 'react-native-maps';

import AdminHeader from '../../Components/AdminHeader';

import axios from 'axios';
import { useAuth } from '../../Context/authContext';
import { retryRequest } from '../../services/retryRequest';

import API_URL from '../../services/apiConfig';

const TYPES = [
  { value: 'restaurant', label: 'Restaurant' },
  { value: 'pharmacie', label: 'Pharmacie' },
  { value: 'colis', label: 'Colis' },
  { value: 'courses', label: 'Courses' },
];

const REQUIRED_FIELDS = {
  type_commande: 'Type de livraison',
  nom_retrait: 'Nom du contact de retrait',
  adresse_retrait: 'Adresse de retrait',
  telephone_retrait: 'Téléphone de retrait',
  nom_livraison: 'Nom du contact de livraison',
  adresse_livraison: 'Adresse de livraison',
  telephone_livraison: 'Téléphone de livraison',
  distanceKM: 'Distance',
  instructionSpecial: 'Instructions',
};

// Composant pour les champs du formulaire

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
        value={String(value ?? '')}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#9CA3AF"
        keyboardType={keyboardType}
        multiline={multiline}
      />

      {error ? (
        <Text style={styles.errorMessage}>
          {error}
        </Text>
      ) : null}

    </View>
  );
}

// Composant de sélection sur la carte

function LocationModal({
  visible,
  onClose,
  onConfirm,
  initialLatitude,
  initialLongitude,
  initialAddress,
  title,
}) {

  const [coordinate, setCoordinate] = useState(null);
  const [address, setAddress] = useState('');

  const latitude = Number(initialLatitude);
  const longitude = Number(initialLongitude);

  const valid =
    initialLatitude != null &&
    initialLongitude != null &&
    initialLatitude !== '' &&
    initialLongitude !== '' &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    Math.abs(latitude) <= 90 &&
    Math.abs(longitude) <= 180;

  useEffect(() => {

    if (visible) {

      setCoordinate(
        valid ? { latitude, longitude } : null
      );

      setAddress(initialAddress || '');

    }

  }, [
    visible,
    initialLatitude,
    initialLongitude,
    initialAddress,
  ]);

  const confirmLocation = () => {

    if (!coordinate) {

      Alert.alert(
        'Attention',
        'Sélectionnez un point sur la carte.'
      );
      return;
    }


    if (!address.trim()) {

      Alert.alert(
        'Attention',
        'Veuillez saisir une adresse.'
      );

      return;
    }

    onConfirm({
      address: address.trim(),
      latitude: coordinate.latitude,
      longitude: coordinate.longitude,
    });

    onClose();
  };

  return (

    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
    >

      <SafeAreaView style={styles.modalContainer}>

        <View style={styles.modalHeader}>

          <Text style={styles.modalTitle}>
            {title}
          </Text>

          <TouchableOpacity onPress={onClose}>
            <X size={26} color="#1F2937" />
          </TouchableOpacity>

        </View>

        <Text style={styles.mapInstruction}>
          Appuyez sur la carte pour choisir une position.
        </Text>

        {visible && (

          <MapView
            style={styles.map}
            initialRegion={{
              latitude: valid ? latitude : 33.5731,
              longitude: valid ? longitude : -7.5898,
              latitudeDelta: 0.05,
              longitudeDelta: 0.05,
            }}
            onPress={event => {
              setCoordinate(
                event.nativeEvent.coordinate
              );
            }}
          >

            {coordinate && (

              <Marker
                coordinate={coordinate}
                draggable
                pinColor="#198754"
                onDragEnd={event => {
                  setCoordinate(
                    event.nativeEvent.coordinate
                  );
                }}
              />

            )}

          </MapView>

        )}

        <View style={styles.mapFooter}>

          <FormInput
            label="Adresse sélectionnée"
            value={address}
            onChangeText={setAddress}
            placeholder="Saisir l'adresse exacte"
            multiline
          />

          {coordinate && (

            <Text style={styles.coordinates}>
              Latitude : {coordinate.latitude.toFixed(6)}
              {'\n'}
              Longitude : {coordinate.longitude.toFixed(6)}
            </Text>

          )}

          <TouchableOpacity
            style={styles.validateButton}
            onPress={confirmLocation}
          >

            <Check size={21} color="#FFFFFF" />

            <Text style={styles.validateText}>
              Confirmer la position
            </Text>

          </TouchableOpacity>

        </View>

      </SafeAreaView>

    </Modal>

  );
}

// Page principale

export default function OrderDetails({
  route,
  navigation,
}) {

  const { authData, logout } = useAuth();
  const token = authData?.accessToken;

  const id = route?.params?.id;

  const [order, setOrder] = useState({});
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [showMapRetrait, setShowMapRetrait] =
    useState(false);

  const [showMapLivraison, setShowMapLivraison] =
    useState(false);

  // API : Récupérer les détails de la commande

  const fetchOrder = async () => {

    try {

      setLoading(true);
      setError('');

      if (id == null) {

        setError(
          'Identifiant de commande manquant.'
        );

        return;
      }

      if (!token) {

        setError(
          'Session absente. Reconnectez-vous.'
        );

        return;
      }

      const response = await axios.get(
        `${API_URL}/commandes/${id}`,
        {
          headers: {
            accessToken: token,
          },
          timeout: 15000,
        }
      ).catch((e) => retryRequest(e, logout));

      setOrder(response.data);

      console.log(
        'Commande récupérée :',
        id
      );

    } catch (err) {

      console.log(
        'Erreur détails commande :',
        err.message
      );

      console.log(
        'Status :',
        err.response?.status
      );

      console.log(
        'Backend :',
        err.response?.data
      );

      if (err.response?.status === 401) {

        setError(
          'Session refusée ou expirée. Reconnectez-vous.'
        );

      } else {

        setError(
          'Impossible de récupérer la commande.'
        );

      }

    } finally {

      setLoading(false);

    }
  };

  useEffect(() => {

    fetchOrder();

  }, [id, token]);

  // Modification d'un champ

  const updateField = (name, value) => {

    setOrder(previous => ({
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

    Object.keys(REQUIRED_FIELDS).forEach(field => {

      if (!String(order[field] ?? '').trim()) {

        newErrors[field] = 'Champ obligatoire';

      }

    });

    const distance = Number(
      String(order.distanceKM ?? '').replace(',', '.')
    );

    if (!Number.isFinite(distance) || distance <= 0) {

      newErrors.distanceKM =
        'La distance doit être positive.';

    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // API : Modifier la commande

  const onSubmit = async () => {

    if (saving) return;

    if (!token) {

      Alert.alert(
        'Session indisponible',
        'Veuillez vous reconnecter.'
      );

      return;
    }

    if (id == null) {

      Alert.alert(
        'Erreur',
        'Identifiant de commande manquant.'
      );

      return;
    }

    if (!validateForm()) {

      Alert.alert(
        'Formulaire incomplet',
        'Veuillez vérifier les champs obligatoires.'
      );

      return;
    }

    try {

      setSaving(true);

      const data = {
        ...order,
        distanceKM: Number(
          String(order.distanceKM).replace(',', '.')
        ),
      };

      const response = await axios.patch(
        `${API_URL}/commandes/${id}/assigner`,
        data,
        {
          headers: {
            accessToken: token,
          },
          timeout: 15000,
        }
      ).catch((e) => retryRequest(e, logout));

      console.log(
        'Commande modifiée :',
        response.status
      );

      Alert.alert(
        'Succès',
        'Commande enregistrée avec succès.',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );

    } catch (err) {

      console.log(
        'Erreur modification commande :',
        err.message
      );

      console.log(
        'Status :',
        err.response?.status
      );

      console.log(
        'Backend :',
        err.response?.data
      );

      if (err.response?.status === 401) {

        Alert.alert(
          'Session refusée ou expirée',
          'Veuillez vous reconnecter.'
        );

      } else {

        Alert.alert(
          'Erreur',
          err.response?.data?.message ||
          err.response?.data?.error ||
          'Impossible de modifier la commande.'
        );

      }

    } finally {

      setSaving(false);

    }
  };

  return (

    <SafeAreaView style={styles.container}>

      <AdminHeader title="Commande" />

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >

        <ArrowLeft size={21} color="#198754" />

        <Text style={styles.backText}>
          Retour aux commandes
        </Text>

      </TouchableOpacity>

      {loading ? (

        <View style={styles.center}>

          <ActivityIndicator
            size="large"
            color="#198754"
          />

          <Text style={styles.loadingText}>
            Chargement de la commande...
          </Text>

        </View>

      ) : error ? (

        <View style={styles.center}>

          <Text style={styles.errorMessage}>
            {error}
          </Text>

          <TouchableOpacity
            style={styles.validateButton}
            onPress={fetchOrder}
          >

            <Text style={styles.validateText}>
              Réessayer
            </Text>

          </TouchableOpacity>

        </View>

      ) : (

        <ScrollView
          style={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >

          <Text style={styles.pageTitle}>
            Commande #{id}
          </Text>

          <Text style={styles.subtitle}>
            Consulter et modifier la commande
          </Text>

          {/* Informations générales */}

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
                    order.type_commande === type.value &&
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
                      order.type_commande === type.value &&
                      styles.activeTypeText,
                    ]}
                  >
                    {type.label}
                  </Text>

                </TouchableOpacity>

              ))}

            </View>

            {errors.type_commande ? (

              <Text style={styles.errorMessage}>
                {errors.type_commande}
              </Text>

            ) : null}

          </View>

          {/* Point de retrait */}

          <View style={styles.card}>

            <View style={styles.sectionHeader}>

              <MapPin size={23} color="#198754" />

              <Text style={styles.sectionTitle}>
                Point de retrait
              </Text>

            </View>

            <FormInput
              label="Nom du contact"
              value={order.nom_retrait}
              onChangeText={value =>
                updateField('nom_retrait', value)
              }
              placeholder="Saisir le nom"
              error={errors.nom_retrait}
            />

            <FormInput
              label="Adresse"
              value={order.adresse_retrait}
              onChangeText={value =>
                updateField('adresse_retrait', value)
              }
              placeholder="Saisir l'adresse"
              multiline
              error={errors.adresse_retrait}
            />

            <TouchableOpacity
              style={styles.mapButton}
              onPress={() => setShowMapRetrait(true)}
            >

              <MapPin size={18} color="#198754" />

              <Text style={styles.mapButtonText}>
                Choisir le point de retrait
              </Text>

            </TouchableOpacity>

            <FormInput
              label="Téléphone"
              value={order.telephone_retrait}
              onChangeText={value =>
                updateField('telephone_retrait', value)
              }
              placeholder="06 / 07 XX XX XX XX"
              keyboardType="phone-pad"
              error={errors.telephone_retrait}
            />

          </View>

          {/* Point de livraison */}

          <View style={styles.card}>

            <View style={styles.sectionHeader}>

              <Truck size={23} color="#198754" />

              <Text style={styles.sectionTitle}>
                Point de livraison
              </Text>

            </View>

            <FormInput
              label="Nom du contact"
              value={order.nom_livraison}
              onChangeText={value =>
                updateField('nom_livraison', value)
              }
              placeholder="Saisir le nom"
              error={errors.nom_livraison}
            />

            <FormInput
              label="Adresse"
              value={order.adresse_livraison}
              onChangeText={value =>
                updateField('adresse_livraison', value)
              }
              placeholder="Saisir l'adresse"
              multiline
              error={errors.adresse_livraison}
            />

            <TouchableOpacity
              style={styles.mapButton}
              onPress={() =>
                setShowMapLivraison(true)
              }
            >

              <MapPin size={18} color="#198754" />

              <Text style={styles.mapButtonText}>
                Choisir le point de livraison
              </Text>

            </TouchableOpacity>

            <FormInput
              label="Téléphone"
              value={order.telephone_livraison}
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

          {/* Détails supplémentaires */}

          <View style={styles.card}>

            <View style={styles.sectionHeader}>

              <Navigation size={23} color="#198754" />

              <Text style={styles.sectionTitle}>
                Détails de livraison
              </Text>

            </View>

            <FormInput
              label="Distance (KM)"
              value={order.distanceKM}
              onChangeText={value =>
                updateField('distanceKM', value)
              }
              placeholder="Exemple : 12"
              keyboardType="decimal-pad"
              error={errors.distanceKM}
            />

            <FormInput
              label="Instructions spéciales"
              value={order.instructionSpecial}
              onChangeText={value =>
                updateField(
                  'instructionSpecial',
                  value
                )
              }
              placeholder="Instructions pour le livreur..."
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
                ? 'Enregistrement...'
                : 'Valider les modifications'}
            </Text>

          </TouchableOpacity>

          <View style={{ height: 25 }} />

        </ScrollView>

      )}

      {/* Carte de retrait */}

      <LocationModal
        visible={showMapRetrait}
        title="Point de retrait"
        initialLatitude={order.retrait_latitude}
        initialLongitude={order.retrait_longitude}
        initialAddress={order.adresse_retrait}
        onClose={() => setShowMapRetrait(false)}
        onConfirm={({ address, latitude, longitude }) => {

          updateField('adresse_retrait', address);
          updateField('retrait_latitude', latitude);
          updateField('retrait_longitude', longitude);

        }}
      />

      {/* Carte de livraison */}

      <LocationModal
        visible={showMapLivraison}
        title="Point de livraison"
        initialLatitude={order.livraison_latitude}
        initialLongitude={order.livraison_longitude}
        initialAddress={order.adresse_livraison}
        onClose={() => setShowMapLivraison(false)}
        onConfirm={({ address, latitude, longitude }) => {

          updateField('adresse_livraison', address);
          updateField('livraison_latitude', latitude);
          updateField('livraison_longitude', longitude);

        }}
      />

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
    fontSize: 25,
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

  errorMessage: {
    color: '#DC2626',
    fontSize: 12,
    marginTop: 6,
    marginBottom: 5,
  },

  typesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },

  typeButton: {
    paddingVertical: 11,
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

  mapButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#198754',
    backgroundColor: '#E7F3EB',
    borderRadius: 10,
    padding: 13,
    marginBottom: 17,
  },

  mapButtonText: {
    color: '#198754',
    fontSize: 13,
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

  modalContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },

  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },

  mapInstruction: {
    fontSize: 13,
    color: '#6B7280',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },

  map: {
    flex: 1,
    minHeight: 180,
  },

  mapFooter: {
    padding: 16,
  },

  coordinates: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 10,
  },

});
