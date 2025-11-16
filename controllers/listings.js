const Listing = require("../models/listing.js");
const wrapAsync = require("../utils/wrapAsync.js")
const {isLoggedIn, isOwner, validateListing} = require("../middleware.js");
const mongoose=require("mongoose")
// const { populate } = require("../models/reviews.js");

//index route
module.exports.index = async(req,res)=>{
    const allListings = await Listing.find();
    res.render("listings/index.ejs",{allListings});
}

//new route
module.exports.renderNewForm = isLoggedIn,(req,res)=>{
    res.render("listings/new.ejs")
}

//create route
module.exports.createListing = validateListing,wrapAsync(async(req,res)=>{
    if(!req.body.listing){
        throw new expressError(400,"Bad Request")
    }
    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id
    await newListing.save();
    req.flash("success","New Listing Created!");
    res.redirect("/listings")
})

//edit route
module.exports.renderEditForm =  isLoggedIn,isOwner,async(req,res)=>{
    let {id} = req.params;
    let listing = await Listing.findById(id);
    if(listing){
        res.render("listings/edit.ejs",{listing})
    }else{
        req.flash("error","Listing Does Not Exist!")
        res.redirect("/listings")
    }
}

//update route
module.exports.updateListings = validateListing,isOwner,async(req,res)=>{
    if(!req.body.listing){
        throw new expressError(400,"Bad Request")
    }
    let {id} = req.params;
    await Listing.findByIdAndUpdate(id,{...req.body.listing});
    req.flash("success","Listing Updated!");
    res.redirect(`/listings/${id}`)
}

//delete route
module.exports.delete = isOwner,async(req,res)=>{
    let {id} = req.params;
    await Listing.findByIdAndDelete(id);
    req.flash("success","Listing Deleted!");
    res.redirect("/listings")
}

//show route
module.exports.show = async(req,res)=>{
    // let {id} = req.params;
    // const listings = await Listing.findById(id).populate({path:"reviews",populate:{path:"author"}}).populate("owner");
    // if(listings){
    //     res.render("listings/show.ejs",{listings})
    // }else{
    //     req.flash("error","Listing Does Not Exist!");
    //     res.redirect("/listings")
    // }
    let {id} = req.params;
    if (mongoose.Types.ObjectId.isValid(id)) {
        // Safe to query
       
        await Listing.findById(id)
        const listings = await Listing.findById(id).populate({path:"reviews",populate:{path:"author"}}).populate("owner");
        // Render or respond with listing data
        res.render("listings/show.ejs",{listings})
    } else if (id === "new") {
        // Render new listing page or handle 'new' logic
        res.render("listings/new.ejs")
    }else {
        // Optionally: Render a 404 or error message
        req.flash("error","Listing Does Not Exist!");
        res.redirect("/listings")
    }
    
}

