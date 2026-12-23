import { StyleSheet } from 'react-native';

export const colors = {
  primary: '#167345', light: '#E6F4EA', background: '#F4F5F7',
  white: '#FFFFFF', text: '#111827', muted: '#6B7280', border: '#E5E7EB',
  danger: '#B91C1C'
};

export const ui = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, paddingHorizontal: 16 },
  title: { fontSize: 24, fontWeight: '700', color: colors.text, marginTop: 16, marginBottom: 18 },
  list: { paddingBottom: 24, gap: 14 },
  card: { backgroundColor: colors.white, borderRadius: 16, padding: 16,
    borderWidth: 1, borderColor: colors.border, elevation: 3,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: .08, shadowRadius: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  iconBox: { width: 52, height: 52, borderRadius: 14, backgroundColor: colors.light, alignItems: 'center', justifyContent: 'center' },
  heading: { fontSize: 17, fontWeight: '700', color: colors.text },
  muted: { color: colors.muted, fontSize: 14 },
  value: { color: colors.text, fontSize: 15, fontWeight: '600' },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 12 },
  button: { backgroundColor: colors.primary, borderRadius: 9, padding: 12, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: '#FFF', fontWeight: '700', fontSize: 14 }
});
