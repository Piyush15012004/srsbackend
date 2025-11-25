import express from "express";
import Visit from "../models/Visit.js";
import Attendance from "../models/Attendance.js";
import { employeeAuth } from "../middleware/employeeAuth.js";

const router = express.Router();

// ===============================
// CREATE NEW VISIT
// ===============================
router.post("/", employeeAuth, async(req, res) => {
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
            status
        } = req.body;

        // Required Fields
        if (!attendance_id || !client_unique_code || !tagging || !words) {
            return res.status(400).json({ success: false, error: "Missing required fields" });
        }

        // Check Attendance
        const attendance = await Attendance.findById(attendance_id);
        if (!attendance) {
            return res.status(404).json({ success: false, error: "Attendance not found" });
        }

        // Create Visit
        const visit = new Visit({
            attendance_id,
            client_unique_code,
            client_mobile_no: client_mobile_no || null,
            tagging,
            words,
            manual_remarks: manual_remarks || null,
            reminder_time: reminder_time ? new Date(reminder_time) : null,
            meter_reading: meter_reading || null,
            previous_reading: previous_reading || null,
            km_difference: km_difference || null,
            status: status || "thinking",
            submitted_at: new Date()
        });

        await visit.save();

        return res.json({ success: true, visit });
    } catch (err) {
        console.error("VISIT CREATE ERROR:", err);
        return res.status(500).json({ success: false, error: "Server error" });
    }
});

// ===============================
// GET VISITS BY ATTENDANCE ID
// ===============================
router.get("/:attendanceId", employeeAuth, async(req, res) => {
    try {
        const visits = await Visit.find({ attendance_id: req.params.attendanceId }).sort({ submitted_at: 1 });
        return res.json(visits);
    } catch (err) {
        console.error("VISIT FETCH ERROR:", err);
        return res.status(500).json([]);
    }
});

// ===============================
// UPDATE VISIT STATUS
// ===============================
router.put("/:visitId/status", employeeAuth, async(req, res) => {
    try {
        const { status } = req.body;

        if (!["thinking", "complete", "refused"].includes(status)) {
            return res.status(400).json({ success: false, error: "Invalid status" });
        }

        const visit = await Visit.findById(req.params.visitId);
        if (!visit) {
            return res.status(404).json({ success: false, error: "Visit not found" });
        }

        visit.status = status;
        await visit.save();

        return res.json({ success: true, visit });
    } catch (err) {
        console.error("VISIT STATUS UPDATE ERROR:", err);
        return res.status(500).json({ success: false, error: "Server error" });
    }
});

export default router;