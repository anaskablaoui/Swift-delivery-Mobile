
import React, {
  useEffect,
  useState,
  useCallback,
} from 'react';

import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  StatusBar,
  TouchableOpacity,
  Alert,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import {
  LogOut,
  RefreshCw,
} from 'lucide-react-native';

import axios from 'axios';

import { useAuth } from '../../Context/authContext';
import { retryRequest } from '../../services/retryRequest';
import API_URL from '../../services/apiConfig';

// Carte statistique

function StatCard({ title, value, icon, color }) {

  return (

    <View style={styles.statCard}>

      <View style={styles.statTop}>

        <Text style={styles.statIcon}>
          {icon}
        </Text>

        <View
          style={[
            styles.statIndicator,
            { backgroundColor: color },
          ]}
        />

      </View>

      <Text style={styles.statTitle}>
        {title}
      </Text>

      <Text style={[styles.statValue, { color }]}>
        {value}
      </Text>

    </View>

  );

}

// Page Dashboard

export default function DashboardScreen() {

  const { authData, logout } = useAuth();

  const token = authData?.accessToken;

  const [stats, setStats] = useState({
    totalClient: 0,
    totalLivreur: 0,
    totalGains: 0,
  });

  const [chartData, setChartData] = useState({
    labels: [],
    data: [],
  });

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState('');

  // Déconnexion

  const handleLogout = () => {

    Alert.alert(

      'Déconnexion',

      'Voulez-vous vraiment vous déconnecter ?',

      [
        {
          text: 'Annuler',
          style: 'cancel',
        },

        {
          text: 'Déconnexion',

          style: 'destructive',

          onPress: async () => {

            try {

              await logout();

            } catch (err) {

              Alert.alert(
                'Erreur',
                'Impossible de se déconnecter.'
              );

            }

          },

        },

      ]

    );

  };

  // API : Récupération des données

  const fetchDashboard = useCallback(

    async (isRefresh = false) => {

      if (isRefresh) {

        setRefreshing(true);

      } else {

        setLoading(true);

      }

      setError('');

      try {

        if (!token) {

          setError(
            'Session absente. Reconnectez-vous.'
          );

          return;

        }

        // Récupération des statistiques et des gains

        const [statsResponse, gainsResponse] =
          await Promise.all([

            axios.get(

              `${API_URL}/stats/dashboard`,

              {
                headers: {
                  accessToken: token,
                },

                timeout: 15000,
              }

            ).catch((e) => retryRequest(e, logout)),

            axios.get(

              `${API_URL}/stats/gains-par-mois`,

              {
                headers: {
                  accessToken: token,
                },

                timeout: 15000,
              }

            ).catch((e) => retryRequest(e, logout)),

          ]);

        // Statistiques générales

        setStats({

          totalClient:
            statsResponse.data.stats?.totalClient ?? 0,

          totalLivreur:
            statsResponse.data.stats?.totalLivreur ?? 0,

          totalGains:
            statsResponse.data.stats?.totalGains ?? 0,

        });

        // Gains mensuels

        setChartData({

          labels: gainsResponse.data.labels || [],

          data: gainsResponse.data.data || [],

        });

        console.log(
          'Dashboard récupéré avec succès'
        );

      } catch (err) {

        console.log(
          'Erreur Dashboard :',
          err.message
        );

        console.log(
          'Status :',
          err.response?.status
        );

        console.log(
          'Backend :',
          err.response?.data
        );

        if (err.response?.status === 401) {

          setError(
            'Session refusée ou expirée. Reconnectez-vous.'
          );

        } else {

          setError(

            err.response?.data?.message ||

            err.response?.data?.error ||

            'Impossible de récupérer les données.'

          );

        }

      } finally {

        setLoading(false);

        setRefreshing(false);

      }

    },

    [token]

  );

  // Chargement automatique des données

  useEffect(() => {

    fetchDashboard();

  }, [fetchDashboard]);

  // Formatage des nombres

  const formatNumber = (value) => {

    return Number(value || 0)
      .toLocaleString('fr-FR');

  };

  // Valeur maximale du graphique

  const numericData = chartData.data.map(

    value => Number(value) || 0

  );

  const maxValue = Math.max(...numericData, 1);

  return (

    <SafeAreaView style={styles.container}>

      <StatusBar
        backgroundColor="#F8FAFC"
        barStyle="dark-content"
      />

      {/* HEADER */}

      <View style={styles.header}>

        <View style={styles.headerContent}>

          <Text style={styles.welcome}>
            Bienvenue Admin
          </Text>

          <Text style={styles.headerSubtitle}>
            Voici un aperçu de votre activité
          </Text>

        </View>

        <View style={styles.headerActions}>

          {/* Bouton actualiser */}

          <TouchableOpacity

            style={styles.refreshButton}

            onPress={() => fetchDashboard(true)}

            disabled={refreshing || loading}

            accessibilityLabel="Actualiser"

          >

            {refreshing ? (

              <ActivityIndicator
                size="small"
                color="#16A34A"
              />

            ) : (

              <RefreshCw
                size={22}
                color="#16A34A"
              />

            )}

          </TouchableOpacity>

          {/* Bouton déconnexion */}

          <TouchableOpacity

            style={styles.logoutButton}

            onPress={handleLogout}

            accessibilityLabel="Déconnexion"

          >

            <LogOut
              size={22}
              color="#FFFFFF"
            />

          </TouchableOpacity>

        </View>

      </View>

      {/* CHARGEMENT */}

      {loading ? (

        <View style={styles.centerContainer}>

          <ActivityIndicator
            size="large"
            color="#16A34A"
          />

          <Text style={styles.loadingText}>
            Chargement du Dashboard...
          </Text>

        </View>

      ) : (

        <ScrollView

          showsVerticalScrollIndicator={false}

          refreshControl={

            <RefreshControl

              refreshing={refreshing}

              onRefresh={() => fetchDashboard(true)}

              colors={['#16A34A']}

              tintColor="#16A34A"

            />

          }

        >

          {/* MESSAGE ERREUR */}

          {error !== '' && (

            <View style={styles.errorBox}>

              <Text style={styles.errorText}>
                {error}
              </Text>

              <TouchableOpacity
                onPress={() => fetchDashboard()}
              >

                <Text style={styles.retryText}>
                  Réessayer
                </Text>

              </TouchableOpacity>

            </View>

          )}

          {/* STATISTIQUES */}

          <Text style={styles.sectionTitle}>
            Statistiques générales
          </Text>

          <View style={styles.statsContainer}>

            <StatCard

              title="Total clients"

              value={formatNumber(stats.totalClient)}

              icon="👥"

              color="#2563EB"

            />

            <StatCard

              title="Total livreurs"

              value={formatNumber(stats.totalLivreur)}

              icon="🛵"

              color="#EA580C"

            />

            <StatCard

              title="Total gains"

              value={`${formatNumber(stats.totalGains)} DHS`}

              icon="💰"

              color="#16A34A"

            />

          </View>

          {/* GRAPHIQUE DES GAINS */}

          <View style={styles.chartCard}>

            <Text style={styles.chartTitle}>
              Gains par mois
            </Text>

            <Text style={styles.chartSubtitle}>
              Évolution des gains des 12 derniers mois
            </Text>

            {chartData.labels.length > 0 ? (

              <View style={styles.chartContainer}>

                {chartData.labels.map((month, index) => {

                  const amount =
                    Number(chartData.data[index]) || 0;

                  const barWidth = Math.max(

                    0,

                    Math.min(
                      100,
                      (amount / maxValue) * 100
                    )

                  );

                  return (

                    <View

                      key={`${month}-${index}`}

                      style={styles.chartRow}

                    >

                      <Text style={styles.monthLabel}>
                        {month}
                      </Text>

                      <View style={styles.barBackground}>

                        <View

                          style={[
                            styles.bar,
                            {
                              width: `${barWidth}%`,
                            },
                          ]}

                        />

                      </View>

                      <Text style={styles.amountLabel}>
                        {formatNumber(amount)} DHS
                      </Text>

                    </View>

                  );

                })}

              </View>

            ) : (

              <Text style={styles.emptyText}>
                Aucune donnée disponible pour le moment.
              </Text>

            )}

          </View>

          {/* FOOTER */}

          <Text style={styles.footer}>
            SwiftDelivery - Administration
          </Text>

        </ScrollView>

      )}

    </SafeAreaView>

  );

}

