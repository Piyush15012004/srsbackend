import mongoose from "mongoose";
import moment from "moment"; // npm install moment

const AttendanceSchema = new mongoose.Schema({
    employeeId: { type: mongoose.Schema.Types.ObjectId, ref: "Employee", required: true },

    // Automatically set today's date in "YYYY-MM-DD" format
    date: {
        type: String,
        required: true,
        default: () => moment().format("YYYY-MM-DD"),
    },

    checkInTime: { type: Date, default: Date.now },
    checkOutTime: { type: Date },

    meterStart: { type: Number, required: true },
    meterEnd: { type: Number },

    selfieImage: { type: String, required: true },
    meterStartImage: { type: String, required: true },
    meterEndImage: { type: String },

    status: { type: String, default: "active" }, // active, completed
    is_completed: { type: Boolean, default: false }, // <-- new field
}, { timestamps: true });

export default mongoose.model("Attendance", AttendanceSchema);