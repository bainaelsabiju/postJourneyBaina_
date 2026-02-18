import mongoose from "mongoose";
import User from "./models/User.js";

const check = async () => {
    try {
        await mongoose.connect("mongodb://127.0.0.1:27017/postJourneyDB");
        const allDoctors = await User.find({ userType: "doctor" });
        const completedDoctors = await User.find({ userType: "doctor", profileCompleted: true });

        console.log("--- Doctor Check Results ---");
        console.log(`Total records in Users collection with userType 'doctor': ${allDoctors.length}`);
        console.log(`Doctors with completed profiles: ${completedDoctors.length}`);

        if (allDoctors.length > 0) {
            console.log("\nSample Doctor Emails:");
            allDoctors.forEach(d => console.log(` - ${d.email} (Completed: ${d.profileCompleted})`));
        }

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

check();
