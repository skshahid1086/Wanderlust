const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const Listing = require("./models/listing.js");
const Review = require("./models/reviews.js");
const ejsMate = require("ejs-mate");
const wrapAsync = require("./utils/wrapAsync.js")
const expressError = require("./utils/expressError.js")
const {listingSchema,reviewSchema } = require("./schema.js")
const listings = require("./routes/listings.js")
const reviews = require("./routes/review.js");
const signup = require("./routes/user.js");
const session = require("express-session");
const MongoStore = require("connect-mongo")
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js")
const app = express();

const port  = 3000;

app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.use(express.static(path.join(__dirname,"public")));
app.use(express.urlencoded({extended:true}));
app.use(methodOverride("_method"));
app.engine("ejs",ejsMate)

let dbUrl = process.env.ATLAS_KEY

async function main() {
   await mongoose.connect(dbUrl);
};

main().then((res)=>{
    console.log("Connected to DB successfully");
}).catch((err)=>console.log(err));

const store = MongoStore.create({
    mongoUrl: dbUrl,
    crypto:{
        secret:process.env.SECRET
    },
    touchAfter:24*3600
})

store.on("error",()=>{
    console.log("error in mongo session")
})

const sessionOptions = {
    store,
    secret:process.env.SECRET,
    resave:false,
    saveUninitialized:true,
    cookie:{
        expires:Date.now() + 7*24*60*60*1000,
        maxAge:7*24*60*60*1000,
        httpOnly:true
    }
}



app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());


app.use((req,res,next)=>{
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user
    next();
})


app.use("/listings", listings);
app.use("/listings/:id/reviews", reviews);
app.use("/", signup);




app.use((req,res,next)=>{
    next(new expressError(404,"Page not found!"))
})

app.use((err,req,res,next)=>{
    let {status=500,message="Something went Wrong!"} = err
    // res.status(status).send(message)
    console.log(err)
    res.status(status).render('listings/error.ejs',{message})
})

app.listen(port,()=>{
    console.log("listening on port 3000");
});

