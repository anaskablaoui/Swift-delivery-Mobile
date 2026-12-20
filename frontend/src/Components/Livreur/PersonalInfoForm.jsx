import React, {
    useState,
    useEffect,
    useRef
} from 'react';

import {
    View,
    Text,
    Pressable,
    Alert
} from 'react-native';

import { UserRound, Check } from 'lucide-react-native';

import FormInput from './FormInput';

import { colors, ui } from './theme';

import { errorMessage } from '../../hooks/useLivreurResource';

export default function PersonalInfoForm({
    user,
    onSubmit
}) {

    const [telephone, setTelephone] = useState('');

    const [email, setEmail] = useState('');

    const [busy, setBusy] = useState(false);

    const lock = useRef(false);

    // Initialiser le formulaire avec les données du backend

    useEffect(() => {

        setTelephone(user.telephone || '');

        setEmail(user.email || '');

    }, [user.telephone, user.email]);

    async function handleSubmit() {

        if (lock.current) return;

        const cleanEmail = email.trim();

        const cleanTelephone = telephone.trim();

        if (!cleanTelephone || !cleanEmail) {

            Alert.alert(
                'Erreur',
                'Tous les champs sont obligatoires.'
            );

            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {

            Alert.alert(
                'Erreur',
                'Adresse email invalide.'
            );

            return;
        }

        if (
            cleanTelephone === user.telephone &&
            cleanEmail === user.email
        ) {

            Alert.alert(
                'Information',
                'Aucune modification effectuée.'
            );

            return;
        }

        lock.current = true;

        setBusy(true);

        try {

            await onSubmit({
                telephone: cleanTelephone,
                email: cleanEmail,

                // Conserver la photo actuelle

                photo: user.photo
            });

            Alert.alert(
                'Succès',
                'Informations modifiées avec succès.'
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

                <UserRound
                    size={23}
                    color={colors.primary}
                />

                <Text style={ui.heading}>
                    Modifier les informations
                </Text>

            </View>

            <FormInput

                label="Téléphone"

                value={telephone}

                onChangeText={setTelephone}

                keyboardType="phone-pad"

                editable={!busy}

            />

            <FormInput

                label="Email"

                value={email}

                onChangeText={setEmail}

                keyboardType="email-address"

                editable={!busy}

            />

            <Pressable

                onPress={handleSubmit}

                disabled={busy}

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