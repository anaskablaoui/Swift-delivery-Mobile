import React from 'react';
import { View, Text } from 'react-native';

export const STATUSES = [
  { label: 'Toutes', value: '' }, { label: 'En attente', value: 'en_attente' },
  { label: 'Assignées', value: 'assignee' }, { label: 'En retrait', value: 'en_retrait' },
  { label: 'Récupérées', value: 'recuperee' }, { label: 'Livrées', value: 'livree' },
  { label: 'Annulées', value: 'annulee' }
];

const config = {
  en_attente: ['En attente', '#A16207', '#FEF3C7'],
  assignee: ['Assignée', '#2563EB', '#DBEAFE'],
  en_retrait: ['En retrait', '#C2410C', '#FFEDD5'],
  recuperee: ['Récupérée', '#7E22CE', '#F3E8FF'],
  livree: ['Livrée', '#167345', '#DCFCE7'],
  annulee: ['Annulée', '#DC2626', '#FEE2E2']
};

export default function StatusBadge({ status }) {
  const [label, color, backgroundColor] = config[status] || [status || 'Inconnu', '#6B7280', '#F3F4F6'];
  return <View style={{ backgroundColor, borderRadius: 8, paddingVertical: 6, paddingHorizontal: 9 }}>
    <Text style={{ color, fontSize: 11, fontWeight: '600' }}>{label}</Text>
  </View>;
}
