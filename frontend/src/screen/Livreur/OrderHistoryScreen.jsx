import React, {
    useCallback,
    useState,
    useRef,
    useMemo
} from 'react';

import { Text, FlatList } from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import OrderCard from '../../Components/Livreur/OrderCard';

import SearchBar from '../../Components/Livreur/SearchBar';

import OrderFilters from '../../Components/Livreur/OrderFilters';

import Pagination from '../../Components/Livreur/Pagination';

import LoadingIndicator, {
    ErrorMessage,
    EmptyState
} from '../../Components/Livreur/LoadingIndicator';

import { ui } from '../../Components/Livreur/theme';

import useLivreurResource from '../../hooks/useLivreurResource';

import { useLivreurData } from '../../Context/LivreurDataContext';

const ITEMS_PER_PAGE = 10;

const EMPTY_ORDERS = [];

const keyExtractor = order => String(order.id);

export default function OrderHistoryScreen({ navigation }) {
  console.log('RENDER OrderHistoryScreen');

    const { version, livreurApi } = useLivreurData();

    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('');
    const [page, setPage] = useState(1);

    const listRef = useRef(null);

    // Récupération des commandes

    const fetcher = useCallback(async signal => {

      console.log('API : Chargement Commandes');

        const response = await livreurApi.get('/commandes', {
            params: { search, status },
            signal
        });

        if (!Array.isArray(response.data)) {

            throw new Error('Format des commandes invalide');
        }

        return response.data;

    }, [search, status, livreurApi]);

    const {
        data,
        loading,
        error,
        refresh
    } = useLivreurResource(fetcher, 500, {

        staleTime: 30000,

        invalidationVersion: version

    });

    const orders = data || EMPTY_ORDERS;

    const totalPages = Math.max(
        1,
        Math.ceil(orders.length / ITEMS_PER_PAGE)
    );

    const currentPage = Math.min(page, totalPages);

    // Mémoriser les commandes de la page actuelle

    const visibleOrders = useMemo(() => {

        return orders.slice(
            (currentPage - 1) * ITEMS_PER_PAGE,
            currentPage * ITEMS_PER_PAGE
        );

    }, [orders, currentPage]);

    // Navigation vers les détails

    const handleDetails = useCallback(id => {

        navigation.navigate('DeliveryDetails', { id });

    }, [navigation]);

    // Navigation vers la mission

    const handleMission = useCallback(id => {

        navigation.navigate('Mission', { id });

    }, [navigation]);

    // Affichage d'une commande

    const renderOrder = useCallback(({ item }) => (

        <OrderCard
            order={item}
            onDetails={handleDetails}
            onMission={handleMission}
        />

    ), [handleDetails, handleMission]);

    // Changement de page

    const changePage = useCallback(next => {

        setPage(next);

        listRef.current?.scrollToOffset({
            offset: 0,
            animated: true
        });

    }, []);

    return (

        <SafeAreaView
            style={ui.screen}
            edges={['top', 'left', 'right']}
        >

            <Text style={ui.title}>
                Historique des commandes
            </Text>

            <SearchBar
                value={search}
                onChangeText={text => {
                    setPage(1);
                    setSearch(text);
                }}
            />

            <OrderFilters
                status={status}
                onStatusChange={value => {
                    setPage(1);
                    setStatus(value);
                }}
            />

            <ErrorMessage
                message={error}
                onRetry={refresh}
            />

            {loading && data === null ? (

                <LoadingIndicator />

            ) : (

                <FlatList

                    ref={listRef}

                    data={visibleOrders}

                    keyExtractor={keyExtractor}

                    renderItem={renderOrder}

                    contentContainerStyle={ui.list}

                    refreshing={loading}

                    onRefresh={() => {
                        setPage(1);
                        refresh();
                    }}

                    keyboardShouldPersistTaps="handled"

                    showsVerticalScrollIndicator={false}

                    ListEmptyComponent={
                        !error && !loading
                            ? <EmptyState message="Aucune commande trouvée" />
                            : null
                    }

                    ListFooterComponent={
                        <Pagination
                            currentPage={currentPage}
                            totalPages={totalPages}
                            onPageChange={changePage}
                        />
                    }

                />

            )}

        </SafeAreaView>

    );
}