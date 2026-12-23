import React from 'react';

import {
    createBottomTabNavigator
} from '@react-navigation/bottom-tabs';

import {
    createNativeStackNavigator
} from '@react-navigation/native-stack';

import {
    Home,
    Bell,
    ClipboardList,
    UserRound
} from 'lucide-react-native';

import DashboardScreen from '../screen/Livreur/DashboardScreen';

import MissionOffersScreen from '../screen/Livreur/MissionOffersScreen';

import OrderHistoryScreen from '../screen/Livreur/OrderHistoryScreen';

import DeliveryDetailsScreen from '../screen/Livreur/DeliveryDetailsScreen';

import { colors } from '../Components/Livreur/theme';
import {
    LivreurDataProvider
} from '../Context/LivreurDataContext';

const Tab = createBottomTabNavigator();

const Stack = createNativeStackNavigator();

import MissionScreen from '../screen/Livreur/MissionScreen';

import ProfileScreen from '../screen/Livreur/ProfileScreen';

// Navigation interne des commandes

function OrderStack() {

    return (

        <Stack.Navigator

            screenOptions={{

                headerTintColor: colors.primary,

                headerTitleStyle: {
                    color: colors.text,
                    fontWeight: '700'
                },

                headerShadowVisible: false

            }}

        >

            <Stack.Screen

                name="OrderHistory"

                component={OrderHistoryScreen}

                options={{
                    headerShown: false
                }}

            />

            <Stack.Screen

                name="DeliveryDetails"

                component={DeliveryDetailsScreen}

                options={{
                    title: 'Détails de livraison'
                }}

            />
            <Stack.Screen

    name="Mission"

    component={MissionScreen}

    options={{
        title: 'Mission de livraison'
    }}

/>

        </Stack.Navigator>
    );
}

// Navigation principale du livreur

export default function LivreurNavigation() {

    return (
    <LivreurDataProvider>

        <Tab.Navigator

            screenOptions={{

                headerShown: false,

                tabBarActiveTintColor: colors.primary,

                tabBarInactiveTintColor: colors.muted,

                tabBarStyle: {
                    backgroundColor: '#FFFFFF',
                    borderTopColor: colors.border
                },

                tabBarLabelStyle: {
                    fontSize: 12,
                    fontWeight: '500'
                }

            }}

        >

            <Tab.Screen

                name="Accueil"

                component={DashboardScreen}

                options={{

                    tabBarIcon: ({ color, size }) => (

                        <Home
                            color={color}
                            size={size}
                        />

                    )

                }}

            />

            <Tab.Screen

                name="Offres"

                component={MissionOffersScreen}

                options={{

                    tabBarIcon: ({ color, size }) => (

                        <Bell
                            color={color}
                            size={size}
                        />

                    )

                }}

            />

            <Tab.Screen

                name="Commandes"

                component={OrderStack}

                options={{

                    tabBarIcon: ({ color, size }) => (

                        <ClipboardList
                            color={color}
                            size={size}
                        />

                    )

                }}

            />

            <Tab.Screen

                 name="Profil"

                component={ProfileScreen}

                options={{

                     tabBarIcon: ({ color, size }) => (

                          <UserRound
                              color={color}
                              size={size}
                          />

                    )

                }}

            />

        </Tab.Navigator>
     </LivreurDataProvider>
    );
}