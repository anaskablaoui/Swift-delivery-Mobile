import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { useAuth } from './src/Context/authContext.jsx';
import AppNavigator from './src/Navigation/AppNavigator.jsx'; 
import {AuthProvider} from './src/Context/authContext.jsx'

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <AppNavigator />
      </NavigationContainer>
    </AuthProvider>
  );
}