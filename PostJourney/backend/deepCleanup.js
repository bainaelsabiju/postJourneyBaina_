import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./models/User.js";

dotenv.config();

const deepCleanup = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connected to MongoDB for Deep Cleanup...");

        // 1. Identify all doctors
        const doctors = await User.find({ userType: "doctor" });
        console.log(`Found ${doctors.length} doctor records.`);

        // Group by email
        const doctorsByEmail = {};
        doctors.forEach(d => {
            if (!doctorsByEmail[d.email]) doctorsByEmail[d.email] = [];
            doctorsByEmail[d.email].push(d);
        });

        for (const email in doctorsByEmail) {
            const records = doctorsByEmail[email];
            if (records.length > 1) {
                console.log(`Email ${email} has ${records.length} duplicates. Cleaning up...`);
                // Keep the first one, delete the rest
                const [keep, ...toDelete] = records;
                console.log(`Keeping: ID ${keep._id}`);
                for (const d of toDelete) {
                    await User.findByIdAndDelete(d._id);
                    console.log(`Deleted: ID ${d._id}`);
                }
            }
        }

        // 2. Ensure Agnus is a patient
        const agnus = await User.findOne({ email: /agnusjose.17@gmail/i });
        if (agnus) {
            if (agnus.userType !== "patient") {
                agnus.userType = "patient";
                await agnus.save();
                console.log(`Reset Agnus Jose to patient.`);
            }
        }

        // 3. Remove any other doctors that are NOT Nimmy
        const nimmyEmail = "nimmyshaji09@gmail.com";
        const others = await User.deleteMany({
            userType: "doctor",
            email: { $ne: nimmyEmail }
        });
        if (others.deletedCount > 0) {
            console.log(`Removed ${others.deletedCount} non-Nimmy doctors.`);
        }

        console.log("Cleanup Complete.");
        process.exit(0);
    } catch (err) {
        console.error("Cleanup error:", err);
        process.exit(1);
    }
};

deepCleanup();
