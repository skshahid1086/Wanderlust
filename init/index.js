const mongoose = require("mongoose");
const Listing = require("../models/listing.js");
const initData = require("./data.js")

async function main() {
   await mongoose.connect('mongodb://127.0.0.1:27017/wanderlust');
};

main().then((res)=>{
    console.log("Connected to DB successfully");
}).catch((err)=>console.log(err));

const initDb = async ()=>{
    await Listing.deleteMany({});
    initData.data = initData.data.map((obj)=>({...obj,owner:'68fe45abd998f50670b2ca92'}))
    await Listing.insertMany(initData.data);
    console.log("data was initialized")
}

initDb()

