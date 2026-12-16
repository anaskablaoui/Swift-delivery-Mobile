import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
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
import CustomTabBar from './CustomTabBar'; // Adjust path if needed

const TODAY_DELIVERIES = [
  {
    id: '#CMD-1042',
    time: '10:15',
    address: '12 Rue des Lilas, Lyon',
    status: 'À livrer',
    type: 'pending',
  },
  {
    id: '#CMD-1041',
    time: '11:30',
    address: '8 Avenue de la République, Lyon',
    status: 'En cours',
    type: 'in_progress',
  },
  {
    id: '#CMD-1040',
    time: '13:45',
    address: '25 Boulevard Saint-Exupéry, Lyon',
    status: 'Livrée',
    type: 'delivered',
  },
];

export default function HomeScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState('home');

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
      case 'pending':
        return {
          badge: { backgroundColor: '#DCFCE7' },
          text: { color: '#15803D' },
        };
      case 'in_progress':
        return {
          badge: { backgroundColor: '#DBEAFE' },
          text: { color: '#1D4ED8' },
        };
      case 'delivered':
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
          <Text style={styles.greetingTitle}>Bonjour 👋</Text>
          <Text style={styles.greetingSubtitle}>
            Prêt pour une nouvelle livraison ?
          </Text>
        </View>

        {/* Primary CTA Button */}
        <TouchableOpacity
          style={styles.newOrderButton}
          activeOpacity={0.85}
          onPress={() => navigation?.navigate('CreateOrder')}
        >
          <Plus color="#FFFFFF" size={22} strokeWidth={2.5} />
          <Text style={styles.newOrderButtonText}>Nouvelle commande</Text>
        </TouchableOpacity>

        {/* Section Header */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Livraisons du jour</Text>
          <View style={styles.countBadge}>
            <Text style={styles.countBadgeText}>
              {TODAY_DELIVERIES.length} livraisons
            </Text>
          </View>
        </View>

        {/* Deliveries List */}
        <View style={styles.listContainer}>
          {TODAY_DELIVERIES.map((item) => {
            const statusStyle = getStatusStyle(item.type);

            return (
              <TouchableOpacity
                key={item.id}
                style={styles.deliveryCard}
                activeOpacity={0.8}
                onPress={() => console.log('Détails commande :', item.id)}
              >
                {/* Left Circular Icon */}
                <View style={styles.cardIconCircle}>
                  {renderLeadingIcon(item.type)}
                </View>

                {/* Middle Info */}
                <View style={styles.cardContent}>
                  <View style={styles.cardTopRow}>
                    <Text style={styles.orderId}>{item.id}</Text>
                    <View style={[styles.statusPill, statusStyle.badge]}>
                      <Text style={[styles.statusText, statusStyle.text]}>
                        {item.status}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.metaRow}>
                    <Clock color="#6B7280" size={14} />
                    <Text style={styles.metaText}>{item.time}</Text>
                    <ChevronRight
                      color="#9CA3AF"
                      size={18}
                      style={styles.chevron}
                    />
                  </View>

                  <View style={styles.metaRow}>
                    <MapPin color="#6B7280" size={14} />
                    <Text style={styles.metaText} numberOfLines={1}>
                      {item.address}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      {/* Floating Bottom Navigation Bar */}
      <CustomTabBar activeTab={activeTab} onTabPress={handleTabPress} />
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