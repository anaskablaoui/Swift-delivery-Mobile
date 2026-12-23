import React, { useCallback } from 'react';
import { ScrollView, Text, Pressable, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Truck, Wallet, PackageCheck } from 'lucide-react-native';
import StatCard from '../../Components/Livreur/StatCard';
import GainsChart from '../../Components/Livreur/GainsChart';
import LoadingIndicator, { ErrorMessage } from '../../Components/Livreur/LoadingIndicator';
import { colors, ui } from '../../Components/Livreur/theme';
import useLivreurResource from '../../hooks/useLivreurResource';
import { useLivreurData } from '../../Context/LivreurDataContext';

export default function DashboardScreen() {
  const { version, livreurApi } = useLivreurData();
  const fetcher = useCallback(async signal => {
    console.log('TEST : Chargement Dashboard');
    const [dashboard, chart] = await Promise.all([
      livreurApi.get('/stats/dashboard', { signal }),
      livreurApi.get('/stats/gains-par-mois', { signal })
    ]);
    if (!dashboard.data?.stats) throw new Error('Statistiques indisponibles');
    return { stats: dashboard.data.stats, chart: chart.data };
  }, [livreurApi]);
  const { data, loading, error, refresh } =
    useLivreurResource(fetcher, 0, {
        staleTime: 30000,
        invalidationVersion: version
    });
  const stats = data?.stats;
  return (
    <SafeAreaView style={ui.screen} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={ui.list} refreshControl={<RefreshControl refreshing={loading && !!data} onRefresh={refresh} colors={[colors.primary]} />}>
        <Text style={ui.title}>Accueil</Text>
        <ErrorMessage message={error} onRetry={refresh} />
        {loading && !data ? <LoadingIndicator /> : <>
          <StatCard title="Missions d’aujourd’hui" value={stats?.todayMissions ?? '—'} icon={Truck} />
          <StatCard title="Total des gains" value={stats?.totalGains != null ? Number(stats.totalGains).toFixed(2) + ' DH' : '—'} icon={Wallet} accent />
          <StatCard title="Total des missions" value={stats?.totalMission ?? '—'} icon={PackageCheck} />
          <GainsChart labels={data?.chart?.labels} data={data?.chart?.data} />
        </>}
      </ScrollView>
    </SafeAreaView>
  );
}
