require('dotenv').config()
// console.log(process.env)

const express = require("express");
const router = express.Router();
const listingController = require("../controllers/listings.js");
const Listing = require("../models/listing.js");
const wrapAsync = require("../utils/wrapAsync.js")
const {isLoggedIn, isOwner, validateListing} = require("../middleware.js");
const {storage} = require("../cloudConfig.js") 
const multer  = require('multer')
const upload = multer({storage})
const mbxGeoCoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken = process.env.MAP_KEY
const geoCodingClient = mbxGeoCoding({ accessToken: mapToken});



//root route
router.get("/", async(req,res)=>{
    const allListings = await Listing.find();
    res.render("listings/index.ejs",{allListings});
})

//index route
router.get("/", async(req,res)=>{
    const allListings = await Listing.find();
    res.render("listings/index.ejs",{allListings});
});

//new route
router.get("/new",isLoggedIn,(req,res)=>{
    res.render("listings/new.ejs")
})

//create route
router.post("/",upload.single("listing[image]"),validateListing,wrapAsync(async(req,res)=>{
    let response = await geoCodingClient.forwardGeocode({
    query: req.body.listing.location,
    limit: 1
    }).send()

    let url = req.file.path;
    let filename = req.file.filename

    if(!req.body.listing){
        throw new expressError(400,"Bad Request")
    }
    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;
    newListing.image = {url,filename}
    newListing.geometry = response.body.features[0].geometry
    await newListing.save();
    req.flash("success","New Listing Created!");
    res.redirect("/listings")
}))


//edit route
router.get("/:id/edit",isLoggedIn,isOwner,async(req,res)=>{
    let {id} = req.params;
    let listing = await Listing.findById(id);
    let originalImageUrl = listing.image.url;
    originalImageUrl = originalImageUrl.replace("/upload","/upload/h_200,w_300")
    if(listing){
        res.render("listings/edit.ejs",{listing,originalImageUrl})
    }else{
        req.flash("error","Listing Does Not Exist!")
        res.redirect("/listings")
    }
})

//update route
router.put("/:id",upload.single("listing[image]"),validateListing,isOwner,async(req,res)=>{
    if(!req.body.listing){
        throw new expressError(400,"Bad Request")
    }
    let {id} = req.params;
    let listing = await Listing.findByIdAndUpdate(id,{...req.body.listing});

    if(typeof req.file !== "undefined"){
        let url = req.file.path;
        let filename = req.file.filename
        listing.image = {url,filename}
        await listing.save();
    }

    req.flash("success","Listing Updated!");
    res.redirect(`/listings/${id}`)
})

//delete route
router.delete("/:id",isOwner,async(req,res)=>{
    let {id} = req.params;
    await Listing.findByIdAndDelete(id);
    req.flash("success","Listing Deleted!");
    res.redirect("/listings")
})

//show route
router.get("/:id", async(req,res)=>{
    let {id} = req.params;
    const listings = await Listing.findById(id).populate({path:"reviews",populate:{path:"author"}}).populate("owner");
    if(listings){
        res.render("listings/show.ejs",{listings})
    }else{
        req.flash("error","Listing Does Not Exist!");
        res.redirect("/listings")
    };
})
    

module.exports = router;