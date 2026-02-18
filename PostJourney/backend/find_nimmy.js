import mongoose from "mongoose";
import User from "./models/User.js";

const check = async () => {
    try {
        await mongoose.connect("mongodb://127.0.0.1:27017/postJourneyDB");
        const user = await User.findOne({ email: "nimmyshaji09@gmail.com" });
        if (user) {
            console.log("--- Doctor Found ---");
            console.log(`Email: ${user.email}`);
            console.log(`ID: ${user._id}`);
            console.log(`UserType: ${user.userType}`);
        } else {
            console.log("Doctor not found in User collection.");
        }
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

check();
