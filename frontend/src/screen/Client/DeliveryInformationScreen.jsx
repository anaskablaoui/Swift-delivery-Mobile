import React, { useState } from 'react';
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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  MapPin,
} from 'lucide-react-native';

const DELIVERY_TYPES = ['Standard', 'Express', 'Fragile'];

export default function DeliveryInformationScreen({ navigation, route }) {
  const deliveryTitle = route?.params?.title || 'Livraison A';
  const statusLabel = route?.params?.status || 'En cours';

  const [deliveryType, setDeliveryType] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [postalCode, setPostalCode] = useState('');
  const [pickupName, setPickupName] = useState('');
  const [dropoffName, setDropoffName] = useState('');
  const [pickupPhone, setPickupPhone] = useState('');
  const [dropoffPhone, setDropoffPhone] = useState('');
  const [pickupLocation, setPickupLocation] = useState('Casablanca');
  const [dropoffLocation, setDropoffLocation] = useState('Casablanca');

  const handleValidate = () => {
    const payload = {
      deliveryType,
      postalCode,
      pickupName,
      dropoffName,
      pickupPhone,
      dropoffPhone,
      pickupLocation,
      dropoffLocation,
    };
    console.log('Informations validées :', payload);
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
            <Text style={styles.screenTitle}>{deliveryTitle}</Text>
            <View style={styles.statusPill}>
              <Text style={styles.statusText}>{statusLabel}</Text>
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
                navigation?.replace('DeliveryTracking', {
                  title: deliveryTitle,
                  status: statusLabel,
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
                      !deliveryType && styles.placeholderText,
                    ]}
                    numberOfLines={1}
                  >
                    {deliveryType || 'selectionner le type'}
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
                          setDeliveryType(type);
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
                  value={postalCode}
                  onChangeText={setPostalCode}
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
                  value={pickupName}
                  onChangeText={setPickupName}
                />
              </View>

              <View style={styles.col}>
                <Text style={styles.label}>Nom de depot</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Nom Prenom"
                  placeholderTextColor="#9CA3AF"
                  value={dropoffName}
                  onChangeText={setDropoffName}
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
                  value={pickupPhone}
                  onChangeText={setPickupPhone}
                />
              </View>

              <View style={styles.col}>
                <Text style={styles.label}>Telephone de depot</Text>
                <TextInput
                  style={styles.input}
                  placeholder="0616161666"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="phone-pad"
                  value={dropoffPhone}
                  onChangeText={setDropoffPhone}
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
                  value={pickupLocation}
                  onChangeText={setPickupLocation}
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
                  value={dropoffLocation}
                  onChangeText={setDropoffLocation}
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