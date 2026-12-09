const {reverseGeocoding} = require("../services/localisationService");
const db = require('../models')
const {RoutingService} = require("../services/localisationService")

const getAddress = async(req,res)=>{

    const {latitude, longitude} = req.body;


    if(!latitude || !longitude){
        return res.status(400).json({
            message:"Coordinates are required"
        });
    }


    const address = await reverseGeocoding(
        latitude,
        longitude
    );


    if(!address){
        return res.status(500).json({
            message:"Unable to get address"
        });
    }


    res.json(address);

};

const getRoute = async(req,res)=>{
    try{
    const driverGeo={
        longitude:Number(req.query.longitude),
        latitude:Number(req.query.latitude)
    }
    console.log("==== this is driver geo")
    console.log(driverGeo)
    const commandeGeo= await db.commande.findByPk(req.params.id)
    
    if (!commandeGeo)
        throw new Error("commande not found ")

    const pickupGeo = {
        longitude:commandeGeo.retrait_longitude,
        latitude:commandeGeo.retrait_latitude
    }

    const endpointGeo = {
        longitude:commandeGeo.livraison_longitude,
        latitude:commandeGeo.livraison_latitude
    }

    const route = await RoutingService(driverGeo,pickupGeo,endpointGeo)

        console.log('YEEESSSS success')
        res.json(route)
    }
    catch(error){
        console.log("error on getting the route"+error)
        res.status(404).json({
            message:"erreur de recuperation de route "
        })
    }
}

module.exports = {
    getAddress,
    getRoute
};