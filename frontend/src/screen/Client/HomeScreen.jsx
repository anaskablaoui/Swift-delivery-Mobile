import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
} from 'react-native';
import {
  Truck,
  Bell,
  Plus,
  Package,
  User,
  Check,
  Clock,
  MapPin,
  ChevronRight,
} from 'lucide-react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../Context/authContext';
import { retryRequest } from '../../services/retryRequest';
import API_URL from '../../services/apiConfig';


export default function HomeScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState('home');
  const [todayDelivery, setTodayDelivery] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const {authData, logout} = useAuth()
  useEffect(()=>{
    if (!authData?.accessToken) {
      setErrorMessage('Votre session est expirée. Veuillez vous reconnecter.');
      setIsLoading(false);
      return;
    }

        axios.get(`${API_URL}/commandes`, {
      headers: { accessToken: authData.accessToken },
    }).catch((e) => retryRequest(e, logout))
      .then((response) => {
        if (!Array.isArray(response.data)) {
          throw new Error('La réponse des commandes doit être une liste.');
        }
        
        setTodayDelivery(response.data.filter(
          commande => commande.Statut ==='assignee' || commande.Statut === 'en_retrait' || commande.Statut === 'recuperee'
        ));
        setErrorMessage('');
      })
      .catch((error) => {
        console.error('Erreur lors du chargement des commandes :', error);
        setErrorMessage('Impossible de charger vos commandes.');
      })
      .finally(() => setIsLoading(false));
  },[authData?.accessToken])

  const handleTabPress = (tab) => {
    setActiveTab(tab);
    if (tab === 'orders') navigation?.navigate('Orders');
    if (tab === 'profile') navigation?.navigate('Profile');
  };

  const renderLeadingIcon = (type) => {
    switch (type) {
      case 'pending':
        return <Package color="#16793E" size={20} strokeWidth={2} />;
      case 'in_progress':
        return <User color="#16793E" size={20} strokeWidth={2} />;
      case 'delivered':
      default:
        return <Check color="#16793E" size={20} strokeWidth={2.4} />;
    }
  };

  const getStatusStyle = (type) => {
    switch (type) {
      case 'assignee':
        return {
          badge: { backgroundColor: '#DCFCE7' },
          text: { color: '#15803D' },
        };
      case 'en_retrait':
        return {
          badge: { backgroundColor: '#DBEAFE' },
          text: { color: '#1D4ED8' },
        };
      case 'recuperee':
      default:
        return {
          badge: { backgroundColor: '#E5E7EB' },
          text: { color: '#374151' },
        };
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Header */}
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <Truck color="#16793E" size={34} strokeWidth={2.2} />
            <View style={styles.brandTextContainer}>
              <Text style={styles.brandTitle}>Livreo</Text>
              <Text style={styles.brandSubtitle}>
                Vos livraisons, notre priorité
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.bellButton}
            activeOpacity={0.7}
            onPress={() => console.log('Notifications')}
          >
            <Bell color="#1F2937" size={24} strokeWidth={2} />
            <View style={styles.notificationDot} />
          </TouchableOpacity>
        </View>

        {/* Greeting Section */}
        <View style={styles.greetingSection}>
          <Text style={styles.greetingTitle}>Bonjour</Text>
          <Text style={styles.greetingSubtitle}>
            Prêt pour une nouvelle livraison ?
          </Text>
        </View>

        {/* Primary CTA Button */}
        <TouchableOpacity
          style={styles.newOrderButton}
          activeOpacity={0.85}
          onPress={() => navigation?.navigate('CreateOrderScreen')}
        >
          <Plus color="#FFFFFF" size={22} strokeWidth={2.5} />
          <Text style={styles.newOrderButtonText}>Nouvelle commande</Text>
        </TouchableOpacity>

        {/* Section Header */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Livraisons du jour</Text>
          <View style={styles.countBadge}>
            <Text style={styles.countBadgeText}>
              {todayDelivery.length} livraisons
            </Text>
          </View>
        </View>

        {/* Deliveries List */}
        <View style={styles.listContainer}>
          {todayDelivery.map((item) => {
            const statusStyle = getStatusStyle(item.type);

            return (
              <TouchableOpacity
                key={item.id}
                style={styles.deliveryCard}
                activeOpacity={0.8}
                onPress={() => {console.log('Détails commande :', item.id);
                  navigation?.navigate('DeliveryInformationScreen', { id: item.id });
                }}
              >
                {/* Left Circular Icon */}
                <View style={styles.cardIconCircle}>
                  {renderLeadingIcon(item.type)}
                </View>

                {/* Middle Info */}
                <View style={styles.cardContent}>
                  <View style={styles.cardTopRow}>
                    <Text style={styles.orderId}>Commande #{item.id}</Text>
                    <View style={[styles.statusPill, statusStyle.badge]}>
                      <Text style={[styles.statusText, statusStyle.text]}>
                        {item.Statut}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.metaRow}>
                    <MapPin color="#6B7280" size={14} />
                    <Text style={styles.metaText} numberOfLines={1}>
                      {item.adresse_retrait}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 110, // Space for the floating bottom bar
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandTextContainer: {
    marginLeft: 10,
  },
  brandTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#111827',
    lineHeight: 28,
  },
  brandSubtitle: {
    fontSize: 11.5,
    color: '#6B7280',
    fontWeight: '500',
  },
  bellButton: {
    position: 'relative',
    padding: 6,
  },
  notificationDot: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#16793E',
    borderWidth: 1.5,
    borderColor: '#F8FAFC',
  },
  greetingSection: {
    marginBottom: 20,
  },
  greetingTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 4,
  },
  greetingSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  newOrderButton: {
    backgroundColor: '#16793E',
    borderRadius: 14,
    height: 54,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginBottom: 28,
    shadowColor: '#16793E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  newOrderButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
  },
  countBadge: {
    backgroundColor: '#EEF2F6',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  countBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4B5563',
  },
  listContainer: {
    gap: 12,
  },
  deliveryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#ECFDF5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  cardContent: {
    flex: 1,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  orderId: {
    fontSize: 15,
    fontWeight: '800',
    color: '#111827',
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
  },
  metaText: {
    fontSize: 13,
    color: '#4B5563',
    marginLeft: 6,
    flex: 1,
  },
  chevron: {
    marginLeft: 'auto',
  },
});