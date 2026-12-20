import React from 'react';

import { View, Text } from 'react-native';

import { CircleUserRound } from 'lucide-react-native';

import { colors, ui } from './theme';

export default function ProfileCard({ user }) {

    return (

        <View style={[ui.card, ui.row]}>

            <View style={{
                alignItems: 'center',
                gap: 8
            }}>

                <CircleUserRound
                    size={66}
                    color="#1F2937"
                />

                <View style={{
                    backgroundColor: colors.primary,
                    borderRadius: 15,
                    paddingHorizontal: 12,
                    paddingVertical: 5
                }}>

                    <Text style={{
                        color: '#FFFFFF',
                        fontSize: 12
                    }}>
                        {user.role || 'livreur'}
                    </Text>

                </View>

            </View>

            <View style={{
                flex: 1,
                gap: 7
            }}>

                <Text style={{
                    fontSize: 19,
                    fontWeight: '700',
                    color: colors.text
                }}>
                    {user.nom} {user.prenom}
                </Text>

                <Text style={ui.muted}>
                    {user.email}
                </Text>

                <Text style={ui.muted}>
                    {user.telephone}
                </Text>

            </View>

        </View>

    );
}