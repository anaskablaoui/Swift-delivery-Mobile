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

  // Styles existants : conservés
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
    shadowOffset: { width: 0, height: 2 },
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

  // Styles complémentaires communs aux écrans livreur
  screenPadding: {
    paddingHorizontal: 16,
  },
  screenTitle: {
    marginTop: 16,
  },
  list: {
    paddingBottom: 24,
    gap: 14,
  },
  detailList: {
    paddingTop: 16,
  },
  heading: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 12,
  },
  value: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '600',
  },
  flex: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
    gap: 12,
  },
  loadingText: {
    color: colors.secondary,
    fontSize: 14,
  },
  errorText: {
    color: colors.danger,
    fontSize: 14,
  },
  disabledButton: {
    opacity: 0.6,
  },

  // Styles propres au profil, dans le fichier partagé
  profileHeader: {
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  profileHeaderTitle: {
    marginBottom: 0,
  },
  profileLogout: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 10,
    borderRadius: 9,
    backgroundColor: '#FEE2E2',
  },
  profileLogoutText: {
    color: colors.danger,
    fontSize: 13,
    fontWeight: '600',
  },
  profileAvatarColumn: {
    alignItems: 'center',
    gap: 8,
  },
  profileAvatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileRole: {
    backgroundColor: colors.lightGreen,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  profileRoleText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '600',
  },
  profileInfo: {
    flex: 1,
    gap: 8,
  },
  profileName: {
    color: colors.text,
    fontSize: 19,
    fontWeight: '700',
  },
  profileMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  profileMetaText: {
    flex: 1,
    color: colors.secondary,
    fontSize: 13,
  },
  profileFormHeader: {
    marginBottom: 18,
  },
  profileFormTitle: {
    marginBottom: 0,
    flex: 1,
  },
  profileAction: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
  },
  profileImport: {
    justifyContent: 'center',
    padding: 14,
    marginBottom: 12,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    borderRadius: 9,
  },
  profileImportText: {
    color: colors.secondary,
    fontSize: 14,
    fontWeight: '500',
  },
  profileError: {
    backgroundColor: '#FEE2E2',
    padding: 14,
    borderRadius: 9,
    marginBottom: 16,
  },
  segmentContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 4,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentBtnActive: {
    backgroundColor: '#16793E',
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
  },
  segmentTextActive: {
    color: '#FFFFFF',
  },
});

export default styles;
