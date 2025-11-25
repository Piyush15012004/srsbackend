import mongoose from "mongoose";

const employerSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, unique: true },
    password: String,
});

export default mongoose.model("Employer", employerSchema);