import React from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';

import { LogOut } from 'lucide-react-native';

import { useAuth } from '../../Context/authContext.jsx';

export default function AdminHeader({
  title = 'Dashboard',
}) {

  const { logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      Alert.alert(
        'Erreur',
        'Impossible de se déconnecter.'
      );
    }
  };

  return (
    <View style={styles.header}>

      <Text style={styles.title}>
        {title}
      </Text>

      <TouchableOpacity
        style={styles.logoutButton}
        onPress={handleLogout}
        activeOpacity={0.7}
      >

        <LogOut size={17} color="#B94A48" />

        <Text style={styles.logoutText}>
          Déconnexion
        </Text>

      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    paddingHorizontal: 16,
    paddingVertical: 18,
  },

  title: {
    flex: 1,
    fontSize: 25,
    fontWeight: 'bold',
    color: '#111827',
    marginRight: 10,
  },

  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 9,
    elevation: 1,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 3,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },

  logoutText: {
    color: '#B94A48',
    fontSize: 13,
    fontWeight: '500',
    marginLeft: 6,
  },

});