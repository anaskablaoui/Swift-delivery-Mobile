import React from 'react';

import { View, Text } from 'react-native';

import { MapPin, User, Phone } from 'lucide-react-native';

import { colors, ui } from './theme';

export default function ContactCard({
    title,
    name,
    address,
    phone
}) {

    return (

        <View style={ui.card}>

            <View style={ui.row}>

                <MapPin
                    size={23}
                    color={colors.primary}
                />

                <Text style={ui.heading}>
                    {title}
                </Text>

            </View>

            <View style={ui.divider} />

            {/* Nom du contact */}

            <View style={ui.row}>

                <User size={20} color={colors.muted} />

                <View style={{ flex: 1 }}>

                    <Text style={ui.muted}>
                        Nom du contact
                    </Text>

                    <Text style={ui.value}>
                        {name || 'Non renseigné'}
                    </Text>

                </View>

            </View>

            <View style={ui.divider} />

            {/* Adresse */}

            <View style={ui.row}>

                <MapPin size={20} color={colors.muted} />

                <View style={{ flex: 1 }}>

                    <Text style={ui.muted}>
                        Adresse
                    </Text>

                    <Text style={ui.value}>
                        {address || 'Non renseignée'}
                    </Text>

                </View>

            </View>

            <View style={ui.divider} />

            {/* Téléphone */}

            <View style={ui.row}>

                <Phone size={20} color={colors.muted} />

                <View style={{ flex: 1 }}>

                    <Text style={ui.muted}>
                        Téléphone
                    </Text>

                    <Text style={ui.value}>
                        {phone || 'Non renseigné'}
                    </Text>

                </View>

            </View>

        </View>
    );
}