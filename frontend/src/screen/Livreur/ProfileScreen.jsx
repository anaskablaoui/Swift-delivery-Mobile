import React, { useCallback } from 'react';

import {
    View,
    Text,
    ScrollView,
    Pressable,
    Alert,
    RefreshControl
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { LogOut } from 'lucide-react-native';

import ProfileCard from '../../Components/Livreur/ProfileCard';

import PasswordForm from '../../Components/Livreur/PasswordForm';

import PersonalInfoForm from '../../Components/Livreur/PersonalInfoForm';

import LoadingIndicator, {
    ErrorMessage
} from '../../Components/Livreur/LoadingIndicator';

import { colors, ui } from '../../Components/Livreur/theme';

import useLivreurResource from '../../hooks/useLivreurResource';

import { useAuth } from '../../Context/authContext';
import { useLivreurData } from '../../Context/LivreurDataContext';

export default function ProfileScreen() {

    const { logout } = useAuth();

    const { livreurApi } = useLivreurData();
    // Récupérer les informations du livreur

    const fetcher = useCallback(async signal => {
        console.log('TEST : Appel API GET /auth/me');

        const response = await livreurApi.get(
            '/auth/me',
            { signal }
        );

        const user = response.data;

        if (!user) {

            throw new Error('Utilisateur introuvable');

        }

        // Conserver uniquement les informations utiles

        return {
            id: user.id,
            nom: user.nom,
            prenom: user.prenom,
            telephone: user.telephone,
            email: user.email,
            role: user.role,
            photo: user.photo
        };

    }, [livreurApi]);

    const {
    data: user,
    loading,
    error,
    refresh
} = useLivreurResource(fetcher, 0, {
    refreshOnFocus: false
});
    // Modifier les informations personnelles

    async function updateInfo(data) {

        await livreurApi.put('/auth/me', data);

        refresh();
    }

    // Modifier le mot de passe

    async function updatePassword(data) {

        await livreurApi.put('/auth/password', data);

    }

    // Déconnexion

    function confirmLogout() {

        Alert.alert(

            'Déconnexion',

            'Souhaites-tu vraiment te déconnecter ?',

            [
                {
                    text: 'Annuler',
                    style: 'cancel'
                },

                {
                    text: 'Déconnexion',
                    style: 'destructive',

                    onPress: async () => {
                        try {
                            await logout();
                        } catch {
                            Alert.alert(
                                'Erreur',
                                'La déconnexion a échoué.'
                            );
                        }
                    }
                }
            ]

        );
    }

    return (

        <SafeAreaView

            style={ui.screen}

            edges={['top', 'left', 'right']}

        >

            <ScrollView

                contentContainerStyle={ui.list}

                keyboardShouldPersistTaps="handled"

                showsVerticalScrollIndicator={false}

                refreshControl={

                    <RefreshControl

                        refreshing={loading && !!user}

                        onRefresh={refresh}

                        colors={[colors.primary]}

                    />

                }

            >

                {/* En-tête */}

                <View style={ui.between}>

                    <Text style={ui.title}>
                        Profil
                    </Text>

                    <Pressable

                        onPress={confirmLogout}

                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: 6,
                            backgroundColor: '#FFFFFF',
                            borderWidth: 1,
                            borderColor: '#E5E7EB',
                            padding: 10,
                            borderRadius: 8
                        }}

                    >

                        <LogOut
                            size={18}
                            color="#B91C1C"
                        />

                        <Text style={{
                            color: '#B91C1C'
                        }}>
                            Déconnexion
                        </Text>

                    </Pressable>

                </View>

                <ErrorMessage

                    message={error}

                    onRetry={refresh}

                />

                {loading && !user ? (

                    <LoadingIndicator />

                ) : user ? (

                    <>

                        <ProfileCard user={user} />

                        <PasswordForm
                            onSubmit={updatePassword}
                        />

                        <PersonalInfoForm
                            user={user}
                            onSubmit={updateInfo}
                        />

                    </>

                ) : null}

            </ScrollView>

        </SafeAreaView>

    );
}