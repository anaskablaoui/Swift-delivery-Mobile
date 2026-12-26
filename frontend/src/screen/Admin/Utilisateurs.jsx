
import React, {
  useState,
  useEffect,
  useCallback,
} from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import {
  ArrowLeft,
  Users,
  User,
  Search,
  Mail,
  Phone,
  Shield,
  Truck,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react-native';

import axios from 'axios';

import AdminHeader from '../../Components/AdminHeader';

import { useAuth } from '../../Context/authContext';
import { retryRequest } from '../../services/retryRequest';
import API_URL from '../../services/apiConfig';

const ITEMS_PER_PAGE = 10;

const ROLES = [
  { value: '', label: 'Tous' },
  { value: 'admin', label: 'Administrateurs' },
  { value: 'client', label: 'Clients' },
  { value: 'livreur', label: 'Livreurs' },
];

const ROLE_COLORS = {
  admin: '#7C3AED',
  client: '#198754',
  livreur: '#2563EB',
};

const ROLE_LABELS = {
  admin: 'Administrateur',
  client: 'Client',
  livreur: 'Livreur',
};

// Page principale

export default function Utilisateurs({ navigation }) {

  const { authData, logout } = useAuth();

  const token = authData?.accessToken;

  const [utilisateurs, setUtilisateurs] = useState([]);

  const [search, setSearch] = useState('');

  const [roleFilter, setRoleFilter] = useState('');

  const [currentPage, setCurrentPage] = useState(1);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState('');

  // API GET : Récupérer les utilisateurs

  const fetchUtilisateurs = useCallback(async (signal) => {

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

        `${API_URL}/utilisateurs`,

        {
          headers: {
            accessToken: token,
          },

          timeout: 15000,

          signal,
        }

      ).catch((e) => retryRequest(e, logout));

      if (signal?.aborted) return;

      const data = Array.isArray(response.data)
        ? response.data
        : response.data?.users;

      if (!Array.isArray(data)) {

        throw new Error(
          'Format de réponse inattendu.'
        );

      }

      setUtilisateurs(data);

      setCurrentPage(1);

      console.log(
        'Nombre d’utilisateurs :',
        data.length
      );

    } catch (err) {

      if (signal?.aborted) return;

      console.log(
        'Erreur Utilisateurs :',
        err.message
      );

      console.log(
        'Status :',
        err.response?.status
      );

      if (err.response?.status === 401) {

        setError(
          'Session expirée. Reconnectez-vous.'
        );

      } else if (err.response?.status === 403) {

        setError(
          'Accès non autorisé.'
        );

      } else if (err.response?.status === 404) {

        setError(
          'La route API des utilisateurs est introuvable.'
        );

      } else {

        setError(
          'Impossible de récupérer les utilisateurs.'
        );

      }

    } finally {

      if (!signal?.aborted) {

        setLoading(false);

      }

    }

  }, [token]);

  // Chargement automatique des utilisateurs

  useEffect(() => {

    const controller = new AbortController();

    fetchUtilisateurs(controller.signal);

    return () => controller.abort();

  }, [fetchUtilisateurs]);

  // Réinitialiser la pagination

  useEffect(() => {

    setCurrentPage(1);

  }, [search, roleFilter]);

  // Recherche et filtrage

  const filteredUsers = utilisateurs.filter(user => {

    const query = search.trim().toLowerCase();

    const fullName =
      `${user.nom ?? ''} ${user.prenom ?? ''}`
        .toLowerCase();

    const email =
      String(user.email ?? '').toLowerCase();

    const telephone =
      String(user.telephone ?? '');

    const matchesSearch =

      fullName.includes(query) ||

      email.includes(query) ||

      telephone.includes(query);

    const matchesRole =

      roleFilter === '' ||

      user.role === roleFilter;

    return matchesSearch && matchesRole;

  });

  // Statistiques

  const totalAdmins = utilisateurs.filter(

    user => user.role === 'admin'

  ).length;

  const totalClients = utilisateurs.filter(

    user => user.role === 'client'

  ).length;

  const totalLivreurs = utilisateurs.filter(

    user => user.role === 'livreur'

  ).length;

  // Pagination

  const totalPages = Math.max(

    1,

    Math.ceil(
      filteredUsers.length / ITEMS_PER_PAGE
    )

  );

  const paginatedUsers = filteredUsers.slice(

    (currentPage - 1) * ITEMS_PER_PAGE,

    currentPage * ITEMS_PER_PAGE

  );

  // Affichage d'un utilisateur

  const renderUtilisateur = ({ item: user }) => {

    const roleColor =
      ROLE_COLORS[user.role] || '#6B7280';

    const RoleIcon =
      user.role === 'admin'
        ? Shield
        : user.role === 'livreur'
          ? Truck
          : User;

    return (

      <View style={styles.userCard}>

        <View style={styles.cardHeader}>

          <View

            style={[
              styles.avatar,
              {
                backgroundColor: `${roleColor}18`,
              },
            ]}

          >

            <RoleIcon
              size={29}
              color={roleColor}
            />

          </View>

          <View style={styles.identity}>

            <Text style={styles.userName}>

              {`${user.nom ?? ''} ${user.prenom ?? ''}`
                .trim() || 'Utilisateur'}

            </Text>

            <Text style={styles.userId}>

              Utilisateur #{user.id}

            </Text>

          </View>

          <View

            style={[
              styles.roleBadge,
              {
                backgroundColor: `${roleColor}18`,
              },
            ]}

          >

            <Text

              style={[
                styles.roleText,
                { color: roleColor },
              ]}

            >

              {ROLE_LABELS[user.role] ||
                user.role ||
                'Inconnu'}

            </Text>

          </View>

        </View>

        <View style={styles.separator} />

        {/* Email */}

        <View style={styles.infoRow}>

          <View style={styles.infoIcon}>

            <Mail size={19} color="#198754" />

          </View>

          <View style={styles.infoContent}>

            <Text style={styles.infoLabel}>

              Email

            </Text>

            <Text style={styles.infoValue}>

              {user.email || 'Non renseigné'}

            </Text>

          </View>

        </View>

        {/* Téléphone */}

        <View style={styles.infoRow}>

          <View style={styles.infoIcon}>

            <Phone size={19} color="#198754" />

          </View>

          <View style={styles.infoContent}>

            <Text style={styles.infoLabel}>

              Téléphone

            </Text>

            <Text style={styles.infoValue}>

              {user.telephone || 'Non renseigné'}

            </Text>

          </View>

        </View>

      </View>

    );

  };

  return (

    <SafeAreaView style={styles.container}>

      <AdminHeader title="Utilisateurs" />

      {/* Bouton Retour */}

      <TouchableOpacity

        style={styles.backButton}

        onPress={() => navigation.goBack()}

      >

        <ArrowLeft size={22} color="#198754" />

        <Text style={styles.backText}>

          Retour

        </Text>

      </TouchableOpacity>

      <View style={styles.content}>

        {/* En-tête */}

        <View style={styles.sectionHeader}>

          <View style={{ flex: 1 }}>

            <Text style={styles.title}>

              Gestion des utilisateurs

            </Text>

            <Text style={styles.subtitle}>

              Consultez les comptes de la plateforme.

            </Text>

          </View>

          <TouchableOpacity

            style={styles.refreshButton}

            onPress={() => fetchUtilisateurs()}

            disabled={loading}

          >

            <RefreshCw
              size={22}
              color="#FFFFFF"
            />

          </TouchableOpacity>

        </View>

        {/* Nombre total des utilisateurs */}

        <View style={styles.totalCard}>

          <View style={styles.totalIcon}>

            <Users size={30} color="#198754" />

          </View>

          <View>

            <Text style={styles.totalLabel}>

              Total utilisateurs

            </Text>

            <Text style={styles.totalNumber}>

              {loading || error
                ? '—'
                : utilisateurs.length}

            </Text>

          </View>

        </View>

        {/* Statistiques par rôle */}

        <View style={styles.statsContainer}>

          {/* Administrateurs */}

          <View style={styles.statCard}>

            <Shield size={23} color="#7C3AED" />

            <Text

              style={[
                styles.statNumber,
                { color: '#7C3AED' },
              ]}

            >

              {loading || error ? '—' : totalAdmins}

            </Text>

            <Text style={styles.statLabel}>

              Admins

            </Text>

          </View>

          {/* Clients */}

          <View style={styles.statCard}>

            <User size={23} color="#198754" />

            <Text

              style={[
                styles.statNumber,
                { color: '#198754' },
              ]}

            >

              {loading || error ? '—' : totalClients}

            </Text>

            <Text style={styles.statLabel}>

              Clients

            </Text>

          </View>

          {/* Livreurs */}

          <View style={styles.statCard}>

            <Truck size={23} color="#2563EB" />

            <Text

              style={[
                styles.statNumber,
                { color: '#2563EB' },
              ]}

            >

              {loading || error ? '—' : totalLivreurs}

            </Text>

            <Text style={styles.statLabel}>

              Livreurs

            </Text>

          </View>

        </View>

        {/* Barre de recherche */}

        <View style={styles.searchContainer}>

          <Search size={21} color="#6B7280" />

          <TextInput

            style={styles.searchInput}

            placeholder="Rechercher un utilisateur..."

            placeholderTextColor="#9CA3AF"

            value={search}

            onChangeText={setSearch}

            autoCorrect={false}

          />

        </View>

        {/* Filtrage par rôle */}

        <View style={styles.filterContainer}>

          <ScrollView

            horizontal

            showsHorizontalScrollIndicator={false}

          >

            {ROLES.map(role => (

              <TouchableOpacity

                key={role.value}

                style={[
                  styles.filterButton,
                  roleFilter === role.value &&
                    styles.activeFilter,
                ]}

                onPress={() =>
                  setRoleFilter(role.value)
                }

              >

                <Text

                  style={[
                    styles.filterText,
                    roleFilter === role.value &&
                      styles.activeFilterText,
                  ]}

                >

                  {role.label}

                </Text>

              </TouchableOpacity>

            ))}

          </ScrollView>

        </View>

        {/* Chargement des utilisateurs */}

        {loading ? (

          <View style={styles.center}>

            <ActivityIndicator

              size="large"

              color="#198754"

            />

            <Text style={styles.emptyText}>

              Chargement des utilisateurs...

            </Text>

          </View>

        ) : error ? (

          <View style={styles.center}>

            <Text style={styles.errorText}>

              {error}

            </Text>

            <TouchableOpacity

              style={styles.retryButton}

              onPress={() => fetchUtilisateurs()}

            >

              <RefreshCw

                size={18}

                color="#FFFFFF"

              />

              <Text style={styles.retryText}>

                Réessayer

              </Text>

            </TouchableOpacity>

          </View>

        ) : (

          <FlatList

            data={paginatedUsers}

            renderItem={renderUtilisateur}

            keyExtractor={item => String(item.id)}

            showsVerticalScrollIndicator={false}

            keyboardShouldPersistTaps="handled"

            contentContainerStyle={{
              paddingBottom: 15,
              flexGrow: 1,
            }}

            ListEmptyComponent={

              <View style={styles.center}>

                <Users

                  size={48}

                  color="#9CA3AF"

                />

                <Text style={styles.emptyText}>

                  Aucun utilisateur trouvé.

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

  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    marginBottom: 15,
  },

  backText: {
    color: '#198754',
    fontSize: 14,
    fontWeight: '500',
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
    gap: 10,
  },

  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1F2937',
  },

  subtitle: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 5,
  },

  refreshButton: {
    width: 43,
    height: 43,
    borderRadius: 11,
    backgroundColor: '#198754',
    alignItems: 'center',
    justifyContent: 'center',
  },

  totalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 16,
    gap: 15,
    marginBottom: 15,
    elevation: 2,
    shadowColor: '#000000',
    shadowOpacity: 0.08,
    shadowRadius: 5,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },

  totalIcon: {
    width: 55,
    height: 55,
    borderRadius: 12,
    backgroundColor: '#E7F3EB',
    alignItems: 'center',
    justifyContent: 'center',
  },

  totalLabel: {
    color: '#6B7280',
    fontSize: 14,
  },

  totalNumber: {
    color: '#198754',
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: 3,
  },

  statsContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 15,
  },

  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },

  statNumber: {
    fontSize: 23,
    fontWeight: 'bold',
    marginTop: 8,
  },

  statLabel: {
    color: '#6B7280',
    fontSize: 12,
    marginTop: 4,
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
    fontSize: 14,
    color: '#1F2937',
  },

  filterContainer: {
    marginBottom: 15,
  },

  filterButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 20,
    paddingHorizontal: 14,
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

  userCard: {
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
    width: 53,
    height: 53,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
  },

  identity: {
    flex: 1,
    minWidth: 90,
  },

  userName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
  },

  userId: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 5,
  },

  roleBadge: {
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },

  roleText: {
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
    marginBottom: 12,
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
    color: '#6B7280',
    fontSize: 12,
    marginBottom: 4,
  },

  infoValue: {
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
    textAlign: 'center',
    marginTop: 15,
  },

  errorText: {
    color: '#DC2626',
    textAlign: 'center',
    marginBottom: 15,
  },

  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#198754',
    borderRadius: 10,
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 8,
  },

  retryText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  pagination: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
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

});