// STYLES

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },

  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
  },

  loadingText: {
    marginTop: 12,
    color: '#64748B',
    fontSize: 14,
  },

  header: {
    paddingHorizontal: 20,
    paddingTop: 25,
    paddingBottom: 25,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },

  headerContent: {
    flex: 1,
  },

  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  welcome: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#1E293B',
  },

  headerSubtitle: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 6,
  },

  refreshButton: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#DCFCE7',
    justifyContent: 'center',
    alignItems: 'center',
  },

  logoutButton: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#B94A48',
    justifyContent: 'center',
    alignItems: 'center',
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#1E293B',
    marginHorizontal: 20,
    marginBottom: 15,
  },

  statsContainer: {
    paddingHorizontal: 20,
    gap: 12,
  },

  statCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 18,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },

  statTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  statIcon: {
    fontSize: 25,
  },

  statIndicator: {
    width: 9,
    height: 9,
    borderRadius: 10,
  },

  statTitle: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 12,
  },

  statValue: {
    fontSize: 25,
    fontWeight: 'bold',
    marginTop: 5,
  },

  chartCard: {
    backgroundColor: '#FFFFFF',
    margin: 20,
    padding: 18,
    borderRadius: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },

  chartTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
  },

  chartSubtitle: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 6,
    marginBottom: 25,
  },

  chartContainer: {
    gap: 17,
  },

  chartRow: {
    gap: 8,
  },

  monthLabel: {
    fontSize: 12,
    color: '#475569',
  },

  barBackground: {
    width: '100%',
    height: 12,
    backgroundColor: '#E2E8F0',
    borderRadius: 10,
    overflow: 'hidden',
  },

  bar: {
    height: 12,
    backgroundColor: '#16A34A',
    borderRadius: 10,
  },

  amountLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#16A34A',
    textAlign: 'right',
  },

  emptyText: {
    textAlign: 'center',
    color: '#94A3B8',
    paddingVertical: 20,
  },

  errorBox: {
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: '#FEE2E2',
    padding: 15,
    borderRadius: 10,
  },

  errorText: {
    color: '#B91C1C',
    fontSize: 13,
  },

  retryText: {
    color: '#B91C1C',
    fontWeight: 'bold',
    marginTop: 8,
  },

  footer: {
    textAlign: 'center',
    color: '#94A3B8',
    fontSize: 12,
    marginBottom: 25,
  },

});
