import React from 'react';

import {
    View,
    Text,
    TextInput,
    StyleSheet
} from 'react-native';

import { colors } from './theme';

export default function FormInput({
    label,
    value,
    onChangeText,
    password = false,
    keyboardType = 'default',
    editable = true
}) {

    return (

        <View style={styles.container}>

            <Text style={styles.label}>
                {label}
            </Text>

            <TextInput

                style={styles.input}

                value={value}

                onChangeText={onChangeText}

                secureTextEntry={password}

                keyboardType={keyboardType}

                autoCapitalize="none"

                autoCorrect={false}

                editable={editable}

                accessibilityLabel={label}

                placeholderTextColor="#9CA3AF"

            />

        </View>

    );
}

const styles = StyleSheet.create({

    container: {
        marginBottom: 14
    },

    label: {
        fontSize: 14,
        color: colors.text,
        marginBottom: 7,
        fontWeight: '500'
    },

    input: {
        backgroundColor: '#EDF0F5',
        borderWidth: 1,
        borderColor: '#D1D5DB',
        borderRadius: 9,
        paddingHorizontal: 12,
        paddingVertical: 11,
        fontSize: 15,
        color: colors.text
    }

});