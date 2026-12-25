import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import {
  House,
  Package,
  Users,
  Truck,
  User,
} from 'lucide-react-native';

const menuItems = [
  {
    name: 'Orders',
    label: 'Commandes',
    icon: Package,
  },
  {
    name: 'Clients',
    label: 'Clients',
    icon: Users,
  },
  {
    name: 'Dashboard',
    label: 'Accueil',
    icon: House,
  },
  {
    name: 'Livreurs',
    label: 'Livreurs',
    icon: Truck,
  },
  {
    name: 'AProfile',
    label: 'Profil',
    icon: User,
  },
];

export default function AdminMenu({
  navigation,
  activeScreen = 'Dashboard',
}) {
  return (
    <View style={styles.container}>

      {menuItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeScreen === item.name;

        return (
          <TouchableOpacity
            key={item.name}
            style={styles.menuItem}
            activeOpacity={0.7}
            onPress={() => navigation.navigate(item.name)}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
          >

            <Icon
              size={25}
              color={isActive ? '#198754' : '#6B7280'}
            />

            <Text
              style={[
                styles.label,
                isActive && styles.activeLabel,
              ]}
            >
              {item.label}
            </Text>

          </TouchableOpacity>
        );
      })}

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 5,
    shadowOffset: {
      width: 0,
      height: -2,
    },
  },

  menuItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  label: {
    fontSize: 10,
    color: '#6B7280',
    marginTop: 5,
  },

  activeLabel: {
    color: '#198754',
    fontWeight: '600',
  },

});