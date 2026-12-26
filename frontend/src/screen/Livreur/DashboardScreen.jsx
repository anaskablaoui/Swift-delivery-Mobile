import React, { useEffect, useState } from 'react';
import { ScrollView, Text, RefreshControl } from 'react-native';
import { Truck, Wallet, PackageCheck } from 'lucide-react-native';
import StatCard from '../../Components/Livreur/StatCard';
import GainsChart from '../../Components/Livreur/GainsChart';
import LoadingIndicator, { ErrorMessage } from '../../Components/Livreur/LoadingIndicator';
import { SafeAreaView } from 'react-native-safe-area-context';
import axios from 'axios';
import { useAuth } from '../../Context/authContext';
import { retryRequest } from '../../services/retryRequest';
import { useLivreurData } from '../../Context/LivreurDataContext';

import API_URL from '../../services/apiConfig';
import styles, { colors } from './styles';
import { errorMessage } from '../../utils/errorMessage';

export default function DashboardScreen() {
  const { authData, logout } = useAuth();
  const accessToken = authData?.accessToken;
  const { version } = useLivreurData();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshIndex, setRefreshIndex] = useState(0);
  // Réinitialisation si le compte ou la ressource change.
  useEffect(() => {
    setDashboardData(null);
  }, [accessToken]);

  // Requête au montage, si les dépendances changent ou lors d'une actualisation.
  useEffect(() => {
    if (!accessToken) {
      setDashboardData(null);
      setError('Utilisateur non connecté');
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError('');

    Promise.all([
      axios.get(`${API_URL}/stats/dashboard`, {
        headers: { accessToken },
        signal: controller.signal,
      }).catch((e) => retryRequest(e, logout)),
      axios.get(`${API_URL}/stats/gains-par-mois`, {
        headers: { accessToken },
        signal: controller.signal,
      }).catch((e) => retryRequest(e, logout)),
    ])
      .then((responses) => {
        if (controller.signal.aborted) return;
        const [dashboardResponse, gainsResponse] = responses;
        setDashboardData({
          stats: dashboardResponse.data.stats,
          chart: gainsResponse.data,
        });
      })
      .catch((e) => {
        if (controller.signal.aborted) return;
        setError(errorMessage(e));
        console.log('Status HTTP :', e.response?.status);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => {

      controller.abort();
    };
  }, [accessToken, version, refreshIndex]);

  const refresh = () => setRefreshIndex(previous => previous + 1);

  const stats = dashboardData?.stats;

  return (
    <SafeAreaView style={[styles.container, styles.screenPadding]} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={loading && !!dashboardData}
          onRefresh={refresh} colors={[colors.primary]} />}>
        <Text style={[styles.title, styles.screenTitle]}>Accueil</Text>
        <ErrorMessage message={error} onRetry={refresh} />
        {loading && !dashboardData ? <LoadingIndicator /> : dashboardData ? (
          <>
            <StatCard title="Missions d'aujourd'hui" value={stats?.todayMissions ?? '—'} icon={Truck} />
            <StatCard title="Total des gains" value={stats?.totalGains != null ? Number(stats.totalGains).toFixed(2) + ' DH' : '—'} icon={Wallet} accent />
            <StatCard title="Total des missions" value={stats?.totalMission ?? '—'} icon={PackageCheck} />
            <GainsChart labels={dashboardData.chart?.labels} data={dashboardData.chart?.data} />
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
