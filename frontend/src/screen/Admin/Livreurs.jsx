
import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { useIsFocused } from '@react-navigation/native';

import {
  Search,
  User,
  Mail,
  Phone,
  Truck,
  Package,
  Plus,
  Eye,
  Pencil,
  Trash2,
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
  { value: 'disponible', label: 'Disponible' },
  { value: 'occupe', label: 'Occupé' },
  { value: 'inactif', label: 'Inactif' },
];

const STATUS_COLORS = {
  disponible: '#198754',
  occupe: '#D97706',
  inactif: '#DC2626',
};

// Composant pour afficher une information

function InfoRow({ icon: Icon, label, value }) {

  return (

    <View style={styles.infoRow}>

      <View style={styles.infoIcon}>
        <Icon size={19} color="#198754" />
      </View>

      <View style={styles.infoContent}>

        <Text style={styles.infoLabel}>
          {label}
        </Text>

        <Text style={styles.infoValue}>
          {value ?? 'Non renseigné'}
        </Text>

      </View>

    </View>

  );

}

// Page principale

export default function Livreurs({ navigation }) {

  const { authData, logout } = useAuth();

  const token = authData?.accessToken;

  const [searchTerm, setSearchTerm] = useState('');

  const [statusFilter, setStatusFilter] = useState('');

  const [listOfLivreurs, setListOfLivreurs] = useState([]);

  const [currentPage, setCurrentPage] = useState(1);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState('');

  const [deletingId, setDeletingId] = useState(null);

  const [retry, setRetry] = useState(0);

  const isFocused = useIsFocused();

  // API GET : Récupérer les livreurs

  useEffect(() => {

    if (!isFocused) return;

    const controller = new AbortController();

    const fetchLivreurs = async () => {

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

          `${API_URL}/livreurs`,

          {

            headers: {
              accessToken: token,
            },

            params: {
              search: searchTerm,
              status: statusFilter,
            },

            timeout: 15000,

            signal: controller.signal,

          }

        ).catch((e) => retryRequest(e, logout));

        if (controller.signal.aborted) return;

        if (!Array.isArray(response.data)) {

          throw new Error(
            'Format de réponse inattendu.'
          );

        }

        setListOfLivreurs(response.data);

        setCurrentPage(1);

        console.log(
          'Livreurs récupérés :',
          response.data.length
        );

      } catch (err) {

        if (controller.signal.aborted) return;

        console.log(
          'Erreur Livreurs :',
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
            'Impossible de récupérer les livreurs.'
          );

        }

      } finally {

        if (!controller.signal.aborted) {

          setLoading(false);

        }

      }

    };

    // Recherche avec un délai de 500 ms

    const timer = setTimeout(fetchLivreurs, 500);

    return () => {

      clearTimeout(timer);

      controller.abort();

    };

  }, [
    searchTerm,
    statusFilter,
    token,
    isFocused,
    retry,
  ]);

  // API DELETE : Supprimer un livreur

  const deleting = (id) => {

    if (deletingId !== null) return;

    if (!token) {

      Alert.alert(
        'Session absente',
        'Veuillez vous reconnecter.'
      );

      return;

    }

    Alert.alert(

      'Supprimer le livreur',

      'Voulez-vous vraiment supprimer ce livreur ?',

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

              setDeletingId(id);

              await axios.delete(

                `${API_URL}/livreurs/${id}`,

                {

                  headers: {
                    accessToken: token,
                  },

                  timeout: 15000,

                }

              ).catch((e) => retryRequest(e, logout));

              // Actualiser la liste après suppression

              setRetry(previous => previous + 1);

              Alert.alert(
                'Succès',
                'Le livreur a été supprimé.'
              );

            } catch (err) {

              console.log(
                'Erreur suppression livreur :',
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

                  err.response?.data?.message ||
                  err.response?.data?.error ||
                  'Impossible de supprimer le livreur.'

                );

              }

            } finally {

              setDeletingId(null);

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
      listOfLivreurs.length / ITEMS_PER_PAGE
    )
  );

  const paginatedLivreurs = listOfLivreurs.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // Libellé du statut

  const getStatusLabel = (status) => {

    return STATUSES.find(
      item => item.value === status
    )?.label || status || 'Inconnu';

  };

  // Affichage d'un livreur

  const renderLivreur = ({ item: livreur }) => {

    const user = livreur.User || {};

    const statusColor =
      STATUS_COLORS[livreur.statut] || '#6B7280';

    return (

      <View style={styles.livreurCard}>

        {/* Photo, nom et statut */}

        <View style={styles.cardHeader}>

          <View style={styles.avatar}>

            <User size={30} color="#198754" />

          </View>

          <View style={styles.identity}>

            <Text style={styles.livreurName}>
              {`${user.nom ?? ''} ${user.prenom ?? ''}`.trim()
                || 'Livreur'}
            </Text>

            <Text style={styles.livreurId}>
              Livreur #{livreur.id}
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

            <View
              style={[
                styles.statusDot,
                { backgroundColor: statusColor },
              ]}
            />

            <Text
              style={[
                styles.statusText,
                { color: statusColor },
              ]}
            >

              {getStatusLabel(livreur.statut)}

            </Text>

          </View>

        </View>

        <View style={styles.separator} />

        {/* Informations du livreur */}

        <InfoRow
          icon={Mail}
          label="Email"
          value={user.email}
        />

        <InfoRow
          icon={Phone}
          label="Téléphone"
          value={user.telephone}
        />

        <InfoRow
          icon={Truck}
          label="Type de véhicule"
          value={livreur.type_vehicule}
        />

        <InfoRow
          icon={Package}
          label="Nombre de livraisons"
          value={livreur.total_livraison}
        />

        <View style={styles.separator} />

        {/* Actions */}

        <View style={styles.actions}>

          {/* Voir les détails */}

          <TouchableOpacity

            style={styles.viewButton}

            onPress={() =>
              navigation.navigate('LivreurDetails', {
                id: livreur.id,
              })
            }

          >

            <Eye size={19} color="#198754" />

            <Text style={styles.viewText}>
              Détails
            </Text>

          </TouchableOpacity>

          {/* Modifier */}

          <TouchableOpacity

            style={styles.editButton}

            accessibilityLabel="Modifier le livreur"

            onPress={() =>
              navigation.navigate('LivreurDetails', {
                id: livreur.id,
              })
            }

          >

            <Pencil size={20} color="#D97706" />

          </TouchableOpacity>

          {/* Supprimer */}

          <TouchableOpacity

            style={[
              styles.deleteButton,
              deletingId !== null &&
                styles.disabledButton,
            ]}

            accessibilityLabel="Supprimer le livreur"

            disabled={deletingId !== null}

            onPress={() => deleting(livreur.id)}

          >

            {deletingId === livreur.id ? (

              <ActivityIndicator color="#DC2626" />

            ) : (

              <Trash2 size={20} color="#DC2626" />

            )}

          </TouchableOpacity>

        </View>

      </View>

    );

  };

  return (

    <SafeAreaView style={styles.container}>

      <AdminHeader title="Livreurs" />

      <View style={styles.content}>

        {/* Titre et bouton Ajouter */}

        <View style={styles.sectionHeader}>

          <View style={{ flex: 1 }}>

            <Text style={styles.title}>
              Gestion des livreurs
            </Text>

            <Text style={styles.subtitle}>
              {listOfLivreurs.length} livreur(s)
            </Text>

          </View>

          <TouchableOpacity

            style={styles.addButton}

            onPress={() =>
              navigation.navigate('NewLivreur')
            }

          >

            <Plus size={20} color="#FFFFFF" />

            <Text style={styles.addText}>
              Ajouter
            </Text>

          </TouchableOpacity>

        </View>

        {/* Barre de recherche */}

        <View style={styles.searchContainer}>

          <Search size={21} color="#6B7280" />

          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher un livreur..."
            placeholderTextColor="#9CA3AF"
            value={searchTerm}
            onChangeText={setSearchTerm}
            autoCorrect={false}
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
                  statusFilter === item.value &&
                    styles.activeFilter,
                ]}

                onPress={() =>
                  setStatusFilter(item.value)
                }

              >

                <Text
                  style={[
                    styles.filterText,
                    statusFilter === item.value &&
                      styles.activeFilterText,
                  ]}
                >

                  {item.label}

                </Text>

              </TouchableOpacity>

            ))}

          </ScrollView>

        </View>

        {/* Chargement et erreurs */}

        {loading ? (

          <View style={styles.center}>

            <ActivityIndicator
              size="large"
              color="#198754"
            />

            <Text style={styles.emptyText}>
              Chargement des livreurs...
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

              <Text style={styles.addText}>
                Réessayer
              </Text>

            </TouchableOpacity>

          </View>

        ) : (

          /* Liste des livreurs */

          <FlatList

            data={paginatedLivreurs}

            renderItem={renderLivreur}

            keyExtractor={item => String(item.id)}

            showsVerticalScrollIndicator={false}

            keyboardShouldPersistTaps="handled"

            contentContainerStyle={{
              paddingBottom: 15,
              flexGrow: 1,
            }}

            ListEmptyComponent={

              <View style={styles.center}>

                <Truck
                  size={48}
                  color="#9CA3AF"
                />

                <Text style={styles.emptyText}>
                  Aucun livreur trouvé.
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
    marginBottom: 20,
    gap: 8,
  },

  title: {
    fontSize: 21,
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

  addText: {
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
    height: 50,
    marginBottom: 15,
  },

  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
    color: '#1F2937',
  },

  filterContainer: {
    marginBottom: 18,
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
    fontSize: 13,
    color: '#6B7280',
  },

  activeFilterText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },

  livreurCard: {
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
    flexWrap: 'wrap',
    gap: 10,
  },

  avatar: {
    width: 55,
    height: 55,
    borderRadius: 28,
    backgroundColor: '#E7F3EB',
    alignItems: 'center',
    justifyContent: 'center',
  },

  identity: {
    flex: 1,
    minWidth: 90,
  },

  livreurName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
  },

  livreurId: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 5,
  },

  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 7,
    gap: 5,
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },

  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },

  separator: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 15,
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 13,
  },

  infoIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#E7F3EB',
    alignItems: 'center',
    justifyContent: 'center',
  },

  infoContent: {
    flex: 1,
  },

  infoLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
  },

  infoValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1F2937',
  },

  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  viewButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E7F3EB',
    borderWidth: 1,
    borderColor: '#198754',
    borderRadius: 10,
    padding: 12,
    gap: 8,
  },

  viewText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#198754',
  },

  editButton: {
    width: 45,
    height: 45,
    borderRadius: 10,
    backgroundColor: '#FFF3E0',
    justifyContent: 'center',
    alignItems: 'center',
  },

  deleteButton: {
    width: 45,
    height: 45,
    borderRadius: 10,
    backgroundColor: '#FEE2E2',
    justifyContent: 'center',
    alignItems: 'center',
  },

  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 20,
    paddingVertical: 12,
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
    fontSize: 14,
    fontWeight: '500',
    color: '#1F2937',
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
    textAlign: 'center',
    marginBottom: 15,
  },

});
