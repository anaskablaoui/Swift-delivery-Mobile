import React, { useState,useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Truck,
  Check,
  PackageCheck,
  MapPin,
} from 'lucide-react-native';

import axios from 'axios';
import MapView , {UrlTile, Marker, Polyline} from 'react-native-maps'
import Svg, {Path, Circle} from 'react-native-svg';
import { useAuth } from '../../Context/authContext';
import { retryRequest } from '../../services/retryRequest';
import DeliveryTruckIcon from '../../Components/DeliveryTruckIcon';
import DepotPointIcon from '../../Components/DepoPointIcon';
import PickupPointIcon from '../../Components/PickupPointIcon';
import { coords } from '../../services/LocationService';
import { haversineFormula } from '../../services/haversineService';
import socket from '../../services/socketService';
import API_URL from '../../services/apiConfig';
import { errorMessage as getErrorMessage } from '../../utils/errorMessage';
import { useLivreurData } from '../../Context/LivreurDataContext';
import StatusBadge from '../../Components/Livreur/StatusBadge';
import MissionActions, { MISSION_ACTIONS, canManageMission } from '../../Components/Livreur/MissionActions';

// Même enchaînement que PUT /commandes/mission/:id côté backend
const NEXT_STATUT = {
  assignee: 'en_retrait',
  en_retrait: 'recuperee',
  recuperee: 'livree',
};

// Optional: if you have `react-native-maps` installed, uncomment below
// import MapView, { Marker, Polyline } from 'react-native-maps';



