import React from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

export default function Loading({
  message = 'Chargement...',
}) {
  return (
    <View style={styles.container}>

      <ActivityIndicator
        size="large"
        color="#198754"
      />

      <Text style={styles.message}>
        {message}
      </Text>

    </View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    padding: 20,
  },

  message: {
    fontSize: 15,
    color: '#6B7280',
    marginTop: 15,
    textAlign: 'center',
  },

});