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
    console.log("authData is null");
    return <AuthNavigation />;
  }
  else {
    switch (authData.user.role) {

      case 'admin':
        console.log("authData is admin"+ authData.user.id);
        return <AdminNavigation />;
      case 'client':
        console.log("authData is client"+ authData.accessToken);
        return <ClientNavigation />;
      case 'livreur':
        console.log("authData is livreur"+ authData.user.accessToken);
        return <LivreurNavigation />;
      default:
        return <AuthNavigation />;
    }
  }
}