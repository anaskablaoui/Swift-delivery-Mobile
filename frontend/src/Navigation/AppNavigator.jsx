import React from 'react';
import { useAuth } from '../Context/authContext.jsx';


import AuthNavigation from './AuthNavigation';
import AdminNavigation from './AdminNavigation';
import ClientNavition from './ClientNavigation';
import livreurNavigation from './LivreurNavigation.jsx'

export default function App() {

  const { authData, loading } = useAuth();

  //on attends le  chargemetn de donnes
  if (loading){
    return null;
  }
  
  if(!authData){
    return <AuthNavigation />;
  }
  else {
    switch (authData.user.role) {
      case 'admin':
        return <AdminNavigation />;
      case 'client':
        return <ClientNavition />;
      case 'livreur':
        return <livreurNavigation />;
      default:
        return <AuthNavigation />;
    }
  }
}