export default function MissionScreen({ navigation, route }) {
  const id = route?.params?.id;
  const deliveryTitle = route?.params?.title || 'Livraison A';
  const statusLabel = route?.params?.status || 'En cours';
  const [mission, setMission] = useState(null)
  const {authData, logout} = useAuth();
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [routeMission , setRouteMission] =useState([]);
  const [statut, setStatut] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const { invalidateData } = useLivreurData();
  const [myLocation, setMyLocation] = useState(null);
  const [isLocationReady, setIsLocationReady] = useState(false);

  // Nouvelle commande : on oublie le statut de la précédente
  useEffect(() => {
    setStatut(null);
  }, [id]);

  useEffect(() => {

    socket.on("connect", () => {
        console.log("Mission connected to socket");
    });

    socket.on("disconnect", () => {
        console.log("Mission disconnected");
    });

    // une seule connexion pour toute la durée de l'écran
    socket.connect();

    return () => {
        socket.off("connect");
        socket.off("disconnect");
        socket.close();
    };

}, []);
useEffect(() => {
  let subscription;

  const startTracking = async () => {
    subscription = await coords((location) => {
      const position = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };

      setMyLocation(position);
      
      setIsLocationReady(true);
    });
  };

  startTracking();

  return () => {
    subscription?.remove();
  };
}, []);
    
   useEffect(()=>{
     if (!authData?.accessToken || !isLocationReady || !myLocation || !id) {
      setErrorMessage('Votre session est expirée. Veuillez vous reconnecter. ou bien manque dinformation');
      setIsLoading(false);
      return;
    }
    // retrait de la commande 
      axios.get(`${API_URL}/location/location/${id}`,{headers: {accessToken:authData.accessToken} }).catch((e) => retryRequest(e, logout))
      .then( (response)=>{
        if(response.data)
        {
          setMission(response.data);
          console.log("fetching data successfuly ")
        }
        setErrorMessage('')


        // la route a besoin de la position du livreur (req.query côté backend)
        if(haversineFormula(myLocation,routeMission[1]))
        {
        return axios.get(`${API_URL}/location/mission/${id}`,{
          headers:{accessToken:authData.accessToken},
          params:{ latitude: myLocation.latitude, longitude: myLocation.longitude },
        }).catch((e) => retryRequest(e, logout))
        .then( (response)=>{
          if(response.data)
          {
            setRouteMission(response.data.routes[0].geometry.coordinates);
            console.log("fetchine the route ")
          }
        }).catch((e)=>{
          console.log('Erreur de chargemetn de route ',e)
          setErrorMessage('impossible de charger la route ');
        })}
        else{
          setRouteMission(routeMission.slice(1));
        }

      }).catch((e)=>{
        console.error('Erreur lors du chargement des missions :', e);
        setErrorMessage('Impossible de charger vos missions.');
      })
      .finally(() => setIsLoading(false));

      axios.get(`${API_URL}/commandes/${id}`, { headers: {
        accessToken: authData.accessToken
      }}).catch((e) => retryRequest(e, logout)).then((response)=>{
        console.log("getting data succesfully");
        setStatut(response.data.Statut);
        setErrorMessage('');
        
      }).catch((e)=>{
        console.log('erreur de recuperation de commande ',e)
        setErrorMessage('erreur de recuperation de commmandes')
      }).finally(()=>{setIsLoading(false)});

      socket.emit("driverLocation",{
        missionId:id,
        latitude:myLocation.latitude,
        longitude:myLocation.longitude,
        route: {
            routes: [{
                geometry: {
                    coordinates: routeMission
                }
            }]
        }
      })
  },[isLocationReady, myLocation, id, authData?.accessToken])
  
 
  const coordone = routeMission.map(([lng, lat]) => ({
  latitude: lat,
  longitude: lng,
}));
console.log(coordone)

  const suivisEtat = statut ? [
    { key: 'assigned', label: 'Livreur assigné', completed: ['assignee', 'en_retrait', 'recuperee', 'livree'].includes(statut) },
    { key: 'picked_up', label: 'Commande retrait', completed: ['recuperee', 'livree'].includes(statut) },
    { key: 'delivered', label: 'Commande livrée', completed: statut === 'livree' },
  ] : [];

  const passerAuStatutSuivant = async () => {
    setIsUpdating(true);
    try {
      await axios.put(`${API_URL}/commandes/mission/${id}`, {}, {
        headers: { accessToken: authData?.accessToken },
      }).catch((e) => retryRequest(e, logout));
      setStatut(NEXT_STATUT[statut]);
      invalidateData();
    } catch (e) {
      Alert.alert('Erreur', getErrorMessage(e));
    } finally {
      setIsUpdating(false);
    }
  };

  const confirmerStatutSuivant = () => {
    const action = MISSION_ACTIONS[statut];
    if (!action || isUpdating) return;
    Alert.alert(action.label, action.confirmation, [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Confirmer', onPress: passerAuStatutSuivant },
    ]);
  };


  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />

      <View style={styles.container}>
       
        {/* Header: Title + Status Badge */}
        <View style={styles.headerRow}>
          <Text style={styles.screenTitle}>{deliveryTitle}</Text>
          <StatusBadge status={statut || statusLabel} />
        </View>

        {/* Segmented Switcher: Information / Suivre (Active) */}
        <View style={styles.segmentContainer}>
          <TouchableOpacity
            style={styles.segmentBtn}
            activeOpacity={0.85}
            onPress={() =>
              navigation?.replace('DeliveryDetails', {
                id: route?.params?.id,
                title: deliveryTitle,
                status: statusLabel,
              })
            }
          >
            <Text style={styles.segmentText}>Information</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.segmentBtn, styles.segmentBtnActive]}
            activeOpacity={0.85}
          >
            <Text style={[styles.segmentText, styles.segmentTextActive]}>
              Suivre
            </Text>
          </TouchableOpacity>
        </View>

        {/* Full-Height Map + Stepper Card (stops ~14px above CustomTabBar) */}
        <View style={styles.trackingCard}>
          {/* Map Area fills all available vertical space */}
          <View style={styles.mapContainer}>
            {/* Replace this placeholder with <MapView style={StyleSheet.absoluteFillObject} ... /> */}
            {myLocation?(<MapView
              style ={StyleSheet.absoluteFill}
              initialRegion={{
                latitude: myLocation?.latitude,
                longitude:myLocation?.longitude,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01
              }}
            >
              {/* point de retrait marker */}
              <Marker
                coordinate={{
                  latitude:Number(mission?.retrait_latitude),
                  longitude:Number(mission?.retrait_longitude),
                }}
                anchor={{x:0.5, y:0.5}}
                >
                  <PickupPointIcon/>
                </Marker>

              {/* point de depot marker */}
                <Marker
                coordinate={{
                  latitude:Number(mission?.livraison_latitude),
                  longitude:Number(mission?.livraison_longitude),
                }}
                anchor={{x:0.5, y:0.5}}>
                  <DepotPointIcon/>
                </Marker>

                {/* marker de livreur */}
                <Marker
                coordinate={{
                  latitude: myLocation?.latitude,
                  longitude: myLocation?.longitude,
                }}
                anchor={{x:0.5, y:0.5}}
                >
                  <DeliveryTruckIcon/>
                </Marker>
                <Polyline
                  coordinates={coordone}
                  strokeWidth={5}
                  strokeColor="#0000FF"
                  />
            </MapView>): (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>Obtention de votre position GPS...</Text>
    </View>
  )}
            
          </View>

          {/* Bottom Stepper Strip */}
          <View style={styles.stepperBanner}>
            <View style={styles.courierBadge}>
              <Truck color="#16793E" size={22} strokeWidth={2.2} />
            </View>

            <View style={styles.stepsRow}>
              {suivisEtat.map((step, index) => {
                const isLast = index === suivisEtat.length - 1;

                return (
                  <React.Fragment key={step.key}>
                    <View style={styles.stepItem}>
                      <View
                        style={[
                          styles.stepCircle,
                          step.completed
                            ? styles.stepCircleCompleted
                            : styles.stepCirclePending,
                        ]}
                      >
                        {step.completed ? (
                          <Check color="#FFFFFF" size={14} strokeWidth={3} />
                        ) : (
                          <PackageCheck color="#4B5563" size={14} />
                        )}
                      </View>
                      <Text
                        style={[
                          styles.stepLabel,
                          step.completed && styles.stepLabelCompleted,
                        ]}
                        numberOfLines={2}
                      >
                        {step.label}
                      </Text>
                    </View>

                    {!isLast && (
                      <View
                        style={[
                          styles.connector,
                          suivisEtat[index + 1].completed
                            ? styles.connectorActive
                            : styles.connectorInactive,
                        ]}
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </View>
          </View>

          {/* Passage au statut suivant (masqué une fois livrée ou annulée) */}
          {canManageMission(statut) && (
            <View style={styles.actionContainer}>
              <MissionActions
                status={statut}
                busy={isUpdating}
                onAction={confirmerStatutSuivant}
              />
            </View>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
    // CustomTabBar is 68px tall + 16px from bottom = 84px.
    // 98px leaves a clean 14px gap right above the floating bottom bar.
    paddingBottom: 98,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    marginBottom: 10,
    paddingVertical: 4,
  },
  backText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  screenTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.5,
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
  trackingCard: {
    flex: 1, // Stretches to occupy all remaining height down to paddingBottom (98px)
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 4,
  },
 mapContainer: {
  flex: 1,
  backgroundColor: '#E2E8F0',
},
  mapBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 8,
  },
  mapTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  mapSubtitle: {
    fontSize: 12.5,
    color: '#475569',
    textAlign: 'center',
  },
  stepperBanner: {
    backgroundColor: '#DCFCE7',
    paddingVertical: 14,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionContainer: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 12,
    paddingBottom: 14,
  },
  courierBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  stepsRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  stepItem: {
    alignItems: 'center',
    width: 68,
  },
  stepCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  stepCircleCompleted: {
    backgroundColor: '#16793E',
  },
  stepCirclePending: {
    backgroundColor: '#E5E7EB',
  },
  stepLabel: {
    fontSize: 10.5,
    fontWeight: '600',
    color: '#4B5563',
    textAlign: 'center',
  },
  stepLabelCompleted: {
    color: '#111827',
    fontWeight: '700',
  },
  connector: {
    height: 2,
    flex: 1,
    marginTop: 11,
  },
  connectorActive: {
    backgroundColor: '#16793E',
  },
  connectorInactive: {
    backgroundColor: '#9CA3AF',
  },
});