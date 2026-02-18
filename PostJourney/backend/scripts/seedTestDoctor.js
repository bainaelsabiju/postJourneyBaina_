
import mongoose from "mongoose";
import User from "../models/User.js";
import bcrypt from "bcryptjs";

const seedDoctor = async () => {
    try {
        await mongoose.connect("mongodb://127.0.0.1:27017/postJourneyDB");
        console.log("✅ MongoDB Connected");

        // Delete existing test doctor if any
        await User.deleteOne({ email: "testdoctor@gmail.com" });

        const hashedPassword = await bcrypt.hash("password123", 10);

        const doctor = new User({
            name: "John Doe",
            email: "testdoctor@gmail.com",
            password: hashedPassword,
            userType: "doctor",
            isVerified: true,
            profileCompleted: true,
            specialization: "General Physician",
            experience: "10 years",
            consultationFee: 800,
            about: "Experienced general physician with over 10 years of practice.",
            doctorImage: "https://cdn-icons-png.flaticon.com/512/377/377429.png"
        });

        await doctor.save();
        console.log("✅ Test Doctor seeded: testdoctor@gmail.com / password123");

        await mongoose.disconnect();
    } catch (error) {
        console.error("❌ Error:", error);
    }
};

seedDoctor();
