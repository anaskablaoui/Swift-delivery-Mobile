import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  TouchableOpacity,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import {
  Users,
  Truck,
  Wallet,
  RefreshCw,
} from 'lucide-react-native';

import { LineChart } from 'react-native-chart-kit';

import AdminHeader from '../Components/AdminHeader';
import AdminMenu from '../Components/AdminMenu';
import StatCard from '../Components/StatCard';
import Loading from '../Components/Loading';

import api from '../../services/adminService';

export default function Dashboard({ navigation }) {

  const { width } = useWindowDimensions();

  const [listOfStats, setListOfStats] = useState({
    totalClient: 0,
    totalLivreur: 0,
    totalGains: 0,
  });

  const [chartData, setChartData] = useState({
    labels: [],
    data: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = async () => {

    try {

      setLoading(true);
      setError('');

      const [statsResponse, gainsResponse] =
        await Promise.all([
          api.get('/stats/dashboard'),
          api.get('/stats/gains-par-mois'),
        ]);

      setListOfStats(statsResponse.data.stats);

      setChartData({
        labels: gainsResponse.data.labels,
        data: gainsResponse.data.data.map(
          value => Number(value) || 0
        ),
      });

    } catch (err) {

      setError(
        'Impossible de récupérer les statistiques.'
      );

    } finally {

      setLoading(false);

    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  return (

    <SafeAreaView style={styles.container}>

      <AdminHeader title="Dashboard" />

      {loading ? (

        <Loading message="Chargement des statistiques..." />

      ) : error ? (

        <View style={styles.errorContainer}>

          <Text style={styles.errorText}>
            {error}
          </Text>

          <TouchableOpacity
            style={styles.retryButton}
            onPress={fetchDashboard}
          >

            <RefreshCw size={18} color="#FFFFFF" />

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

          <StatCard
            title="Total clients"
            value={listOfStats.totalClient}
            icon={Users}
          />

          <StatCard
            title="Total livreurs"
            value={listOfStats.totalLivreur}
            icon={Truck}
          />

          <StatCard
            title="Total gains"
            value={`${listOfStats.totalGains} DHS`}
            color="#198754"
            icon={Wallet}
          />

          <View style={styles.chartContainer}>

            <Text style={styles.chartTitle}>
              Gains des 12 derniers mois
            </Text>

            <Text style={styles.chartSubtitle}>
              Évolution des revenus en DHS
            </Text>

            {chartData.data.length > 0 ? (

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
              >

                <LineChart

                  data={{
                    labels: chartData.labels,
                    datasets: [
                      {
                        data: chartData.data,
                      },
                    ],
                  }}

                  width={Math.max(
                    width - 64,
                    chartData.labels.length * 48
                  )}

                  height={240}

                  fromZero

                  yAxisSuffix=""

                  chartConfig={{

                    backgroundColor: '#FFFFFF',

                    backgroundGradientFrom: '#FFFFFF',

                    backgroundGradientTo: '#FFFFFF',

                    decimalPlaces: 0,

                    color: (opacity = 1) =>
                      `rgba(22, 163, 74, ${opacity})`,

                    labelColor: (opacity = 1) =>
                      `rgba(107, 114, 128, ${opacity})`,

                    propsForDots: {
                      r: '4',
                      strokeWidth: '2',
                      stroke: '#198754',
                    },

                    propsForBackgroundLines: {
                      stroke: '#E5E7EB',
                    },

                  }}

                  bezier

                  style={styles.chart}

                />

              </ScrollView>

            ) : (

              <Text style={styles.emptyText}>
                Aucun gain disponible.
              </Text>

            )}

          </View>

        </ScrollView>

      )}

      <AdminMenu
        navigation={navigation}
        activeScreen="Dashboard"
      />

    </SafeAreaView>

  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },

  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 10,
  },

  chartContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 16,
    marginTop: 5,
    marginBottom: 25,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 5,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },

  chartTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 5,
  },

  chartSubtitle: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 20,
  },

  chart: {
    borderRadius: 12,
  },

  emptyText: {
    color: '#6B7280',
    textAlign: 'center',
    paddingVertical: 30,
  },

  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },

  errorText: {
    fontSize: 15,
    color: '#B94A48',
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