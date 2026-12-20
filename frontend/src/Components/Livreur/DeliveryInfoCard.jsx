import React from 'react';

import { View, Text } from 'react-native';

import { Package } from 'lucide-react-native';

import StatusBadge from './StatusBadge';

import { formatPrice } from './OrderCard';

import { colors, ui } from './theme';

export default function DeliveryInfoCard({ order }) {

    return (

        <View style={ui.card}>

            <View style={ui.row}>

                <View style={ui.iconBox}>

                    <Package
                        size={27}
                        color={colors.primary}
                    />

                </View>

                <View style={{ flex: 1 }}>

                    <Text style={ui.heading}>
                        Commande #{order.id}
                    </Text>

                    <Text
                        style={[
                            ui.muted,
                            { textTransform: 'capitalize' }
                        ]}
                    >
                        {order.type_commande}
                    </Text>

                </View>

                <StatusBadge status={order.Statut} />

            </View>

            <View style={ui.divider} />

            <View style={ui.between}>

                <View>

                    <Text style={ui.muted}>
                        Distance
                    </Text>

                    <Text style={ui.heading}>
                        {order.distanceKM != null
                            ? `${order.distanceKM} km`
                            : '—'}
                    </Text>

                </View>

                <View>

                    <Text style={ui.muted}>
                        Prix de livraison
                    </Text>

                    <Text style={{
                        fontSize: 21,
                        fontWeight: '700',
                        color: colors.primary
                    }}>

                        {formatPrice(order.prixLivraison)}

                    </Text>

                </View>

            </View>

        </View>
    );
}