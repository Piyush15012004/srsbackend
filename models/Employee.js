import mongoose from "mongoose";

const employeeSchema = new mongoose.Schema({
    full_name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String },
    password: { type: String, required: true },

    employee_id_number: { type: String, required: true, unique: true },
    bike_number: { type: String, required: true },
    serials: { type: [String], default: [] },

    is_active: { type: Boolean, default: true },

    // NEW: role for login redirection
    role: { type: String, enum: ["employee", "employer"], default: "employee" },
}, { timestamps: true });

// Ensure unique index on employee_id_number
employeeSchema.index({ employee_id_number: 1 }, { unique: true });

export default mongoose.model("Employee", employeeSchema);