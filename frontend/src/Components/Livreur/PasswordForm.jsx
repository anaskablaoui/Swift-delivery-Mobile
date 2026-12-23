import React, { useState, useRef } from 'react';

import {
    View,
    Text,
    Pressable,
    Alert
} from 'react-native';

import { Lock, Check } from 'lucide-react-native';

import FormInput from './FormInput';

import { colors, ui } from './theme';

import { errorMessage } from '../../hooks/useLivreurResource';

export default function PasswordForm({ onSubmit }) {

    const [oldPassword, setOldPassword] = useState('');

    const [newPassword, setNewPassword] = useState('');

    const [confirmPassword, setConfirmPassword] = useState('');

    const [busy, setBusy] = useState(false);

    const lock = useRef(false);

    async function handleSubmit() {

        if (lock.current) return;

        if (!oldPassword || !newPassword || !confirmPassword) {

            Alert.alert(
                'Erreur',
                'Tous les champs sont obligatoires.'
            );

            return;
        }

        if (newPassword.length < 8) {

            Alert.alert(
                'Erreur',
                'Le nouveau mot de passe doit contenir au moins 8 caractères.'
            );

            return;
        }

        if (newPassword !== confirmPassword) {

            Alert.alert(
                'Erreur',
                'Les mots de passe ne correspondent pas.'
            );

            return;
        }

        lock.current = true;

        setBusy(true);

        try {

            await onSubmit({
                oldPassword,
                newPassword,
                confirmPassword
            });

            setOldPassword('');

            setNewPassword('');

            setConfirmPassword('');

            Alert.alert(
                'Succès',
                'Mot de passe modifié avec succès.'
            );

        } catch (err) {

            Alert.alert(
                'Erreur',
                errorMessage(err)
            );

        } finally {

            lock.current = false;

            setBusy(false);
        }
    }

    return (

        <View style={ui.card}>

            <View style={[
                ui.row,
                { marginBottom: 18 }
            ]}>

                <Lock
                    size={23}
                    color={colors.primary}
                />

                <Text style={ui.heading}>
                    Changer le mot de passe
                </Text>

            </View>

            <FormInput

                label="Ancien mot de passe"

                value={oldPassword}

                onChangeText={setOldPassword}

                editable={!busy}

                password

            />

            <FormInput

                label="Nouveau mot de passe"

                value={newPassword}

                onChangeText={setNewPassword}

                editable={!busy}

                password

            />

            <FormInput

                label="Confirmer le mot de passe"

                value={confirmPassword}

                onChangeText={setConfirmPassword}

                editable={!busy}

                password

            />

            <Pressable

                disabled={busy}

                onPress={handleSubmit}

                style={[
                    ui.button,
                    {
                        alignSelf: 'flex-end',
                        flexDirection: 'row',
                        gap: 8,
                        opacity: busy ? 0.6 : 1
                    }
                ]}

            >

                <Check
                    size={19}
                    color="#FFFFFF"
                />

                <Text style={ui.buttonText}>
                    {busy ? 'Traitement...' : 'Valider'}
                </Text>

            </Pressable>

        </View>

    );
}