import React from 'react';
import { ActivityIndicator, View, Text, Pressable } from 'react-native';
import { Package } from 'lucide-react-native';
import { colors, ui } from './theme';

export default function LoadingIndicator() {
  return <View style={{ padding: 28 }}><ActivityIndicator color={colors.primary} size="large" /></View>;
}

export function ErrorMessage({ message, onRetry }) {
  if (!message) return null;
  return <View style={[ui.card, { backgroundColor: '#FEF2F2', gap: 8 }]}>
    <Text style={{ color: colors.danger }}>{message}</Text>
    <Pressable onPress={onRetry}><Text style={{ color: colors.primary, fontWeight: '700' }}>Réessayer</Text></Pressable>
  </View>;
}

export function EmptyState({ message }) {
  return <View style={{ alignItems: 'center', padding: 36, gap: 12 }}>
    <Package size={42} color="#9CA3AF" /><Text style={ui.muted}>{message}</Text>
  </View>;
}
