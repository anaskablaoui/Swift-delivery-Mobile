const axios = require("axios");
const { format } = require("sequelize/lib/utils");


const reverseGeocoding = async(latitude, longitude)=>{

    try{

        const response = await axios.get(
            "https://nominatim.openstreetmap.org/reverse",
            {
                params:{
                    lat: latitude,
                    lon: longitude,
                    format:"json"
                },
                headers:{
                    "User-Agent":"SwiftDelivery-App"
                }
            }
        );


        return response.data;

    }catch(error){

        console.log("Nominatim error:", error.message);
        return null;

    }

};

const forwardGeocoding = async (address) => {
    try {

        const response = await axios.get(
            "https://nominatim.openstreetmap.org/search",
            {
                params: {
                    q: address,
                    format: "json",
                    limit: 1
                },
                headers: {
                    "User-Agent": "SwiftDelivery-App"
                }
            }
        );

        return response.data;

    } catch (error) {

        console.log("Nominatim error:", error.message);
        return null;

    }
}

const RoutingService = async (coordonneA,coordonneB,coordonneC = null)=>{
    let url = `https://router.project-osrm.org/route/v1/driving/${coordonneA.longitude},${coordonneA.latitude};${coordonneB.longitude},${coordonneB.latitude}`;

    if (coordonneC){
        url+= `;${coordonneC.longitude},${coordonneC.latitude}`
    }

    console.log(url)
    try {
        
        const response = await axios.get(url,{
            params:{
                
                overview:"full",
                geometries:'geojson',
                steps:true,
                annotations:true
            }
        });
        console.log("OSR ====")
        console.log(response.data)
        return response.data;
    }
    catch(error){
        console.log("osrm error ")
         console.log(error.response?.data)
         console.log(error.message);
        return null
    }
}

module.exports = {
    reverseGeocoding,
    forwardGeocoding,
    RoutingService
};