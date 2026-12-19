import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  IdCard,
  RefreshCw,
} from 'lucide-react-native';

import AdminHeader from '../Components/AdminHeader';
import AdminMenu from '../Components/AdminMenu';

import api from '../../services/adminService';

// Composant pour afficher une information

function InfoField({ label, value, icon: Icon }) {

  return (

    <View style={styles.fieldContainer}>

      <Text style={styles.label}>
        {label}
      </Text>

      <View style={styles.field}>

        <Icon size={20} color="#198754" />

        <Text style={styles.fieldValue}>
          {value || 'Non renseigné'}
        </Text>

      </View>

    </View>

  );
}

// Page principale

export default function ClientDetails({
  route,
  navigation,
}) {

  const id = route?.params?.id;

  const [client, setClient] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [imageError, setImageError] = useState(false);

  // Récupérer les informations du client

  const fetchClient = async () => {

    try {

      setLoading(true);
      setError('');

      if (id == null) {

        setError('Identifiant du client manquant.');
        return;

      }

      const response = await api.get(
        `/clients/${id}`
      );

      setClient(response.data);
      setImageError(false);

    } catch (err) {

      setError(
        'Impossible de récupérer les informations du client.'
      );

    } finally {

      setLoading(false);

    }

  };

  useEffect(() => {

    fetchClient();

  }, [id]);

  return (

    <SafeAreaView style={styles.container}>

      <AdminHeader title="Détails du client" />

      {/* Bouton Retour */}

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >

        <ArrowLeft size={22} color="#198754" />

        <Text style={styles.backText}>
          Retour aux clients
        </Text>

      </TouchableOpacity>

      {loading ? (

        <View style={styles.center}>

          <ActivityIndicator
            size="large"
            color="#198754"
          />

          <Text style={styles.loadingText}>
            Chargement du client...
          </Text>

        </View>

      ) : error ? (

        <View style={styles.center}>

          <Text style={styles.errorText}>
            {error}
          </Text>

          <TouchableOpacity
            style={styles.retryButton}
            onPress={fetchClient}
          >

            <RefreshCw size={19} color="#FFFFFF" />

            <Text style={styles.retryText}>
              Réessayer
            </Text>

          </TouchableOpacity>

        </View>

      ) : (

        <ScrollView
          style={styles.content}
          showsVerticalScrollIndicator={false}
        >

          <Text style={styles.pageTitle}>
            Profil du client
          </Text>

          <Text style={styles.subtitle}>
            Consultez les informations personnelles.
          </Text>

          {/* Carte du profil */}

          <View style={styles.profileCard}>

            <View style={styles.avatar}>

              {client.photo && !imageError ? (

                <Image
                  source={{ uri: client.photo }}
                  style={styles.avatarImage}
                  onError={() => setImageError(true)}
                />

              ) : (

                <User
                  size={55}
                  color="#198754"
                />

              )}

            </View>

            <Text style={styles.clientName}>
              {client.nom} {client.prenom}
            </Text>

            <Text style={styles.clientEmail}>
              {client.email}
            </Text>

            <View style={styles.roleBadge}>

              <User size={15} color="#198754" />

              <Text style={styles.roleText}>
                Client
              </Text>

            </View>

          </View>

          {/* Informations personnelles */}

          <View style={styles.infoCard}>

            <View style={styles.sectionHeader}>

              <IdCard
                size={24}
                color="#198754"
              />

              <Text style={styles.sectionTitle}>
                Informations personnelles
              </Text>

            </View>

            <InfoField
              label="Nom"
              value={client.nom}
              icon={User}
            />

            <InfoField
              label="Prénom"
              value={client.prenom}
              icon={User}
            />

            <InfoField
              label="Email"
              value={client.email}
              icon={Mail}
            />

            <InfoField
              label="Téléphone"
              value={client.telephone}
              icon={Phone}
            />

          </View>

          {/* Bouton Retour */}

          <TouchableOpacity
            style={styles.returnButton}
            onPress={() => navigation.goBack()}
          >

            <ArrowLeft
              size={20}
              color="#FFFFFF"
            />

            <Text style={styles.returnText}>
              Retour à la liste des clients
            </Text>

          </TouchableOpacity>

          <View style={{ height: 25 }} />

        </ScrollView>

      )}

      {/* Menu inférieur */}

      <AdminMenu
        navigation={navigation}
        activeScreen="Clients"
      />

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

  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    marginBottom: 20,
  },

  backText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#198754',
  },

  pageTitle: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#1F2937',
  },

  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 5,
    marginBottom: 20,
  },

  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 25,
    alignItems: 'center',
    marginBottom: 20,
    elevation: 3,
    shadowColor: '#000000',
    shadowOpacity: 0.08,
    shadowRadius: 5,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },

  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#E7F3EB',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    marginBottom: 15,
    borderWidth: 3,
    borderColor: '#D1E7DD',
  },

  avatarImage: {
    width: '100%',
    height: '100%',
  },

  clientName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1F2937',
    textAlign: 'center',
  },

  clientEmail: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 7,
    textAlign: 'center',
  },

  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E7F3EB',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 7,
    marginTop: 15,
    gap: 6,
  },

  roleText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#198754',
  },

  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 18,
    marginBottom: 20,
    elevation: 3,
    shadowColor: '#000000',
    shadowOpacity: 0.08,
    shadowRadius: 5,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 22,
  },

  sectionTitle: {
    flex: 1,
    fontSize: 17,
    fontWeight: 'bold',
    color: '#1F2937',
  },

  fieldContainer: {
    marginBottom: 17,
  },

  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },

  field: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E9EDF3',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 15,
    gap: 12,
  },

  fieldValue: {
    flex: 1,
    fontSize: 15,
    color: '#1F2937',
  },

  returnButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#198754',
    borderRadius: 12,
    padding: 15,
    gap: 10,
  },

  returnText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },

  loadingText: {
    color: '#6B7280',
    marginTop: 15,
  },

  errorText: {
    color: '#DC2626',
    textAlign: 'center',
    marginBottom: 20,
  },

  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#198754',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
    gap: 8,
  },

  retryText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

});