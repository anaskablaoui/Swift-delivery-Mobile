import React, { useState,useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ListFilter,
  ChevronDown,
  MapPin,
  Clock,
  ChevronRight,
} from 'lucide-react-native';
import axios from 'axios';
import { useAuth } from '../../Context/authContext';
import { retryRequest } from '../../services/retryRequest';
import API_URL from '../../services/apiConfig';

const FILTER_OPTIONS = [
  { key: 'all', label: 'Toutes' },
  { key: 'en_attente', label: 'En attente' },
  { key: 'assignee', label: 'Assignée' },
  { key: 'en_retrait', label: 'En retrait' },
  { key: 'recuperee', label: 'Récupérée' },
  { key: 'livree', label: 'Livrée' },
  { key: 'annulee', label: 'Annulée' },
];

export default function OrdersScreen({ navigation }) {
  const [listOrder, setListOrder] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const { authData, logout } = useAuth();

  useEffect(() => {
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
        setListOrder(response.data);
        setErrorMessage('');
      })
      .catch((error) => {
        console.error('Erreur lors du chargement des commandes :', error);
        setErrorMessage('Impossible de charger vos commandes.');
      })
      .finally(() => setIsLoading(false));
  }, [authData?.accessToken]);

  const currentFilterLabel =
    FILTER_OPTIONS.find((option) => option.key === selectedFilter)?.label ?? 'Toutes';
  const filteredOrders = selectedFilter === 'all'
    ? listOrder
    : listOrder.filter((order) => order.Statut === selectedFilter);


  const getStatusStyle = (type) => {
    switch (type) {
      case 'livree':
        return {
          badge: { backgroundColor: '#dcfcde' },
          text: { color: '#15803D' },
        };
      case 'annulee':
        return {
          badge: { backgroundColor: '#eb2525' },
          text: { color: '#FFFFFF' },
        };
      default:
        return {
          badge: { backgroundColor: '#085eff' },
          text: { color: '#FFFFFF' },
        };
    }
  };

  const renderOrderCard = ({ item }) => {
    const statusStyle = getStatusStyle(item.Statut);
    const statusLabel = FILTER_OPTIONS.find((option) => option.key === item.Statut)?.label
      ?? item.Statut
      ?? 'Inconnu';
    const createdAt = item.created_at
      ? new Date(item.created_at).toLocaleString('fr-FR')
      : 'Date inconnue';

    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.8}
        onPress={() => navigation?.navigate('DeliveryInformationScreen', { id: item.id })}
      >
        {/* Top Row: Order ID + Status Badge */}
        <View style={styles.cardTopRow}>
          <Text style={styles.orderId}>Commande #{item.id}</Text>
          <View style={[styles.statusPill, statusStyle.badge]}>
            <Text style={[styles.statusText, statusStyle.text]}>
              {statusLabel}
            </Text>
          </View>
        </View>

        {/* Bottom Details + Right Chevron */}
        <View style={styles.cardBottomRow}>
          <View style={styles.detailsColumn}>
            <View style={styles.metaRow}>
              <MapPin color="#6B7280" size={15} />
              <Text style={styles.metaText} numberOfLines={1}>
                Retrait : {item.adresse_retrait}
              </Text>
            </View>

            <View style={[styles.metaRow, { marginTop: 6 }]}>
              <MapPin color="#6B7280" size={15} />
              <Text style={styles.metaText} numberOfLines={1}>
                Livraison : {item.adresse_livraison}
              </Text>
            </View>

            <View style={[styles.metaRow, { marginTop: 6 }]}>
              <Clock color="#6B7280" size={15} />
              <Text style={styles.metaText}>{createdAt}</Text>
            </View>

            <View style={[styles.metaRow, { marginTop: 6 }]}>
              <Text style={styles.metaText}>
                {item.type_commande} · {item.prixLivraison} €
              </Text>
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
        keyExtractor={(item) => String(item.id)}
        renderItem={renderOrderCard}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <Text style={styles.emptyMessage}>
            {isLoading ? 'Chargement des commandes...' : errorMessage || 'Aucune commande à afficher.'}
          </Text>
        }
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
  emptyMessage: {
    paddingVertical: 24,
    textAlign: 'center',
    color: '#6B7280',
    fontSize: 14,
  },
});