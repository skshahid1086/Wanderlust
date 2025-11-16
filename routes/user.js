const express = require("express");
const wrapAsync = require("../utils/wrapAsync.js");
const { route } = require("./listings.js");
const passport = require("passport");
const { saveOriginalUrl } = require("../middleware.js");
const router = express.Router();

const userController = require("../controllers/users.js")

router.get("/signup",userController.renderSingup)

router.post("/signup",wrapAsync(userController.singup))

router.get("/login",userController.renderLogin);

router.post("/login",saveOriginalUrl,passport.authenticate("local",{failureRedirect:"/login",failureFlash:true}),userController.login)

router.get("/logout",userController.logout)

module.exports = router;