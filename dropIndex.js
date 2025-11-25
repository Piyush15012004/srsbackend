import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

async function dropOldIndex() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to MongoDB");

        const coll = mongoose.connection.collection("employees");

        const indexes = await coll.indexes();
        console.log("Existing indexes:", indexes);

        if (indexes.some(i => i.name === "employeeId_1")) {
            await coll.dropIndex("employeeId_1");
            console.log("Dropped old employeeId_1 index ✅");
        } else {
            console.log("No old employeeId_1 index found");
        }

        await mongoose.connection.close();
    } catch (err) {
        console.error("Error:", err);
    }
}

dropOldIndex();