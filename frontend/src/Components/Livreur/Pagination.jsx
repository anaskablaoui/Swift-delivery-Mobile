import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { colors } from './theme';

export default function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;
  const button = { backgroundColor: '#FFF', padding: 10, borderRadius: 10 };
  return <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 18, marginVertical: 12 }}>
    <Pressable accessibilityLabel="Page précédente" disabled={currentPage <= 1} onPress={() => onPageChange(currentPage - 1)}
      style={[button, { opacity: currentPage <= 1 ? .3 : 1 }]}><ChevronLeft color={colors.primary} /></Pressable>
    <Text style={{ color: colors.text, fontWeight: '700' }}>{currentPage} / {totalPages}</Text>
    <Pressable accessibilityLabel="Page suivante" disabled={currentPage >= totalPages} onPress={() => onPageChange(currentPage + 1)}
      style={[button, { opacity: currentPage >= totalPages ? .3 : 1 }]}><ChevronRight color={colors.primary} /></Pressable>
  </View>;
}
