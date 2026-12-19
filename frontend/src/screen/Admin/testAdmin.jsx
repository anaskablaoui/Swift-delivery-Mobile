import React, { useState } from 'react';

import {
  View,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';

import {
  SafeAreaView,
  SafeAreaProvider,
} from 'react-native-safe-area-context';

import {
  Users,
  Truck,
  Wallet,
} from 'lucide-react-native';

import AdminHeader from '../Components/AdminHeader';
import AdminMenu from '../Components/AdminMenu';
import StatCard from '../Components/StatCard';

export default function TestAdmin() {

  const [activeScreen, setActiveScreen] =
    useState('Dashboard');

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>

        <AdminHeader
          title="Dashboard"
          onLogout={() =>
            Alert.alert('Test', 'Bouton Déconnexion')
          }
        />

        <ScrollView style={styles.content}>

          <StatCard
            title="Total clients"
            value={150}
            icon={Users}
          />

          <StatCard
            title="Total livreurs"
            value={25}
            icon={Truck}
          />

          <StatCard
            title="Total gains"
            value="12 500 DHS"
            color="#198754"
            icon={Wallet}
          />

        </ScrollView>

        <AdminMenu
          activeScreen={activeScreen}
          navigation={{
            navigate: (screen) =>
              setActiveScreen(screen),
          }}
        />

      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },

  content: {
    flex: 1,
    padding: 16,
  },
});