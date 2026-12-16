import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import CustomTabBar from  '../Components/CustomTabBar';

import CreateOrderScreen from '../screen/Client/CreateOrderScreen';
import DeliveryInformationScreen from '../screen/Client/DeliveryInformationScreen';
import DeliveryTrackingScreen from '../screen/Client/DeliveryTrackingScreen';

const stack = createNativeStackNavigator();

export default function ClientNavigation(){
    return (
        <stack.Navigator 
        screenOptions={{
        headerShown: false,
        initialRouteName: 'CustomTabBar'
      }}>
            <stack.Screen name='CustomTabBar' component={CustomTabBar}/>
            <stack.Screen name='CreateOrderScreen' component={CreateOrderScreen}/>
            <stack.Screen name='DeliveryInformationScreen' component={DeliveryInformationScreen}/>
            <stack.Screen name='DeliveryTrackingScreen' component={DeliveryTrackingScreen}/>
        </stack.Navigator>
    )
}