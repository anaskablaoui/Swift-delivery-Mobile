import React from 'react';
import { View, Text } from 'react-native';
import { colors, ui } from './theme';

export default function StatCard({ title, value, icon: Icon, accent = false }) {
  return (
    <View style={[ui.card, ui.row, { paddingVertical: 20 }]}>
      <View style={[ui.iconBox, { width: 58, height: 58 }]}>
        <Icon size={28} color={colors.primary} />
      </View>
      <View style={{ flex: 1, gap: 8 }}>
        <Text style={ui.muted}>{title}</Text>
        <Text style={{ fontSize: 27, fontWeight: '700', color: accent ? colors.primary : colors.text }}>{value}</Text>
      </View>
    </View>
  );
}
