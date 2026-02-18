import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./models/User.js";

dotenv.config();

const searchUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const users = await User.find({
            $or: [
                { email: /agnus/i },
                { name: /agnus/i }
            ]
        });
        console.log(`Found ${users.length} users related to Agnus:`);
        users.forEach(u => console.log(` - ${u.name} (${u.email}) Type: ${u.userType}`));
        process.exit(0);
    } catch (err) {
        process.exit(1);
    }
};

searchUsers();
