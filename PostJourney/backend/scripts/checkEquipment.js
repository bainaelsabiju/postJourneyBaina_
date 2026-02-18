
import mongoose from "mongoose";
import Equipment from "../models/Equipment.js";

const checkEquipment = async () => {
    try {
        await mongoose.connect("mongodb://127.0.0.1:27017/postJourneyDB");
        console.log("✅ MongoDB Connected");

        const equipment = await Equipment.find({});

        console.log("\n📋 --- List of Equipment in Database ---");
        if (equipment.length === 0) {
            console.log("Empty database (No equipment found)");
        } else {
            equipment.forEach(e => {
                console.log(`- ${e.equipmentName} | Stock: ${e.stock} | Fee Paid: ${e.listingFeePaid} | Is Listed: ${e.isListed} | Provider: ${e.providerName}`);
            });
        }
        console.log("---------------------------------------\n");

        await mongoose.disconnect();
    } catch (error) {
        console.error("❌ Error:", error);
    }
};

checkEquipment();
