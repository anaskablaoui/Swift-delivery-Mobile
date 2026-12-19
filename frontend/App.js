import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { AuthProvider } from './src/Context/authContext.jsx';
import AppNavigator from './src/Navigation/AppNavigator.jsx';

import TestAdmin from './src/screen/Admin/testAdmin.jsx';


export default function App() {

 
  return (
    <AuthProvider>
      <NavigationContainer>
        <AppNavigator />
      </NavigationContainer>
    </AuthProvider>
  );
}