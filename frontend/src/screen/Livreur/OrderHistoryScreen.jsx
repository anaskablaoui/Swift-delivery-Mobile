import React, { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import { Text, FlatList } from 'react-native';
import OrderCard from '../../Components/Livreur/OrderCard';
import SearchBar from '../../Components/Livreur/SearchBar';
import OrderFilters from '../../Components/Livreur/OrderFilters';
import Pagination from '../../Components/Livreur/Pagination';
import LoadingIndicator, { ErrorMessage, EmptyState } from '../../Components/Livreur/LoadingIndicator';
import { SafeAreaView } from 'react-native-safe-area-context';
import axios from 'axios';
import { useAuth } from '../../Context/authContext';
import { retryRequest } from '../../services/retryRequest';
import { useLivreurData } from '../../Context/LivreurDataContext';

import API_URL from '../../services/apiConfig';
import styles from './styles';
import { errorMessage } from '../../utils/errorMessage';

const ITEMS_PER_PAGE = 10;
const EMPTY_ORDERS = [];

export default function OrderHistoryScreen({ navigation }) {
  const { authData, logout } = useAuth();
  const accessToken = authData?.accessToken;
  const { version } = useLivreurData();
  const [orders, setOrders] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshIndex, setRefreshIndex] = useState(0);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const listRef = useRef(null);
  // Réinitialisation si le compte ou la ressource change.
  useEffect(() => {
    setOrders(null);
  }, [accessToken]);

  // Requête au montage, si les dépendances changent ou lors d'une actualisation.
  useEffect(() => {
    if (!accessToken) {
      setOrders(null);
      setError('Utilisateur non connecté');
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError('');

    const timeout = setTimeout(() => {
      axios.get(`${API_URL}/commandes`, {
        headers: { accessToken },
        params: { search, status },
        signal: controller.signal,
      }).catch((e) => retryRequest(e, logout))
        .then((response) => {
          if (controller.signal.aborted) return;
          if (!Array.isArray(response.data)) throw new Error('Format des commandes invalide');
          setOrders(response.data);
        })
        .catch((e) => {
          if (controller.signal.aborted) return;
          setError(errorMessage(e));
          console.log('Status HTTP :', e.response?.status);
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    }, 500);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [accessToken, search, status, version, refreshIndex]);

  const refresh = () => setRefreshIndex(previous => previous + 1);

  const allOrders = orders || EMPTY_ORDERS;
  const totalPages = Math.max(1, Math.ceil(allOrders.length / ITEMS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);

  // Conserve la même liste visible tant que les données et la page ne changent pas.
  const visibleOrders = useMemo(() => {
    return allOrders.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);
  }, [allOrders, currentPage]);

  const handleDetails = useCallback(id => navigation.navigate('DeliveryDetails', { id }), [navigation]);
  const handleMission = useCallback(id => navigation.navigate('Mission', { id }), [navigation]);

  const renderOrder = useCallback(({ item }) => (
    <OrderCard order={item} onDetails={handleDetails} onMission={handleMission} />
  ), [handleDetails, handleMission]);

  const changePage = useCallback(next => {
    setPage(next);
    listRef.current?.scrollToOffset({ offset: 0, animated: true });
  }, []);

  return (
    <SafeAreaView style={[styles.container, styles.screenPadding]} edges={['top', 'left', 'right']}>
      <Text style={[styles.title, styles.screenTitle]}>Historique des commandes</Text>
      <SearchBar value={search} onChangeText={text => {
        setPage(1);
        setSearch(text);
      }} />
      <OrderFilters status={status} onStatusChange={value => {
        setPage(1);
        setStatus(value);
      }} />
      <ErrorMessage message={error} onRetry={refresh} />
      {loading && orders === null ? <LoadingIndicator /> : (
        <FlatList ref={listRef} data={visibleOrders}
          keyExtractor={item => String(item.id)}
          renderItem={renderOrder}
          contentContainerStyle={styles.list}
          refreshing={loading}
          onRefresh={() => {
            setPage(1);
            refresh();
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={!error && !loading ? <EmptyState message="Aucune commande trouvée" /> : null}
          ListFooterComponent={<Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={changePage} />}
        />
      )}
    </SafeAreaView>
  );
}
