import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Package, MapPin, Eye } from 'lucide-react-native';

import StatusBadge from './StatusBadge';
import { colors, ui } from './theme';
import { MissionEntryButton } from './MissionActions';

// Composant réutilisable pour les adresses

export function AddressRow({ label, name, address, pickup }) {

    return (

        <View style={{
            flexDirection: 'row',
            alignItems: 'flex-start',
            gap: 10,
            marginVertical: 6
        }}>

            <MapPin
                color={pickup ? colors.primary : colors.muted}
                size={21}
            />

            <View style={{ flex: 1, gap: 3 }}>

                <Text style={ui.muted}>
                    {label}
                </Text>

                <Text style={ui.value}>
                    {name || '—'}
                </Text>

                {!!address && (
                    <Text style={ui.muted}>
                        {address}
                    </Text>
                )}

            </View>

        </View>
    );
}

// Formatage du prix

export function formatPrice(price) {

    return price != null &&
        price !== '' &&
        Number.isFinite(Number(price))

        ? Number(price).toFixed(2) + ' DH'

        : '—';
}

// Composant principal

export default function OrderCard({ order, onDetails, onMission}) {
  console.log({
        id: order.id,
        statut: order.Statut,
        onMission: typeof onMission
    });
    return (

        <View style={ui.card}>

            {/* Informations générales */}

            <View style={ui.row}>

                <View style={ui.iconBox}>

                    <Package
                        size={26}
                        color={colors.primary}
                    />

                </View>

                <View style={{ flex: 1 }}>

                    <Text style={ui.heading}>
                        Commande #{order.id}
                    </Text>

                    <Text style={[
                        ui.muted,
                        { textTransform: 'capitalize' }
                    ]}>
                        {order.type_commande}
                    </Text>

                </View>

                <StatusBadge status={order.Statut} />

            </View>

            <View style={ui.divider} />

            {/* Point de retrait */}

            <AddressRow
                label="Point de retrait"
                name={order.nom_retrait}
                address={order.adresse_retrait}
                pickup
            />

            {/* Destinataire */}

            <AddressRow
                label="Destinataire"
                name={order.nom_livraison}
                address={order.adresse_livraison}
            />

            <View style={ui.divider} />

            {/* Prix */}

            <View style={ui.between}>

                <Text style={ui.muted}>
                    Prix de livraison
                </Text>

                <Text style={{
                    color: colors.primary,
                    fontSize: 20,
                    fontWeight: '700'
                }}>
                    {formatPrice(order.prixLivraison)}
                </Text>

            </View>

            {/* Bouton Voir les détails */}

            {onDetails && (

                <Pressable

                    onPress={() => onDetails(order.id)}

                    style={[
                        ui.button,
                        {
                            marginTop: 16,
                            backgroundColor: '#FFFFFF',
                            borderWidth: 1,
                            borderColor: colors.primary,
                            flexDirection: 'row',
                            gap: 8
                        }
                    ]}

                >

                    <Eye
                        size={20}
                        color={colors.primary}
                    />

                    <Text style={{
                        color: colors.primary,
                        fontWeight: '700'
                    }}>
                        Voir les détails
                    </Text>

                </Pressable>

            )}
          {onMission && (

      <MissionEntryButton

        status={order.Statut}

        onPress={() => onMission(order.id)}

      />

      )}

        </View>

    );
}