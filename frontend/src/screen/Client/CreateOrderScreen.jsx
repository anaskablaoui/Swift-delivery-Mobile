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
  Modal,
  Alert,
  
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Package,
  MapPin,
  FileText,
  X,
} from 'lucide-react-native';
import axios from 'axios';
import { useAuth } from '../../Context/authContext';
import { retryRequest } from '../../services/retryRequest';

import MapView from 'react-native-maps';
import { coords } from '../../services/LocationService';
import { adresssToCoords } from '../../services/LocationService';
import API_URL from '../../services/apiConfig';

// Valeurs de l'ENUM type_commande côté backend
const DELIVERY_TYPES = ['restaurant', 'pharmacie', 'colis', 'courses'];


export default function CreateOrderScreen({ navigation }) {
  // General
  const [deliveryType, setDeliveryType] = useState('');
  const [typeDropdownOpen, setTypeDropdownOpen] = useState(false);

  // Point de retrait
  const [pickupContact, setPickupContact] = useState('');
  const [pickupAddress, setPickupAddress] = useState('');
  const [pickupCoords, setPickupCoords] = useState(null);
  const [pickupPhone, setPickupPhone] = useState('');

  // Point de dépôt
  const [dropoffContact, setDropoffContact] = useState('');
  const [dropoffAddress, setDropoffAddress] = useState('');
  const [dropoffCoords, setDropoffCoords] = useState(null);
  const [dropoffPhone, setDropoffPhone] = useState('');

  // Détails
  const [postalCode, setPostalCode] = useState('');
  const [driverNotes, setDriverNotes] = useState('');
  const [myLocation, setMyLocation] = useState(null);

  // Placeholder modal state until you wire your map API
  const [mapTarget, setMapTarget] = useState(null); // 'pickup' | 'dropoff' | null

  const {authData, logout} = useAuth()

  const handleOpenMapPicker = (target) => {
    setMapTarget(target);
    // Hook your map modal / screen here and set pickupCoords / dropoffCoords + address
  };

  const handleConfirmPlaceholderMap = () => {
    if (mapTarget === 'pickup') {
      setPickupCoords(myLocation);
      fetch(`https://nominatim.openstreetmap.org/reverse?lat=${myLocation.latitude}&lon=${myLocation.longitude}&format=jsonv2&addressdetails=1`)
        .then((response)=>
          response.json()
        ).then((data)=>{
          setPickupAddress(data.display_name)
        })
        .catch((e)=>{
          console.log('erreur api ',e)
        })
    } else if (mapTarget === 'dropoff') {
      setDropoffCoords(myLocation);
      fetch(`https://nominatim.openstreetmap.org/reverse?lat=${myLocation.latitude}&lon=${myLocation.longitude}&format=jsonv2&addressdetails=1`)
        .then((response)=>
          response.json()
        ).then((data)=>{
          setDropoffAddress(data.display_name)
        })
        .catch((e)=>{
          console.log('erreur api ',e)
        })
    }
    setMapTarget(null);
  };

  const handleSubmit = async () => {
    
    const pickupLocation = pickupCoords ?? await adressToCoords(pickupAddress);
    const dropoffLocation = dropoffCoords ?? await adressToCoords(dropoffAddress);

    const payload = {
    type_commande: deliveryType,
    nom_retrait: pickupContact,
    adresse_retrait: pickupAddress,
    latitude_retrait: pickupLocation.latitude ,
    longitude_retrait: pickupLocation.longitude ,
    telephone_retrait: pickupPhone,
    nom_livraison: dropoffContact,
    adresse_livraison: dropoffAddress,
    latitude_livraison: dropoffLocation.latitude ,
    longitude_livraison: dropoffLocation.longitude ,
    telephone_livraison: dropoffPhone,
    instructionSpecial: driverNotes,
    codePostal: postalCode,
    };

    axios.post(`${API_URL}/commandes`, payload, {headers: {accessToken: authData?.accessToken}}).catch((e) => retryRequest(e, logout))
      .then((response)=>{
        console.log('created successfully');
        navigation.goBack()
      }).catch((e)=>{
        console.log('erreur de creation ', e?.response?.data || e.message);
      })
    console.log('Informations validées :', payload);
  };

  // prendre localistion de l'utilisateur 
  
  useEffect( ()=>{
    const getLocation = async ()=>{
    const loc = await coords();

    if (loc){
      setMyLocation({
        latitude: loc.coords.latitude,
        longitude : loc.coords.longitude
      })
    }
  } 
  getLocation()
  },[])
  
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
          {/* Top Header: Back + Nouvelle commande + Valider */}
          <View style={styles.topHeader}>
            <TouchableOpacity
              style={styles.backBtn}
              activeOpacity={0.75}
              onPress={() => navigation?.goBack()}
            >
              <ArrowLeft color="#0F172A" size={22} />
            </TouchableOpacity>

            <Text style={styles.headerTitle} numberOfLines={1}>
              Nouvelle commande
            </Text>

            <TouchableOpacity
              style={styles.validateHeaderBtn}
              activeOpacity={0.85}
              onPress={handleSubmit}
            >
              <Text style={styles.validateHeaderText}>Valider</Text>
            </TouchableOpacity>
          </View>

          {/* Section 1: Information générale */}
          <View style={[styles.card, styles.generalCardZIndex]}>
            <Text style={styles.sectionTitle}>Information générale</Text>

            <Text style={styles.label}>type de livraison</Text>
            <TouchableOpacity
              style={styles.selectInput}
              activeOpacity={0.8}
              onPress={() => setTypeDropdownOpen(!typeDropdownOpen)}
            >
              <Text
                style={[
                  styles.selectText,
                  !deliveryType && styles.placeholderText,
                ]}
              >
                {deliveryType || 'selectionner le type'}
              </Text>
              {typeDropdownOpen ? (
                <ChevronUp color="#334155" size={18} />
              ) : (
                <ChevronDown color="#334155" size={18} />
              )}
            </TouchableOpacity>

            {typeDropdownOpen && (
              <View style={styles.dropdownMenu}>
                {DELIVERY_TYPES.map((item) => (
                  <TouchableOpacity
                    key={item}
                    style={[
                      styles.dropdownItem,
                      deliveryType === item && styles.dropdownItemActive,
                    ]}
                    onPress={() => {
                      setDeliveryType(item);
                      setTypeDropdownOpen(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.dropdownItemText,
                        deliveryType === item && styles.dropdownItemTextActive,
                      ]}
                    >
                      {item}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          {/* Section 2: Point de retrait */}
          <View style={styles.card}>
            <View style={styles.sectionHeaderRow}>
              <Package color="#16793E" size={18} strokeWidth={2.2} />
              <Text style={styles.sectionTitleInline}>Point de retrait</Text>
            </View>

            <Text style={styles.label}>Nom du contact</Text>
            <TextInput
              style={styles.input}
              placeholder="saisir le nom"
              placeholderTextColor="#9CA3AF"
              value={pickupContact}
              onChangeText={setPickupContact}
            />

            <Text style={[styles.label, styles.fieldSpacing]}>adresse</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="saisir adresse"
              placeholderTextColor="#9CA3AF"
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              value={pickupAddress}
              onChangeText={setPickupAddress}
            />

            <TouchableOpacity
              style={styles.mapPickerBtn}
              activeOpacity={0.8}
              onPress={() => handleOpenMapPicker('pickup')}
            >
              <Package color="#16793E" size={16} strokeWidth={2.2} />
              <Text style={styles.mapPickerBtnText}>
                {pickupCoords
                  ? 'Point de retrait sélectionné (Modifier)'
                  : 'Choisir le point de retrait'}
              </Text>
            </TouchableOpacity>

            <Text style={[styles.label, styles.fieldSpacing]}>telephone</Text>
            <TextInput
              style={styles.input}
              placeholder="06/07 ********"
              placeholderTextColor="#9CA3AF"
              keyboardType="phone-pad"
              value={pickupPhone}
              onChangeText={setPickupPhone}
            />
          </View>

          {/* Section 3: Point de dépôt */}
          <View style={styles.card}>
            <View style={styles.sectionHeaderRow}>
              <MapPin color="#16793E" size={18} strokeWidth={2.2} />
              <Text style={styles.sectionTitleInline}>Point de dépôt</Text>
            </View>

            <Text style={styles.label}>Nom du contact</Text>
            <TextInput
              style={styles.input}
              placeholder="saisir le nom"
              placeholderTextColor="#9CA3AF"
              value={dropoffContact}
              onChangeText={setDropoffContact}
            />

            <Text style={[styles.label, styles.fieldSpacing]}>adresse</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="saisir adresse"
              placeholderTextColor="#9CA3AF"
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              value={dropoffAddress}
              onChangeText={setDropoffAddress}
            />

            <TouchableOpacity
              style={styles.mapPickerBtn}
              activeOpacity={0.8}
              onPress={() => handleOpenMapPicker('dropoff')}
            >
              <Package color="#16793E" size={16} strokeWidth={2.2} />
              <Text style={styles.mapPickerBtnText}>
                {dropoffCoords
                  ? 'Point de livraison sélectionné (Modifier)'
                  : 'Choisir le point de livraison'}
              </Text>
            </TouchableOpacity>

            <Text style={[styles.label, styles.fieldSpacing]}>telephone</Text>
            <TextInput
              style={styles.input}
              placeholder="06/07 ********"
              placeholderTextColor="#9CA3AF"
              keyboardType="phone-pad"
              value={dropoffPhone}
              onChangeText={setDropoffPhone}
            />
          </View>

          {/* Section 4: Détails */}
          <View style={styles.card}>
            <View style={styles.sectionHeaderRow}>
              <FileText color="#16793E" size={18} strokeWidth={2.2} />
              <Text style={styles.sectionTitleInline}>details</Text>
            </View>

            <Text style={styles.label}>code Postal:</Text>
            <TextInput
              style={styles.input}
              placeholder="code postal"
              placeholderTextColor="#9CA3AF"
              keyboardType="number-pad"
              value={postalCode}
              onChangeText={setPostalCode}
            />

            <Text style={[styles.label, styles.fieldSpacing]}>informations</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="saisir des details pour le livreur"
              placeholderTextColor="#9CA3AF"
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              value={driverNotes}
              onChangeText={setDriverNotes}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Placeholder Map Modal (replace with your map API picker) */}
      <Modal
        visible={!!mapTarget}
        transparent
        animationType="fade"
        onRequestClose={() => setMapTarget(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {mapTarget === 'pickup'
                  ? 'Choisir le point de retrait'
                  : 'Choisir le point de livraison'}
              </Text>
              <TouchableOpacity onPress={() => setMapTarget(null)}>
                <X color="#475569" size={20} />
              </TouchableOpacity>
            </View>

           {/* afficher mapView ici */}
            <View style={styles.mapBoxPlaceholder}>
           <MapView
            style= {StyleSheet.absoluteFill}
            initialRegion={{
              latitude:myLocation?.latitude,
              longitude:myLocation?.longitude,
              latitudeDelta:0.01,
              longitudeDelta:0.01
            }}
            onRegionChangeComplete={(region)=>{
              setMyLocation({
                latitude:region.latitude,
                longitude:region.longitude  
              })
            }}
           >


            

           </MapView>
           <View
              pointerEvents="none"
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                marginLeft: -15,
                marginTop: -30,
              }}
            >
              <MapPin size={30} color="#16793E" />
            </View>
            </View>
            <TouchableOpacity
              style={styles.modalConfirmBtn}
              onPress={handleConfirmPlaceholderMap}
            >
              <Text style={styles.modalConfirmText}>Confirmer la position</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
    paddingTop: 14,
    paddingBottom: 36,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
    gap: 10,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  headerTitle: {
    flex: 1,
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.4,
  },
  validateHeaderBtn: {
    backgroundColor: '#16793E',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
    shadowColor: '#16793E',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  validateHeaderText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  card: {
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
  generalCardZIndex: {
    zIndex: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 12,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  sectionTitleInline: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 6,
  },
  fieldSpacing: {
    marginTop: 12,
  },
  input: {
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 44,
    fontSize: 13.5,
    color: '#0F172A',
  },
  textArea: {
    height: 78,
    paddingTop: 10,
  },
  selectInput: {
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectText: {
    fontSize: 13.5,
    fontWeight: '500',
    color: '#0F172A',
  },
  placeholderText: {
    color: '#64748B',
  },
  dropdownMenu: {
    marginTop: 6,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  dropdownItem: {
    paddingVertical: 11,
    paddingHorizontal: 14,
  },
  dropdownItemActive: {
    backgroundColor: '#ECFDF5',
  },
  dropdownItemText: {
    fontSize: 13.5,
    color: '#334155',
    fontWeight: '500',
  },
  dropdownItemTextActive: {
    color: '#16793E',
    fontWeight: '700',
  },
  mapPickerBtn: {
    marginTop: 10,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: 10,
    paddingVertical: 11,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  mapPickerBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#16793E',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  mapBoxPlaceholder: {
    height: 220,
    backgroundColor: '#E2E8F0',
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  mapPlaceholderTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 8,
  },
  mapPlaceholderSubtitle: {
    fontSize: 12,
    color: '#475569',
    textAlign: 'center',
    marginTop: 4,
  },
  modalConfirmBtn: {
    backgroundColor: '#16793E',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalConfirmText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});