import { StyleSheet } from 'react-native';

export const colors = {
  primary: '#16793E',
  background: '#F5F7F8',
  white: '#FFFFFF',
  text: '#111827',
  secondary: '#6B7280',
  border: '#D1D5DB',
  input: '#EDF0F5',
  danger: '#DC2626',
  lightGreen: '#E8F5E9',
};

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  content: {
    padding: 16,
    paddingBottom: 30,
  },

  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 18,
  },

  card: {
    backgroundColor: colors.white,
    borderRadius: 14,
    padding: 16,
    marginBottom: 15,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 5,
  },

  cardTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 12,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  iconBox: {
    backgroundColor: colors.lightGreen,
    padding: 14,
    borderRadius: 12,
  },

  statLabel: {
    color: colors.secondary,
    fontSize: 14,
    marginBottom: 5,
  },

  statNumber: {
    fontSize: 26,
    fontWeight: 'bold',
    color: colors.text,
  },

  greenText: {
    color: colors.primary,
  },

  input: {
    backgroundColor: colors.input,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 9,
    padding: 12,
    marginBottom: 12,
    color: colors.text,
  },

  label: {
    fontSize: 14,
    color: colors.text,
    marginBottom: 6,
  },

  button: {
    backgroundColor: colors.primary,
    padding: 13,
    borderRadius: 9,
    alignItems: 'center',
  },

  buttonText: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '600',
  },

});

export default styles;