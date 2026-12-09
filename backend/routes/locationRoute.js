const express = require("express");
const db = require('../models')
const router = express.Router();

const {getAddress} = require("../controllers/locationController");
const { validationToken } = require('../middleware/authMiddleware')
const {getRoute} = require("../controllers/locationController");

router.post("/reverse",validationToken ,getAddress);
router.get("/mission/:id",validationToken,getRoute);

router.get('/location/:id',validationToken,async (req,res)=>{
    try{
        const commande = await db.commande.findOne({
            where:{ id: req.params.id },
            include:{
                model: db.Livreur,
                as: 'livreur'
            }
        })

        if(!commande){
            return res.status(404).json({
                message:"commande not found"
            })
        }

        return res.json({
            livreur_latitude: commande.livreur ? commande.livreur.latitude : null,
            livreur_longitude: commande.livreur ? commande.livreur.longitude : null,
            retrait_latitude: commande.retrait_latitude,
            retrait_longitude: commande.retrait_longitude,
            livraison_latitude: commande.livraison_latitude,
            livraison_longitude: commande.livraison_longitude,
        })
    }
    catch(error){
        console.log(error)
        return res.status(404).json({
            message:"not found"
        })
    }
})



router.put("/mission/:id",validationToken, async(req,res)=>{
    const coordonne = {
        latitude:req.query.latitude,
        longitude:req.query.longitude
    }

    try{
        const livreur = await db.Livreur.findOne({
            where:{ user_id: req.user.id }
        })

        if(!livreur){
            return res.status(404).json({
                message:"livreur not found"
            })
        }

        const [updatedLivreur] = await db.Livreur.update(
            coordonne,
            {
                where:{
                    id: livreur.id
                }
            }
        )
        if(updatedLivreur >0){
            console.log("livreur position modified successfully")
            res.status(200).json({
                message:"position mise à jour avec succès"
            })
        }else{
            res.status(404).json({
                message:"livreur not found"
            })
        }

    }catch(error){
        console.log("erreur de modification ")
        res.status(500).json({
            erreur:"erreur de modification de contenu"
        })
    }
})


module.exports = router;