const User = require("../models/user.js");

module.exports.renderSingup = (req,res)=>{
    res.render("user/signup.ejs")
}

module.exports.singup = async(req,res,next)=>{
    try {
        let {email,username,password} = req.body;
        const newUser = new User({
            username,
            email
        });
    const registeredUser = await User.register(newUser,password);
    req.login(registeredUser,(err)=>{
        if(err){return next(err)};
        req.flash("success","Welcome to WanderLust!");
        res.redirect("/listings")
    })
    
    } catch (error) {
        req.flash("error",error.message)
        res.redirect("/signup");
    }
}

module.exports.renderLogin = (req,res)=>{
    res.render("user/login.ejs")
}

module.exports.login = async(req,res)=>{
    req.flash("success","Logged in  Successfully!");
    let redirectUrl = res.locals.redirectUrl || "/listings"
    res.redirect(redirectUrl)
}

module.exports.logout = (req,res,next)=>{
    req.logOut((err)=>{
        if(err){
            next(err)
        }
        req.flash("success","Logged Out");
        res.redirect("/listings")
    })
}