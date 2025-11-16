const express = require("express");
const wrapAsync = require("../utils/wrapAsync.js");
const { validateReview, isLoggedIn,isReviewOwner } = require("../middleware.js");
const router = express.Router({mergeParams:true});

const reviewController =   require("../controllers/reviews.js")



//review route
router.post("/",isLoggedIn,validateReview,wrapAsync(reviewController.review));

//delete review route
router.delete("/:reviewId",isReviewOwner,wrapAsync(reviewController.delete));

module.exports = router