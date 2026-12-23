import React from 'react';
import { View, TextInput } from 'react-native';
import { Search } from 'lucide-react-native';
import { colors } from './theme';

export default function SearchBar({ value, onChangeText }) {
  return (
    <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: '#FFF',
      borderRadius: 12, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 14, marginBottom: 14 }}>
      <Search size={21} color={colors.muted} />
      <TextInput value={value} onChangeText={onChangeText} placeholder="Rechercher un nom de retrait..."
        accessibilityLabel="Rechercher un nom de retrait" placeholderTextColor="#9CA3AF"
        style={{ flex: 1, paddingVertical: 13, color: colors.text }} />
    </View>
  );
}
