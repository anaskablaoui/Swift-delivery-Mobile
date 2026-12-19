import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import AdminTabBar from '../Components/AdminTabBar';

import NewOrder from '../screen/Admin/NewOrder';
import OrderDetails from '../screen/Admin/OrderDetails';
import ClientDetails from '../screen/Admin/clientDetails';
import LivreurDetails from '../screen/Admin/livreurDetails';
import NewLivreur from '../screen/Admin/newLivreur';
import Settings from '../screen/Admin/Settings';

const stack = createNativeStackNavigator();

export default function AdminNavigation() {
    return (
        <stack.Navigator
            initialRouteName="AdminTabBar"
            screenOptions={{
                headerShown: false
            }}
        >
            <stack.Screen
                name="AdminTabBar"
                component={AdminTabBar}
            />

            <stack.Screen
                name="NewOrder"
                component={NewOrder}
            />

            <stack.Screen
                name="OrderDetails"
                component={OrderDetails}
            />

            <stack.Screen
                name="ClientDetails"
                component={ClientDetails}
            />

            <stack.Screen
                name="LivreurDetails"
                component={LivreurDetails}
            />

            <stack.Screen
                name="NewLivreur"
                component={NewLivreur}
            />

            <stack.Screen
                name="Settings"
                component={Settings}
            />

        </stack.Navigator>
    );
}