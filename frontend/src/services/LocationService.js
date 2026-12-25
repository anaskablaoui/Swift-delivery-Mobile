import * as gps from 'expo-location'

export const  coords = async (callback)=>{
    const {status} = await gps.requestForegroundPermissionsAsync();
    if(status != 'granted')
    {
        console.log("l'utilisateur n'a pas donne l'acces")
        return null;
    }
    const subscription = await gps.watchPositionAsync({
        accuracy: gps.Accuracy.Highest,
        distanceInterval: 10,

    },
  (location)=>{
    console.log(location);
    callback(location)
  })
    console.log(location)

    return subscription;
}

export const adressToCoords = async (address) => {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address)}&format=jsonv2&addressdetails=1`
    );

    if (!response.ok) {
      throw new Error('Nominatim request failed');
    }

    const data = await response.json();

    if (!data.length) {
      return null;
    }

    return {
      latitude: Number(data[0].lat),
      longitude: Number(data[0].lon),
    };

  } catch (e) {
    console.log('Geocoding error:', e);
    return null;
  }
};