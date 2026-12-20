import React, { useCallback, useRef, useState } from 'react';
import { Text, FlatList, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MissionOfferCard from '../../Components/Livreur/MissionOfferCard';
import LoadingIndicator, { ErrorMessage, EmptyState } from '../../Components/Livreur/LoadingIndicator';
import { ui } from '../../Components/Livreur/theme';
import useLivreurResource, { errorMessage } from '../../hooks/useLivreurResource';
import livreurApi from '../../services/livreurApi';

export default function MissionOffersScreen() {
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const fetcher = useCallback(async signal => {
    const response = await livreurApi.get('/mission', { signal });
    if (!Array.isArray(response.data)) throw new Error('Format des offres invalide');
    return response.data.filter(offer => offer.commande);
  }, []);
  const { data, setData, loading, error, refresh } = useLivreurResource(fetcher);

  async function mutate(id, accept) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      if (accept) await livreurApi.patch(`/mission/${id}/validate`, {});
      else await livreurApi.delete(`/mission/${id}/refuse`);
      setData(previous => (previous || []).filter(offer => offer.id !== id));
      refresh();
      Alert.alert('Succès', accept ? 'Mission acceptée.' : 'Offre refusée.');
    } catch (err) {
      Alert.alert('Erreur', errorMessage(err));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  function confirm(id, accept) {
    Alert.alert(
      accept ? 'Accepter la mission' : 'Refuser la mission',
      accept ? 'Confirmer l’acceptation de cette mission ?' : 'Confirmer le refus de cette offre ?',
      [
        { text: 'Annuler', style: 'cancel' },
        { text: accept ? 'Accepter' : 'Refuser', style: accept ? 'default' : 'destructive', onPress: () => mutate(id, accept) }
      ]
    );
  }

  return <SafeAreaView style={ui.screen} edges={['top', 'left', 'right']}>
    <Text style={ui.title}>Offres de mission</Text>
    <ErrorMessage message={error} onRetry={refresh} />
    {loading && data === null ? <LoadingIndicator /> :
      <FlatList data={data || []} keyExtractor={offer => String(offer.id)}
        contentContainerStyle={ui.list} refreshing={loading} onRefresh={refresh}
        renderItem={({ item }) => <MissionOfferCard offer={item} disabled={busy || loading}
          onAccept={id => confirm(id, true)} onRefuse={id => confirm(id, false)} />}
        ListEmptyComponent={!error && !loading ? <EmptyState message="Aucune offre de mission disponible" /> : null} />}
  </SafeAreaView>;
}
