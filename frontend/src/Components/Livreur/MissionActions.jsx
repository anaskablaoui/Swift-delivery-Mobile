import React from 'react';

import {
    View,
    Text,
    Pressable,
    ActivityIndicator
} from 'react-native';

import {
    Play,
    PackageCheck,
    CheckCircle
} from 'lucide-react-native';

import { colors, ui } from './theme';

export const MISSION_ACTIONS = {

    assignee: {
        label: 'Démarrer la mission',
        confirmation: 'Confirmer le démarrage de la mission ?',
        icon: Play
    },

    en_retrait: {
        label: 'Confirmer la récupération',
        confirmation: 'As-tu récupéré la commande ?',
        icon: PackageCheck
    },

    recuperee: {
        label: 'Confirmer la livraison',
        confirmation: 'La commande a-t-elle été remise au destinataire ?',
        icon: CheckCircle
    }

};

export function canManageMission(status) {
    return Boolean(MISSION_ACTIONS[status]);
}

export function MissionEntryButton({ status, onPress }) {

    if (!canManageMission(status)) return null;

    return (
        <Pressable
            style={[
                ui.button,
                {
                    flexDirection: 'row',
                    gap: 8,
                    marginTop: 12
                }
            ]}
            onPress={onPress}
        >

            <Play color="#FFFFFF" size={20} />

            <Text style={ui.buttonText}>
                {status === 'assignee'
                    ? 'Ouvrir la mission'
                    : 'Continuer la mission'}
            </Text>

        </Pressable>
    );
}

export default function MissionActions({
    status,
    busy,
    onAction
}) {

    const action = MISSION_ACTIONS[status];

    if (status === 'livree') {

        return (

            <View style={[
                ui.card,
                {
                    alignItems: 'center',
                    gap: 10
                }
            ]}>

                <CheckCircle
                    size={42}
                    color={colors.primary}
                />

                <Text style={{
                    color: colors.primary,
                    fontSize: 18,
                    fontWeight: '700'
                }}>
                    Mission terminée
                </Text>

                <Text style={ui.muted}>
                    La commande a été livrée.
                </Text>

            </View>
        );
    }

    if (!action) return null;

    const Icon = action.icon;

    return (

        <Pressable

            disabled={busy}

            onPress={onAction}

            style={[
                ui.button,
                {
                    flexDirection: 'row',
                    gap: 10,
                    opacity: busy ? 0.6 : 1
                }
            ]}

        >

            {busy ? (

                <ActivityIndicator color="#FFFFFF" />

            ) : (

                <Icon size={21} color="#FFFFFF" />

            )}

            <Text style={ui.buttonText}>

                {busy
                    ? 'Traitement...'
                    : action.label}

            </Text>

        </Pressable>

    );
}