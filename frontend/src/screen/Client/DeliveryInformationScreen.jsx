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
  DevSettings,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  MapPin,
} from 'lucide-react-native';
import { useAuth } from '../../Context/authContext';
import { retryRequest } from '../../services/retryRequest';
import axios from 'axios';
import API_URL from '../../services/apiConfig';

// Valeurs de l'ENUM type_commande côté backend
const DELIVERY_TYPES = ['restaurant', 'pharmacie', 'colis', 'courses'];

export default function DeliveryInformationScreen({ navigation, route }) {
  const  id = route?.params?.id;

  const [commande, setCommande] = useState(null);
  const {authData, logout} = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);

  // Met à jour un champ de la commande quand l'utilisateur modifie un input
  const updateField = (field, value) => {
    setCommande((prev) => ({ ...prev, [field]: value }));
  };

  useEffect(()=>{
    if (!id) return;
     if (!authData?.accessToken) {
      setErrorMessage('Votre session est expirée. Veuillez vous reconnecter.');
      setIsLoading(false);
      return;
    }

    axios.get(`${API_URL}/commandes/${id}`  ,{ headers: {accessToken:authData.accessToken}}).catch((e) => retryRequest(e, logout))
      .then((response) =>{
        if(response.data)
        {
          setCommande(response.data)
        }
        setErrorMessage('')
      })
      .catch((e)=>{
        console.error('Erreur lors du chargement des commandes :', e);
        setErrorMessage('Impossible de charger vos commandes.');
      })
      .finally(() => setIsLoading(false))
  },[id, authData?.accessToken])

  const handleValidate = () => {
    const payload = {
      type_commande: commande?.type_commande,
      codePostal: commande?.codePostal,
      nom_retrait: commande?.nom_retrait,
      nom_livraison: commande?.nom_livraison,
      telephone_retrait: commande?.telephone_retrait,
      telephone_livraison: commande?.telephone_livraison,
      adresse_retrait: commande?.adresse_retrait,
      adresse_livraison: commande?.adresse_livraison,
    };
    console.log('Informations validées :', payload);

    axios.put(`${API_URL}/commandes/${id}`  ,payload,{ headers: {accessToken:authData.accessToken}}).catch((e) => retryRequest(e, logout))
      .then((response)=>{
        console.log('it worked');
        DevSettings.reload();
      })
  };

  const handleDelete =()=>{
    axios.delete(`${API_URL}/commandes/${id}`,{headers: {accessToken:authData.accessToken}}).catch((e) => retryRequest(e, logout))
      .then((response)=>{
        console.log('commande delted');
      })
  }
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
          {/* Top Back Bar */}
          <TouchableOpacity
            style={styles.backButton}
            activeOpacity={0.75}
            onPress={() => navigation?.goBack()}
          >
            <ArrowLeft color="#0F172A" size={22} />
            <Text style={styles.backText}>Retour</Text>
          </TouchableOpacity>

          {/* Header: Title + Status Badge */}
          <View style={styles.headerRow}>
            <Text style={styles.screenTitle}>Commande #{commande?.id}</Text>
            <View style={styles.statusPill}>
              <Text style={styles.statusText}>{commande?.Statut}</Text>
            </View>
          </View>

          {/* Segmented Switcher: Information (Active) / Suivre */}
          <View style={styles.segmentContainer}>
            <TouchableOpacity
              style={[styles.segmentBtn, styles.segmentBtnActive]}
              activeOpacity={0.85}
            >
              <Text style={[styles.segmentText, styles.segmentTextActive]}>
                Information
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.segmentBtn}
              activeOpacity={0.85}
              onPress={() =>
                navigation?.replace('DeliveryTrackingScreen', {
                  id: commande?.id,
                  title: `Commande #${commande?.id}`,
                  status: commande?.Statut,
                })
              }
            >
              <Text style={styles.segmentText}>Suivre</Text>
            </TouchableOpacity>
          </View>

          {/* Form Card */}
          <View style={styles.card}>
            {/* Row 1: Type livraison | Code postal */}
            <View style={styles.row}>
              <View style={[styles.col, styles.dropdownZIndex]}>
                <Text style={styles.label}>Type livraison</Text>
                <TouchableOpacity
                  style={styles.selectBox}
                  activeOpacity={0.8}
                  onPress={() => setDropdownOpen(!dropdownOpen)}
                >
                  <Text
                    style={[
                      styles.selectText,
                      !commande?.type_commande && styles.placeholderText,
                    ]}
                    numberOfLines={1}
                  >
                    {commande?.type_commande || 'selectionner le type'}
                  </Text>
                  {dropdownOpen ? (
                    <ChevronUp color="#111827" size={16} />
                  ) : (
                    <ChevronDown color="#111827" size={16} />
                  )}
                </TouchableOpacity>

                {dropdownOpen && (
                  <View style={styles.dropdownMenu}>
                    {DELIVERY_TYPES.map((type) => (
                      <TouchableOpacity
                        key={type}
                        style={styles.dropdownItem}
                        onPress={() => {
                          updateField('type_commande', type);
                          setDropdownOpen(false);
                        }}
                      >
                        <Text style={styles.dropdownItemText}>{type}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>

              <View style={styles.col}>
                <Text style={styles.label}>Code postal</Text>
                <TextInput
                  style={styles.input}
                  placeholder="ex: 20200"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="number-pad"
                  value={commande?.codePostal}
                  onChangeText={(v) => updateField('codePostal', v)}
                />
              </View>
            </View>

            {/* Row 2: Nom de retrait | Nom de depot */}
            <View style={styles.row}>
              <View style={styles.col}>
                <Text style={styles.label}>Nom de retrait</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Nom Prenom"
                  placeholderTextColor="#9CA3AF"
                  value={commande?.nom_retrait}
                  onChangeText={(v) => updateField('nom_retrait', v)}
                />
              </View>

              <View style={styles.col}>
                <Text style={styles.label}>Nom de depot</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Nom Prenom"
                  placeholderTextColor="#9CA3AF"
                  value={commande?.nom_livraison}
                  onChangeText={(v) => updateField('nom_livraison', v)}
                />
              </View>
            </View>

            {/* Row 3: Telephone de retrait | Telephone de depot */}
            <View style={styles.row}>
              <View style={styles.col}>
                <Text style={styles.label}>Telephone de retrait</Text>
                <TextInput
                  style={styles.input}
                  placeholder="0616161666"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="phone-pad"
                  value={commande?.telephone_retrait}
                  onChangeText={(v) => updateField('telephone_retrait', v)}
                />
              </View>

              <View style={styles.col}>
                <Text style={styles.label}>Telephone de depot</Text>
                <TextInput
                  style={styles.input}
                  placeholder="0616161666"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="phone-pad"
                  value={commande?.telephone_livraison}
                  onChangeText={(v) => updateField('telephone_livraison', v)}
                />
              </View>
            </View>

            {/* Row 4: Localisation de retrait | Localisation de depot */}
            <View style={[styles.row, { marginBottom: 0 }]}>
              <View style={styles.col}>
                <Text style={styles.label}>Localisation de retrait</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Casablanca"
                  placeholderTextColor="#9CA3AF"
                  value={commande?.adresse_retrait}
                  onChangeText={(v) => updateField('adresse_retrait', v)}
                />
                <TouchableOpacity
                  style={styles.mapBadgeBtn}
                  activeOpacity={0.8}
                  onPress={() => console.log('Ouvrir carte retrait')}
                >
                  <MapPin color="#16793E" size={13} />
                  <Text style={styles.mapBadgeText}>maps</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.col}>
                <Text style={styles.label}>Localisation de depot</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Casablanca"
                  placeholderTextColor="#9CA3AF"
                  value={commande?.adresse_livraison}
                  onChangeText={(v) => updateField('adresse_livraison', v)}
                />
                <TouchableOpacity
                  style={styles.mapBadgeBtn}
                  activeOpacity={0.8}
                  onPress={() => console.log('Ouvrir carte depot')}
                >
                  <MapPin color="#16793E" size={13} />
                  <Text style={styles.mapBadgeText}>maps</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Validate Button */}
          <View style={styles.submitRow}>
            <TouchableOpacity
              style={styles.validateButton}
              activeOpacity={0.85}
              onPress={handleValidate}
            >
              <Text style={styles.validateButtonText}>Valider</Text>
            </TouchableOpacity>
          </View>
          <View>
            <TouchableOpacity
            activeOpacity={0.85}
            onPress={handleDelete}
            >
              <Text> Supprimer</Text>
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
    paddingTop: 12,
    paddingBottom: 36,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    marginBottom: 12,
    paddingVertical: 4,
  },
  backText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  screenTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.5,
  },
  statusPill: {
    backgroundColor: '#F59E0B',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#111827',
  },
  segmentContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 4,
    marginBottom: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentBtnActive: {
    backgroundColor: '#16793E',
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
  },
  segmentTextActive: {
    color: '#FFFFFF',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 14,
  },
  col: {
    flex: 1,
  },
  dropdownZIndex: {
    zIndex: 20,
  },
  label: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 6,
  },
  input: {
    height: 40,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    paddingHorizontal: 10,
    fontSize: 13,
    color: '#111827',
    backgroundColor: '#F8FAFC',
  },
  selectBox: {
    height: 40,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    paddingHorizontal: 10,
    backgroundColor: '#F8FAFC',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
  },
  selectText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#111827',
    flexShrink: 1,
  },
  placeholderText: {
    color: '#6B7280',
  },
  dropdownMenu: {
    position: 'absolute',
    top: 68,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 6,
  },
  dropdownItem: {
    paddingVertical: 9,
    paddingHorizontal: 12,
  },
  dropdownItemText: {
    fontSize: 13,
    color: '#111827',
    fontWeight: '500',
  },
  mapBadgeBtn: {
    marginTop: 6,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  mapBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#16793E',
  },
  submitRow: {
    marginTop: 18,
    alignItems: 'flex-end',
  },
  validateButton: {
    backgroundColor: '#16793E',
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 22,
    shadowColor: '#16793E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  validateButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});