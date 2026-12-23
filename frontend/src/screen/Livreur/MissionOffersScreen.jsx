import React, { useEffect, useState, useRef, useCallback } from 'react';
import { Text, FlatList, Alert } from 'react-native';
import MissionOfferCard from '../../Components/Livreur/MissionOfferCard';
import LoadingIndicator, { ErrorMessage, EmptyState } from '../../Components/Livreur/LoadingIndicator';
import { SafeAreaView } from 'react-native-safe-area-context';
import axios from 'axios';
import { useAuth } from '../../Context/authContext';
import { useLivreurData } from '../../Context/LivreurDataContext';

import API_URL from '../../services/apiConfig';
import styles from './styles';

export default function MissionOffersScreen() {
  const { authData } = useAuth();
  const accessToken = authData?.accessToken;
  const { version, invalidateData } = useLivreurData();
  const [offers, setOffers] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshIndex, setRefreshIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  // Réinitialisation si le compte ou la ressource change.
  useEffect(() => {
    setOffers(null);
  }, [accessToken]);

  // Requête au montage, si les dépendances changent ou lors d'une actualisation.
  useEffect(() => {

  if (!accessToken) {
    setOffers(null);
    setError('Utilisateur non connecté');
    setLoading(false);
    return;
  }

  const controller = new AbortController();

  setLoading(true);
  setError('');

  console.log('API : Chargement des offres de mission');

  axios.get(`${API_URL}/mission`, {
    headers: { accessToken },
    signal: controller.signal,
  })
  .then(response => {

    if (controller.signal.aborted) return;

    console.log('Status HTTP :', response.status);

    if (!Array.isArray(response.data)) {
      console.log('Format réponse :', typeof response.data);
      throw new Error('Format des offres invalide');
    }

    console.log('Nombre des offres :', response.data.length);

    console.log(
      'Propriétés de la première offre :',
      Object.keys(response.data[0] ?? {})
    );

    const filteredOffers = response.data.filter(
      offer => offer?.commande
    );

    console.log(
      'Nombre des offres après filtrage :',
      filteredOffers.length
    );

    setOffers(filteredOffers);

  })
  .catch(e => {

    if (controller.signal.aborted) return;

    console.log('Erreur API mission :', e.message);
    console.log('Status :', e.response?.status);

    setError(
      typeof e.response?.data?.message === 'string'
        ? e.response.data.message
        : e.message || 'Une erreur est survenue.'
    );

  })
  .finally(() => {

    if (!controller.signal.aborted) {
      setLoading(false);
    }

  });

  return () => controller.abort();

}, [accessToken, version, refreshIndex]);

  const refresh = () => setRefreshIndex(previous => previous + 1);

  // Empêche les doubles validations.
  const mutate = useCallback(async (id, accept) => {
    if (lock.current || !accessToken) return;
    lock.current = true;
    setBusy(true);

    try {
      if (accept) {
        await axios.patch(`${API_URL}/mission/${id}/validate`, {}, {
          headers: { accessToken },
        });
      } else {
        await axios.delete(`${API_URL}/mission/${id}/refuse`, {
          headers: { accessToken },
        });
      }

      setOffers(previous => (previous || []).filter(offer => offer.id !== id));
      // Le changement de version actualise les écrans concernés, offres incluses.
      setLoading(true);
      invalidateData();
      Alert.alert('Succès', accept ? 'Mission acceptée.' : 'Offre refusée.');
    } catch (e) {
      Alert.alert('Erreur', typeof e.response?.data?.message === 'string' ? e.response.data.message : e.message || 'Une erreur est survenue.');
      setRefreshIndex(previous => previous + 1);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }, [accessToken, invalidateData]);

  const confirm = useCallback((id, accept) => {
    Alert.alert(
      accept ? 'Accepter la mission' : 'Refuser la mission',
      accept ? "Confirmer l'acceptation de cette mission ?" : 'Confirmer le refus de cette offre ?',
      [
        { text: 'Annuler', style: 'cancel' },
        { text: accept ? 'Accepter' : 'Refuser', onPress: () => mutate(id, accept) },
      ]
    );
  }, [mutate]);

  // Fonctions stables passées aux cartes de la FlatList.
  const handleAccept = useCallback(id => confirm(id, true), [confirm]);
  const handleRefuse = useCallback(id => confirm(id, false), [confirm]);
  const disabled = busy || loading || !!error;
  const renderOffer = useCallback(({ item }) => (
    <MissionOfferCard offer={item} disabled={disabled}
      onAccept={handleAccept} onRefuse={handleRefuse} />
  ), [disabled, handleAccept, handleRefuse]);

  return (
    <SafeAreaView style={[styles.container, styles.screenPadding]} edges={['top', 'left', 'right']}>
      <Text style={[styles.title, styles.screenTitle]}>Offres de mission</Text>
      <ErrorMessage message={error} onRetry={refresh} />
      {loading && offers === null ? <LoadingIndicator /> : (
        <FlatList data={offers || []}
          keyExtractor={item => String(item.id)}
          contentContainerStyle={styles.list}
          refreshing={loading}
          onRefresh={refresh}
          renderItem={renderOffer}
          extraData={disabled}
          ListEmptyComponent={!error && !loading ? <EmptyState message="Aucune offre de mission disponible" /> : null}
        />
      )}
    </SafeAreaView>
  );
}
