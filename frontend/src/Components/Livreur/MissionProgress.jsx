import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Check } from 'lucide-react-native';

import { colors, ui } from './theme';

const STEPS = [
    {
        status: 'assignee',
        label: 'Mission assignée'
    },
    {
        status: 'en_retrait',
        label: 'En route vers le retrait'
    },
    {
        status: 'recuperee',
        label: 'Commande récupérée'
    },
    {
        status: 'livree',
        label: 'Commande livrée'
    }
];

export default function MissionProgress({ status }) {

    const currentStep = STEPS.findIndex(
        step => step.status === status
    );

    return (

        <View style={ui.card}>

            <Text style={ui.heading}>
                Progression de la mission
            </Text>

            <View style={ui.divider} />

            {status === 'annulee' ? (

                <Text style={{ color: colors.danger }}>
                    Cette mission a été annulée.
                </Text>

            ) : (

                STEPS.map((step, index) => {

                    const completed = index <= currentStep;

                    return (

                        <View
                            key={step.status}
                            style={styles.step}
                        >

                            <View style={[
                                styles.circle,
                                completed && styles.completed
                            ]}>

                                {completed ? (

                                    <Check
                                        color="#FFFFFF"
                                        size={20}
                                    />

                                ) : (

                                    <Text style={ui.muted}>
                                        {index + 1}
                                    </Text>

                                )}

                            </View>

                            <Text style={[
                                styles.label,
                                completed && styles.activeLabel
                            ]}>
                                {step.label}
                            </Text>

                        </View>
                    );
                })
            )}

        </View>
    );
}

const styles = StyleSheet.create({

    step: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        marginVertical: 10
    },

    circle: {
        width: 34,
        height: 34,
        borderRadius: 17,
        backgroundColor: '#E5E7EB',
        alignItems: 'center',
        justifyContent: 'center'
    },

    completed: {
        backgroundColor: colors.primary
    },

    label: {
        flex: 1,
        fontSize: 15,
        color: colors.muted
    },

    activeLabel: {
        color: colors.primary,
        fontWeight: '600'
    }

});