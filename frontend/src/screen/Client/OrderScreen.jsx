import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  FlatList,
  StatusBar,
} from 'react-native';
import {
  ListFilter,
  ChevronDown,
  MapPin,
  Clock,
  ChevronRight,
} from 'lucide-react-native';

const ORDERS_DATA = [
  {
    id: '#CMD-1042',
    address: '12 Rue des Lilas, Lyon',
    time: '10:15',
    status: 'À livrer',
    type: 'pending',
  },
  {
    id: '#CMD-1041',
    address: '8 Avenue de la République, Lyon',
    time: '11:30',
    status: 'En cours',
    type: 'in_progress',
  },
  {
    id: '#CMD-1040',
    address: '25 Boulevard Saint-Exupéry, Lyon',
    time: '13:45',
    status: 'Livrée',
    type: 'delivered',
  },
  {
    id: '#CMD-1039',
    address: '5 Rue de la Paix, Villeurbanne',
    time: '15:20',
    status: 'À livrer',
    type: 'pending',
  },
  {
    id: '#CMD-1038',
    address: '14 Place Bellecour, Lyon',
    time: '16:10',
    status: 'En cours',
    type: 'in_progress',
  },
  {
    id: '#CMD-1037',
    address: '3 Rue du Rhône, Lyon',
    time: '17:45',
    status: 'Livrée',
    type: 'delivered',
  },
];

const FILTER_OPTIONS = [
  { key: 'all', label: 'Toutes' },
  { key: 'pending', label: 'À livrer' },
  { key: 'in_progress', label: 'En cours' },
  { key: 'delivered', label: 'Livrée' },
];

export default function OrdersScreen({ navigation }) {
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const filteredOrders =
    selectedFilter === 'all'
      ? ORDERS_DATA
      : ORDERS_DATA.filter((item) => item.type === selectedFilter);

  const currentFilterLabel =
    selectedFilter === 'all'
      ? 'Filtrer'
      : FILTER_OPTIONS.find((f) => f.key === selectedFilter)?.label;

  const getStatusStyle = (type) => {
    switch (type) {
      case 'pending':
        return {
          badge: { backgroundColor: '#DCFCE7' },
          text: { color: '#15803D' },
        };
      case 'in_progress':
        return {
          badge: { backgroundColor: '#2563EB' },
          text: { color: '#FFFFFF' },
        };
      case 'delivered':
      default:
        return {
          badge: { backgroundColor: '#D1D5DB' },
          text: { color: '#374151' },
        };
    }
  };

  const renderOrderCard = ({ item }) => {
    const statusStyle = getStatusStyle(item.type);

    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.8}
        onPress={() => navigation?.navigate('OrderDetails', { order: item })}
      >
        {/* Top Row: Order ID + Status Badge */}
        <View style={styles.cardTopRow}>
          <Text style={styles.orderId}>{item.id}</Text>
          <View style={[styles.statusPill, statusStyle.badge]}>
            <Text style={[styles.statusText, statusStyle.text]}>
              {item.status}
            </Text>
          </View>
        </View>

        {/* Bottom Details + Right Chevron */}
        <View style={styles.cardBottomRow}>
          <View style={styles.detailsColumn}>
            <View style={styles.metaRow}>
              <MapPin color="#6B7280" size={15} />
              <Text style={styles.metaText} numberOfLines={1}>
                {item.address}
              </Text>
            </View>

            <View style={[styles.metaRow, { marginTop: 6 }]}>
              <Clock color="#6B7280" size={15} />
              <Text style={styles.metaText}>{item.time}</Text>
            </View>
          </View>

          <ChevronRight color="#6B7280" size={18} />
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Commandes</Text>

        {/* Filter Button */}
        <View style={styles.filterWrapper}>
          <TouchableOpacity
            style={styles.filterButton}
            activeOpacity={0.8}
            onPress={() => setDropdownOpen(!dropdownOpen)}
          >
            <ListFilter color="#1F2937" size={16} strokeWidth={2.2} />
            <Text style={styles.filterButtonText}>{currentFilterLabel}</Text>
            <ChevronDown color="#1F2937" size={16} />
          </TouchableOpacity>

          {/* Dropdown Menu */}
          {dropdownOpen && (
            <View style={styles.dropdownMenu}>
              {FILTER_OPTIONS.map((option) => (
                <TouchableOpacity
                  key={option.key}
                  style={[
                    styles.dropdownItem,
                    selectedFilter === option.key && styles.dropdownItemActive,
                  ]}
                  onPress={() => {
                    setSelectedFilter(option.key);
                    setDropdownOpen(false);
                  }}
                >
                  <Text
                    style={[
                      styles.dropdownItemText,
                      selectedFilter === option.key &&
                        styles.dropdownItemTextActive,
                    ]}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </View>

      {/* Orders List */}
      <FlatList
        data={filteredOrders}
        keyExtractor={(item) => item.id}
        renderItem={renderOrderCard}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 14,
    zIndex: 10,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.5,
  },
  filterWrapper: {
    position: 'relative',
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
    gap: 6,
  },
  filterButtonText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#1E293B',
  },
  dropdownMenu: {
    position: 'absolute',
    top: 44,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingVertical: 6,
    width: 140,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 14,
    elevation: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  dropdownItem: {
    paddingVertical: 10,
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
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 110, // Space for floating bottom tab bar
    gap: 12,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  orderId: {
    fontSize: 16,
    fontWeight: '800',
    color: '#111827',
  },
  statusPill: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
  },
  cardBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  detailsColumn: {
    flex: 1,
    paddingRight: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 13.5,
    color: '#4B5563',
    marginLeft: 8,
    flexShrink: 1,
  },
});