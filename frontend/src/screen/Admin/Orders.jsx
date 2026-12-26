
import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { useIsFocused } from '@react-navigation/native';

import {
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  Package,
  User,
  Truck,
  Calendar,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react-native';

import AdminHeader from '../../Components/AdminHeader';

import axios from 'axios';
import { useAuth } from '../../Context/authContext';
import { retryRequest } from '../../services/retryRequest';

import API_URL from '../../services/apiConfig';

const ITEMS_PER_PAGE = 10;

const STATUSES = [
  { value: '', label: 'Tous' },
  { value: 'en_attente', label: 'En attente' },
  { value: 'assignee', label: 'Assignée' },
  { value: 'en_retrait', label: 'En retrait' },
  { value: 'recuperee', label: 'Récupérée' },
  { value: 'livree', label: 'Livrée' },
  { value: 'annulee', label: 'Annulée' },
];

const STATUS_COLORS = {
  en_attente: '#D97706',
  assignee: '#2563EB',
  en_retrait: '#7C3AED',
  recuperee: '#0891B2',
  livree: '#198754',
  annulee: '#DC2626',
};

export default function Orders({ navigation }) {

  const { authData, logout } = useAuth();

  const token = authData?.accessToken;

  const [search, setSearch] = useState('');

  const [status, setStatus] = useState('');

  const [listOfOrders, setListOfOrders] = useState([]);

  const [currentPage, setCurrentPage] = useState(1);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState('');

  const [retry, setRetry] = useState(0);

  const isFocused = useIsFocused();

  // API GET : Récupérer les commandes

  useEffect(() => {

    if (!isFocused) return;

    const controller = new AbortController();

    const fetchOrders = async () => {

      try {

        setLoading(true);

        setError('');

        if (!token) {

          setError(
            'Session absente. Reconnectez-vous.'
          );

          return;

        }

        const response = await axios.get(

          `${API_URL}/commandes`,

          {

            headers: {
              accessToken: token,
            },

            params: {
              client: search,
              status: status,
            },

            timeout: 15000,

            signal: controller.signal,

          }

        ).catch((e) => retryRequest(e, logout));

        if (controller.signal.aborted) return;

        if (!Array.isArray(response.data)) {

          throw new Error(
            'Format de réponse inattendu'
          );

        }

        setListOfOrders(response.data);

        setCurrentPage(1);

        console.log(
          'Commandes récupérées :',
          response.data.length
        );

      } catch (err) {

        if (controller.signal.aborted) return;

        console.log(
          'Erreur commandes :',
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

        } else {

          setError(
            'Impossible de charger les commandes.'
          );

        }

      } finally {

        if (!controller.signal.aborted) {

          setLoading(false);

        }

      }

    };

    // Recherche avec un délai de 500 ms

    const timer = setTimeout(fetchOrders, 500);

    return () => {

      clearTimeout(timer);

      controller.abort();

    };

  }, [search, status, token, isFocused, retry]);

  // API DELETE : Supprimer une commande

  const deleting = (id) => {

    Alert.alert(

      'Supprimer la commande',

      `Voulez-vous supprimer la commande #${id} ?`,

      [

        {
          text: 'Annuler',
          style: 'cancel',
        },

        {

          text: 'Supprimer',

          style: 'destructive',

          onPress: async () => {

            try {

              if (!token) {

                Alert.alert(
                  'Erreur',
                  'Reconnectez-vous.'
                );

                return;

              }

              await axios.delete(

                `${API_URL}/commandes/${id}`,

                {

                  headers: {
                    accessToken: token,
                  },

                  timeout: 15000,

                }

              ).catch((e) => retryRequest(e, logout));

              // Actualisation de la liste

              setRetry(previous => previous + 1);

              Alert.alert(
                'Succès',
                'Commande supprimée.'
              );

            } catch (err) {

              console.log(
                'Erreur suppression :',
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

              } else {

                Alert.alert(
                  'Erreur',
                  'Impossible de supprimer la commande.'
                );

              }

            }

          },

        },

      ]

    );

  };

  // Pagination

  const totalPages = Math.max(

    1,

    Math.ceil(
      listOfOrders.length / ITEMS_PER_PAGE
    )

  );

  const paginatedOrders = listOfOrders.slice(

    (currentPage - 1) * ITEMS_PER_PAGE,

    currentPage * ITEMS_PER_PAGE

  );

  // Affichage du statut

  const getStatusLabel = (value) => {

    return STATUSES.find(

      item => item.value === value

    )?.label || value || 'Inconnu';

  };

  // Formatage de la date

  const formatDate = (value) => {

    if (!value) return 'Non renseignée';

    const date = new Date(value);

    return Number.isNaN(date.getTime())

      ? value

      : date.toLocaleDateString('fr-FR');

  };

  // Carte d'une commande

  const renderOrder = ({ item: order }) => {

    const statusColor =
      STATUS_COLORS[order.Statut] || '#6B7280';

    return (

      <View style={styles.orderCard}>

        <View style={styles.cardHeader}>

          <View style={styles.orderTitleContainer}>

            <View style={styles.iconBox}>

              <Package size={23} color="#198754" />

            </View>

            <Text style={styles.orderTitle}>

              Commande #{order.id}

            </Text>

          </View>

          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor: `${statusColor}18`,
              },
            ]}
          >

            <Text
              style={[
                styles.statusText,
                { color: statusColor },
              ]}
            >

              {getStatusLabel(order.Statut)}

            </Text>

          </View>

        </View>

        <View style={styles.separator} />

        {/* Informations du client */}

        <View style={styles.infoRow}>

          <User size={18} color="#6B7280" />

          <View style={styles.infoContent}>

            <Text style={styles.infoLabel}>

              Client

            </Text>

            <Text style={styles.infoValue}>

              {order.client

                ? `${order.client.nom} ${order.client.prenom}`

                : 'Non renseigné'}

            </Text>

          </View>

        </View>

        {/* Informations du livreur */}

        <View style={styles.infoRow}>

          <Truck size={18} color="#6B7280" />

          <View style={styles.infoContent}>

            <Text style={styles.infoLabel}>

              Livreur

            </Text>

            <Text style={styles.infoValue}>

              {order.livreur?.User

                ? `${order.livreur.User.nom} ${order.livreur.User.prenom}`

                : 'Non assigné'}

            </Text>

          </View>

        </View>

        {/* Type de commande */}

        <View style={styles.infoRow}>

          <Package size={18} color="#6B7280" />

          <View style={styles.infoContent}>

            <Text style={styles.infoLabel}>

              Type de commande

            </Text>

            <Text style={styles.infoValue}>

              {order.type_commande}

            </Text>

          </View>

        </View>

        {/* Date */}

        <View style={styles.infoRow}>

          <Calendar size={18} color="#6B7280" />

          <View style={styles.infoContent}>

            <Text style={styles.infoLabel}>

              Date

            </Text>

            <Text style={styles.infoValue}>

              {formatDate(order.created_at)}

            </Text>

          </View>

        </View>

        <View style={styles.separator} />

        <View style={styles.cardFooter}>

          <View>

            <Text style={styles.infoLabel}>

              Prix de livraison

            </Text>

            <Text style={styles.price}>

              {order.prixLivraison} DHS

            </Text>

          </View>

          <View style={styles.actions}>

            {/* Modifier */}

            <TouchableOpacity

              style={[
                styles.actionButton,
                { backgroundColor: '#FFF3E0' },
              ]}

              accessibilityLabel="Modifier la commande"

              onPress={() =>
                navigation.navigate('OrderDetails', {
                  id: order.id,
                })
              }

            >

              <Pencil size={19} color="#D97706" />

            </TouchableOpacity>

            {/* Voir les détails */}

            <TouchableOpacity

              style={[
                styles.actionButton,
                { backgroundColor: '#E7F3EB' },
              ]}

              accessibilityLabel="Voir les détails"

              onPress={() =>
                navigation.navigate('OrderDetails', {
                  id: order.id,
                })
              }

            >

              <Eye size={19} color="#198754" />

            </TouchableOpacity>

            {/* Supprimer */}

            <TouchableOpacity

              style={[
                styles.actionButton,
                { backgroundColor: '#FEE2E2' },
              ]}

              accessibilityLabel="Supprimer la commande"

              onPress={() => deleting(order.id)}

            >

              <Trash2 size={19} color="#DC2626" />

            </TouchableOpacity>

          </View>

        </View>

      </View>

    );

  };

  return (

    <SafeAreaView style={styles.container}>

      <AdminHeader title="Commandes" />

      <View style={styles.content}>

        {/* Titre et bouton Ajouter */}

        <View style={styles.sectionHeader}>

          <View style={{ flex: 1 }}>

            <Text style={styles.title}>

              Gestion des commandes

            </Text>

            <Text style={styles.subtitle}>

              {listOfOrders.length} commande(s)

            </Text>

          </View>

          <TouchableOpacity

            style={styles.addButton}

            onPress={() =>
              navigation.navigate('NewOrder')
            }

          >

            <Plus size={19} color="#FFFFFF" />

            <Text style={styles.addButtonText}>

              Ajouter

            </Text>

          </TouchableOpacity>

        </View>

        {/* Barre de recherche */}

        <View style={styles.searchContainer}>

          <Search size={21} color="#6B7280" />

          <TextInput

            style={styles.searchInput}

            placeholder="Rechercher un client..."

            placeholderTextColor="#9CA3AF"

            value={search}

            onChangeText={setSearch}

          />

        </View>

        {/* Filtrage par statut */}

        <View style={styles.filterContainer}>

          <ScrollView

            horizontal

            showsHorizontalScrollIndicator={false}

          >

            {STATUSES.map(item => (

              <TouchableOpacity

                key={item.value}

                style={[
                  styles.filterButton,
                  status === item.value &&
                    styles.activeFilter,
                ]}

                onPress={() => setStatus(item.value)}

              >

                <Text

                  style={[
                    styles.filterText,
                    status === item.value &&
                      styles.activeFilterText,
                  ]}

                >

                  {item.label}

                </Text>

              </TouchableOpacity>

            ))}

          </ScrollView>

        </View>

        {/* Liste des commandes */}

        {loading ? (

          <View style={styles.center}>

            <ActivityIndicator

              size="large"

              color="#198754"

            />

            <Text style={styles.emptyText}>

              Chargement des commandes...

            </Text>

          </View>

        ) : error ? (

          <View style={styles.center}>

            <Text style={styles.errorText}>

              {error}

            </Text>

            <TouchableOpacity

              style={styles.addButton}

              onPress={() =>
                setRetry(previous => previous + 1)
              }

            >

              <Text style={styles.addButtonText}>

                Réessayer

              </Text>

            </TouchableOpacity>

          </View>

        ) : (

          <FlatList

            data={paginatedOrders}

            renderItem={renderOrder}

            keyExtractor={item => String(item.id)}

            showsVerticalScrollIndicator={false}

            contentContainerStyle={{
              paddingBottom: 15,
              flexGrow: 1,
            }}

            ListEmptyComponent={

              <View style={styles.center}>

                <Package

                  size={48}

                  color="#9CA3AF"

                />

                <Text style={styles.emptyText}>

                  Aucune commande trouvée.

                </Text>

              </View>

            }

          />

        )}

        {/* Pagination */}

        {!loading && !error && totalPages > 1 && (

          <View style={styles.pagination}>

            <TouchableOpacity

              style={[
                styles.pageButton,
                currentPage === 1 &&
                  styles.disabledButton,
              ]}

              disabled={currentPage === 1}

              onPress={() =>
                setCurrentPage(page => page - 1)
              }

            >

              <ChevronLeft

                size={23}

                color="#198754"

              />

            </TouchableOpacity>

            <Text style={styles.pageText}>

              Page {currentPage} / {totalPages}

            </Text>

            <TouchableOpacity

              style={[
                styles.pageButton,
                currentPage === totalPages &&
                  styles.disabledButton,
              ]}

              disabled={currentPage === totalPages}

              onPress={() =>
                setCurrentPage(page => page + 1)
              }

            >

              <ChevronRight

                size={23}

                color="#198754"

              />

            </TouchableOpacity>

          </View>

        )}

      </View>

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

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
    gap: 8,
  },

  title: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#1F2937',
  },

  subtitle: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 5,
  },

  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#198754',
    borderRadius: 10,
    paddingHorizontal: 13,
    paddingVertical: 12,
    gap: 5,
  },

  addButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },

  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 13,
    marginBottom: 15,
    height: 50,
  },

  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
    color: '#1F2937',
  },

  filterContainer: {
    marginBottom: 16,
  },

  filterButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 9,
    marginRight: 8,
  },

  activeFilter: {
    backgroundColor: '#198754',
    borderColor: '#198754',
  },

  filterText: {
    color: '#6B7280',
    fontSize: 13,
  },

  activeFilterText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },

  orderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 16,
    marginBottom: 15,
    elevation: 3,
    shadowColor: '#000000',
    shadowOpacity: 0.08,
    shadowRadius: 5,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },

  orderTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },

  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#E7F3EB',
    justifyContent: 'center',
    alignItems: 'center',
  },

  orderTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1F2937',
  },

  statusBadge: {
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },

  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },

  separator: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 13,
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },

  infoContent: {
    flex: 1,
  },

  infoLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 3,
  },

  infoValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1F2937',
  },

  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },

  price: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#198754',
  },

  actions: {
    flexDirection: 'row',
    gap: 8,
  },

  actionButton: {
    width: 38,
    height: 38,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
  },

  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 20,
  },

  pageButton: {
    backgroundColor: '#E7F3EB',
    borderRadius: 9,
    padding: 8,
  },

  disabledButton: {
    opacity: 0.35,
  },

  pageText: {
    color: '#1F2937',
    fontSize: 14,
    fontWeight: '500',
  },

  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },

  emptyText: {
    color: '#6B7280',
    marginTop: 15,
    textAlign: 'center',
  },

  errorText: {
    color: '#DC2626',
    marginBottom: 15,
    textAlign: 'center',
  },

});
