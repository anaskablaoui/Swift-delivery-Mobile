
import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import {
  Search,
  User,
  Users,
  Mail,
  Phone,
  Eye,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react-native';

import AdminHeader from '../../Components/AdminHeader';
import axios from 'axios';
import { useAuth } from '../../Context/authContext';
import { retryRequest } from '../../services/retryRequest';
import API_URL from '../../services/apiConfig';


const ITEMS_PER_PAGE = 10;

// Composant photo du client

function ClientAvatar({ photo }) {
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [photo]);

  return (
    <View style={styles.avatar}>
      {photo && !imageError ? (
        <Image
          source={{ uri: photo }}
          style={styles.avatarImage}
          onError={() => setImageError(true)}
        />
      ) : (
        <User size={30} color="#198754" />
      )}
    </View>
  );
}

// Page principale

export default function Clients({ navigation }) {

  const { authData, logout } = useAuth();
  const token = authData?.accessToken;

  const [listOfClients, setListOfClients] = useState([]);
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  // API : Récupérer les clients avec useEffect

  useEffect(() => {

    const controller = new AbortController();

    const fetchClients = async () => {

      setLoading(true);
      setError('');

      try {

        if (!token) {
          setError('Session absente. Reconnectez-vous.');
          return;
        }

        const response = await axios.get(
          `${API_URL}/clients`,
          {
            headers: {
              accessToken: token,
            },
            params: {
              search: search,
            },
            timeout: 15000,
            signal: controller.signal,
          }
        ).catch((e) => retryRequest(e, logout));

        if (controller.signal.aborted) return;

        if (!Array.isArray(response.data)) {
          throw new Error('Format de réponse inattendu.');
        }

        setListOfClients(response.data);
        setCurrentPage(1);

        console.log(
          'Clients récupérés :',
          response.data.length
        );

      } catch (err) {

        if (controller.signal.aborted) return;

        console.log('Erreur Clients :', err.message);
        console.log('Status :', err.response?.status);

        if (err.response?.status === 401) {
          setError(
            'Session refusée ou expirée. Reconnectez-vous.'
          );
        } else {
          setError(
            'Impossible de récupérer les clients.'
          );
        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false);
        }

      }

    };

    // Recherche avec un délai de 500 ms

    const timer = setTimeout(fetchClients, 500);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };

  }, [search, token, retry]);

  // Pagination

  const totalPages = Math.max(
    1,
    Math.ceil(listOfClients.length / ITEMS_PER_PAGE)
  );

  const paginatedClients = listOfClients.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // Affichage d'un client

  const renderClient = ({ item: client }) => {

    return (

      <View style={styles.clientCard}>

        {/* Photo et nom */}

        <View style={styles.cardHeader}>

          <ClientAvatar photo={client.photo} />

          <View style={styles.clientIdentity}>

            <Text style={styles.clientName}>
              {client.nom} {client.prenom}
            </Text>

            <Text style={styles.clientId}>
              Client #{client.id}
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
              {client.email || 'Non renseigné'}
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
              {client.telephone || 'Non renseigné'}
            </Text>

          </View>

        </View>

        {/* Bouton Voir détails */}

        <TouchableOpacity
          style={styles.detailsButton}
          onPress={() =>
            navigation.navigate('ClientDetails', {
              id: client.id,
            })
          }
        >

          <Eye size={19} color="#198754" />

          <Text style={styles.detailsText}>
            Voir les détails
          </Text>

          <ChevronRight
            size={18}
            color="#198754"
          />

        </TouchableOpacity>

      </View>

    );

  };

  return (

    <SafeAreaView style={styles.container}>

      <AdminHeader title="Clients" />

      <View style={styles.content}>

        {/* Titre */}

        <View style={styles.sectionHeader}>

          <View style={{ flex: 1 }}>

            <Text style={styles.title}>
              Gestion des clients
            </Text>

            <Text style={styles.subtitle}>
              Consultez la liste de vos clients.
            </Text>

          </View>

          <View style={styles.headerIcon}>
            <Users size={25} color="#198754" />
          </View>

        </View>

        {/* Nombre de clients */}

        <View style={styles.totalCard}>

          <View style={styles.totalIcon}>
            <Users size={27} color="#198754" />
          </View>

          <View>

            <Text style={styles.totalLabel}>
              {search.trim()
                ? 'Clients trouvés'
                : 'Total clients'}
            </Text>

            <Text style={styles.totalNumber}>
              {listOfClients.length}
            </Text>

          </View>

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
            autoCorrect={false}
          />

        </View>

        {/* Chargement */}

        {loading ? (

          <View style={styles.center}>

            <ActivityIndicator
              size="large"
              color="#198754"
            />

            <Text style={styles.emptyText}>
              Chargement des clients...
            </Text>

          </View>

        ) : error ? (

          /* Gestion des erreurs */

          <View style={styles.center}>

            <Text style={styles.errorText}>
              {error}
            </Text>

            <TouchableOpacity
              style={styles.retryButton}
              onPress={() =>
                setRetry(previous => previous + 1)
              }
            >

              <Text style={styles.retryText}>
                Réessayer
              </Text>

            </TouchableOpacity>

          </View>

        ) : (

          /* Liste des clients */

          <FlatList
            data={paginatedClients}
            renderItem={renderClient}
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
                  Aucun client trouvé.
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

// Styles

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
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },

  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1F2937',
  },

  subtitle: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 5,
  },

  headerIcon: {
    width: 45,
    height: 45,
    borderRadius: 12,
    backgroundColor: '#E7F3EB',
    alignItems: 'center',
    justifyContent: 'center',
  },

  totalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 15,
    marginBottom: 18,
    gap: 15,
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
    fontSize: 27,
    fontWeight: 'bold',
    color: '#198754',
    marginTop: 3,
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
    marginBottom: 18,
  },

  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
    color: '#1F2937',
  },

  clientCard: {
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
    gap: 13,
  },

  avatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#E7F3EB',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },

  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 29,
  },

  clientIdentity: {
    flex: 1,
  },

  clientName: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#1F2937',
  },

  clientId: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 5,
  },

  separator: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 15,
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    gap: 12,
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

  detailsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#198754',
    backgroundColor: '#E7F3EB',
    borderRadius: 10,
    padding: 12,
    marginTop: 5,
  },

  detailsText: {
    flex: 1,
    color: '#198754',
    fontWeight: '600',
    fontSize: 14,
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
    padding: 8,
    borderRadius: 9,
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
    justifyContent: 'center',
    alignItems: 'center',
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

  retryButton: {
    backgroundColor: '#198754',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
  },

  retryText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

});
