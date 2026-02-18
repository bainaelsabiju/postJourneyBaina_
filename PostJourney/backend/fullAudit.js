import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./models/User.js";

dotenv.config();

const auditAll = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("--- FULL DATABASE AUDIT ---");

        const allUsers = await User.find({});
        console.log(`Total users in database: ${allUsers.length}`);

        const doctors = allUsers.filter(u => u.userType === "doctor");
        console.log(`\nDoctors Found (${doctors.length}):`);
        doctors.forEach(d => console.log(` - ID: ${d._id} | Name: ${d.name} | Email: ${d.email}`));

        const patients = allUsers.filter(u => u.userType === "patient");
        console.log(`\nPatients Found (${patients.length}):`);
        patients.forEach(p => console.log(` - ${p.name} (${p.email})`));

        const others = allUsers.filter(u => !["doctor", "patient"].includes(u.userType));
        console.log(`\nOther Users Found (${others.length}):`);
        others.forEach(o => console.log(` - ${o.name} (${o.email}) [${o.userType}]`));

        console.log("\n--- END AUDIT ---");
        process.exit(0);
    } catch (err) {
        console.error("Audit error:", err);
        process.exit(1);
    }
};

auditAll();
