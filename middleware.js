const Listing = require("./models/listing");
const {listingSchema } = require("./schema.js");
const expressError = require("./utils/expressError.js");
const {reviewSchema } = require("./schema.js");
const reviews = require("./models/reviews.js");

module.exports.isLoggedIn = (req,res,next)=>{
    if(!req.isAuthenticated()){
        req.session.originalUrl = req.originalUrl
        req.flash("error","You must be logged in");
        return res.redirect("/login")
    }
    next()
}

module.exports.saveOriginalUrl = (req,res,next)=>{
    if(req.session.originalUrl){
        res.locals.redirectUrl = req.session.originalUrl
    }
    next()
}

module.exports.isOwner = async(req,res,next)=>{
    let {id} = req.params;
    let listing = await Listing.findById(id);
    if(!(listing.owner.equals(res.locals.currUser._id))){
        req.flash("error","You are not the owner of this listing");
        return res.redirect(`/listings/${id}`)
    }
    next()
}

module.exports.isReviewOwner = async(req,res,next)=>{
    let {id,reviewId} = req.params;
    let review = await reviews.findById(reviewId);
    if(!review.author.equals(res.locals.currUser._id)){
        req.flash("error","You are not the author of this review");
        return res.redirect(`/listings/${id}`)
    }
    next()
}

module.exports.validateListing = ((req,res,next)=>{
    let {error} = listingSchema.validate(req.body);
    if(error){
        let errMsg = error.details.map((el)=>el.message).join(',')
        throw new expressError(400,errMsg);
    }else{
        next()
    }
});

module.exports.validateReview = ((req,res,next)=>{
    let {error} = reviewSchema.validate(req.body);
    if(error){
        let errMsg = error.details.map((el)=>el.message).join(',')
        throw new expressError(400,errMsg);
    }else{
        next()
    }
});