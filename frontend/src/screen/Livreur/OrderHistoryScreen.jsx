import React, { useCallback, useState, useRef } from 'react';
import { Text, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import OrderCard from '../../Components/Livreur/OrderCard';
import SearchBar from '../../Components/Livreur/SearchBar';
import OrderFilters from '../../Components/Livreur/OrderFilters';
import Pagination from '../../Components/Livreur/Pagination';
import LoadingIndicator, { ErrorMessage, EmptyState } from '../../Components/Livreur/LoadingIndicator';
import { ui } from '../../Components/Livreur/theme';
import useLivreurResource from '../../hooks/useLivreurResource';
import livreurApi from '../../services/livreurApi';

const ITEMS_PER_PAGE = 10;

export default function OrderHistoryScreen({ navigation })  {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const listRef = useRef(null);

  const fetcher = useCallback(async signal => {
    const response = await livreurApi.get('/commandes', { params: { search, status }, signal });
    if (!Array.isArray(response.data)) throw new Error('Format des commandes invalide');
    return response.data;
  }, [search, status]);

  const { data, loading, error, refresh } = useLivreurResource(fetcher, 500);
  const orders = data || [];
  const totalPages = Math.max(1, Math.ceil(orders.length / ITEMS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const visibleOrders = orders.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  function changePage(next) {
    setPage(next);
    listRef.current?.scrollToOffset({ offset: 0, animated: true });
  }

  return <SafeAreaView style={ui.screen} edges={['top', 'left', 'right']}>
    <Text style={ui.title}>Historique des commandes</Text>
    <SearchBar value={search} onChangeText={text => { setPage(1); setSearch(text); }} />
    <OrderFilters status={status} onStatusChange={value => { setPage(1); setStatus(value); }} />
    <ErrorMessage message={error} onRetry={refresh} />
    {loading && data === null ? <LoadingIndicator /> :
      <FlatList ref={listRef} data={visibleOrders} keyExtractor={order => String(order.id)}
      renderItem={({ item }) => (

    <OrderCard

        order={item}

        onDetails={id =>

            navigation.navigate('DeliveryDetails', {
                id
            })

        }
      onMission={id =>
            navigation.navigate('Mission', {
                id
            })
        }

    />

    )}
        contentContainerStyle={ui.list}
        refreshing={loading} onRefresh={() => { setPage(1); refresh(); }}
        keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
        ListEmptyComponent={!error && !loading ? <EmptyState message="Aucune commande trouvée" /> : null}
        ListFooterComponent={<Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={changePage} />}
      />}
  </SafeAreaView>;
}
