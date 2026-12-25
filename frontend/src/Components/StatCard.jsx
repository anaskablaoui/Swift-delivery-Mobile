import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function StatCard({
  title,
  value,
  color = '#1F2937',
  icon: Icon,
}) {
  return (
    <View style={styles.card}>

      {Icon && (
        <View style={styles.iconContainer}>
          <Icon size={26} color="#198754" />
        </View>
      )}

      <View style={styles.content}>
        <Text style={styles.title}>{title}</Text>

        <Text style={[styles.value, { color }]}>
          {value}
        </Text>
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 18,
    marginBottom: 15,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 5,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },

  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: '#E7F3EB',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },

  content: {
    flex: 1,
  },

  title: {
    fontSize: 15,
    color: '#6B7280',
    marginBottom: 6,
  },

  value: {
    fontSize: 26,
    fontWeight: 'bold',
  },
});