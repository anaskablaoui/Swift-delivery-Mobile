import React from 'react';
import { View, ScrollView, Pressable, Text } from 'react-native';
import { STATUSES } from './StatusBadge';
import { colors } from './theme';

export default function OrderFilters({ status, onStatusChange }) {
  return <View style={{ marginBottom: 16 }}>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled">
      {STATUSES.map(option => {
        const active = status === option.value;
        return <Pressable key={option.value} onPress={() => onStatusChange(option.value)}
          accessibilityRole="button" accessibilityState={{ selected: active }}
          style={{ backgroundColor: active ? colors.primary : '#FFF', borderRadius: 10, paddingVertical: 10, paddingHorizontal: 15, marginRight: 8 }}>
          <Text style={{ color: active ? '#FFF' : colors.muted, fontWeight: '600' }}>{option.label}</Text>
        </Pressable>;
      })}
    </ScrollView>
  </View>;
}
