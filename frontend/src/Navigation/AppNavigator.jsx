import React from 'react';
import { useAuth } from '../Context/authContext.jsx';

import AuthNavigation from './AuthNavigation';
import AdminNavigation from './AdminNavigation';
import ClientNavigation from './ClientNavigation';
import LivreurNavigation from './LivreurNavigation.jsx';


export default function AppNavigator() {

  const { authData, loading } = useAuth();

  // Attendre le chargement des données
  if (loading) {
    return null;
  }

  // Utilisateur non connecté
  if (!authData) {
    return <AuthNavigation />;
  }

  // Navigation selon le rôle
  switch (authData.user?.role) {

    case 'admin':
      return <AdminNavigation />;

    case 'client':
      return <ClientNavigation />;

    case 'livreur':
      return <LivreurNavigation />;

    default:
      return <AuthNavigation />;

  }
}