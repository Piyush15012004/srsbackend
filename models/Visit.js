import mongoose from "mongoose";

const VisitSchema = new mongoose.Schema({
    attendance_id: { type: mongoose.Schema.Types.ObjectId, ref: "Attendance", required: true },

    client_unique_code: { type: String, required: true },
    client_mobile_no: { type: String },

    tagging: { type: String, required: true },
    words: { type: String, required: true },

    manual_remarks: { type: String },
    reminder_time: { type: Date },

    meter_reading: { type: Number },
    previous_reading: { type: Number },
    km_difference: { type: Number },

    status: { type: String, enum: ["thinking", "complete", "refused"], default: "thinking" },

    submitted_at: { type: Date, default: Date.now }
});

export default mongoose.model("Visit", VisitSchema);