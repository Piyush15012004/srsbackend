import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
    full_name: { type: String, required: true },
    email: { type: String, unique: true, required: true },
    phone: { type: String, required: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["employer", "employee"], default: "employee" }
}, { timestamps: true });

export default mongoose.model("User", UserSchema);