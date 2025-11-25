import express from "express";
import Visit from "../models/Visit.js";

const router = express.Router();

// ===============================
// GET all visits by attendanceId
// ===============================
router.get("/attendance/:attendanceId", async(req, res) => {
    try {
        const attendanceId = req.params.attendanceId;

        const visits = await Visit.find({ attendance_id: attendanceId }).sort({ submitted_at: 1 });

        // Format visits if needed
        const formattedVisits = visits.map((v) => ({
            id: v._id,
            attendance_id: v.attendance_id,
            client_unique_code: v.client_unique_code,
            client_mobile_no: v.client_mobile_no,
            tagging: v.tagging,
            words: v.words,
            manual_remarks: v.manual_remarks,
            reminder_time: v.reminder_time,
            meter_reading: v.meter_reading,
            previous_reading: v.previous_reading,
            km_difference: v.km_difference,
            status: v.status,
            submitted_at: v.submitted_at,
        }));

        res.json({ success: true, visits: formattedVisits });
    } catch (err) {
        console.error("Error fetching visits:", err);
        res.status(500).json({ success: false, message: "Server error" });
    }
});

// ===============================
// POST a new visit
// ===============================
router.post("/", async(req, res) => {
    try {
        const {
            attendance_id,
            client_unique_code,
            client_mobile_no,
            tagging,
            words,
            manual_remarks,
            reminder_time,
            meter_reading,
            previous_reading,
            km_difference,
            status,
        } = req.body;

        const visit = new Visit({
            attendance_id,
            client_unique_code,
            client_mobile_no,
            tagging,
            words,
            manual_remarks,
            reminder_time,
            meter_reading,
            previous_reading,
            km_difference,
            status,
            submitted_at: new Date(),
        });

        await visit.save();

        res.json({ success: true, visit });
    } catch (err) {
        console.error("Error creating visit:", err);
        res.status(500).json({ success: false, message: "Server error" });
    }
});

// ===============================
// UPDATE visit status
// ===============================
router.put("/:visitId/status", async(req, res) => {
    try {
        const { visitId } = req.params;
        const { status } = req.body;

        const visit = await Visit.findByIdAndUpdate(
            visitId, { status }, { new: true }
        );

        res.json({ success: true, visit });
    } catch (err) {
        console.error("Error updating visit status:", err);
        res.status(500).json({ success: false, message: "Server error" });
    }
});

export default router;