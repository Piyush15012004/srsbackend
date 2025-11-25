import express from "express";
import bcrypt from "bcryptjs";
import Employee from "../models/Employee.js";
import { auth } from "../middleware/auth.js";

const router = express.Router();

/* -------------------------------------------------------
   Load Fixed Employers from .env
--------------------------------------------------------*/
const FIXED_EMPLOYERS = [];
if (process.env.FIXED_EMPLOYER_1_EMAIL) FIXED_EMPLOYERS.push(process.env.FIXED_EMPLOYER_1_EMAIL.toLowerCase());
if (process.env.FIXED_EMPLOYER_2_EMAIL) FIXED_EMPLOYERS.push(process.env.FIXED_EMPLOYER_2_EMAIL.toLowerCase());

/* -------------------------------------------------------
   Middleware: Only fixed employers can access
--------------------------------------------------------*/
function checkEmployer(req, res, next) {
    if (!req.user || !req.user.email) return res.status(401).json({ error: "Unauthorized" });

    const email = req.user.email.toLowerCase();
    if (!FIXED_EMPLOYERS.includes(email)) return res.status(403).json({ error: "Access denied (Not a fixed employer)" });

    next();
}

/* -------------------------------------------------------
   GET ALL EMPLOYEES
--------------------------------------------------------*/
router.get("/", auth, checkEmployer, async(req, res) => {
    try {
        const employees = await Employee.find().sort({ createdAt: -1 });
        res.json(employees);
    } catch (err) {
        console.error("FETCH EMPLOYEES ERROR:", err);
        res.status(500).json({ error: "Failed to fetch employees" });
    }
});

/* -------------------------------------------------------
   CREATE EMPLOYEE
   - Auto-generate employee_id_number if missing
   - Handle duplicate keys gracefully
--------------------------------------------------------*/
router.post("/", auth, checkEmployer, async(req, res) => {
    try {
        let { full_name, email, phone, password, employee_id, bike, serials } = req.body;

        if (!full_name || !email || !password || !bike) {
            return res.status(400).json({ error: "Missing required fields" });
        }

        // Auto-generate employee_id_number if not provided
        const employeeIdNumber = employee_id || `EMP-${Date.now()}`;

        const hashedPassword = await bcrypt.hash(password, 10);

        const employee = await Employee.create({
            full_name,
            email,
            phone,
            password: hashedPassword,
            employee_id_number: employeeIdNumber,
            bike_number: bike,
            serials: Array.isArray(serials) ? serials : [],
        });

        res.json({ message: "Employee created successfully", employee });
    } catch (err) {
        console.error("EMPLOYEE CREATE ERROR:", err);

        // Handle duplicate key error
        if (err.code === 11000) {
            return res.status(400).json({ error: "Duplicate value exists", details: err.keyValue });
        }

        res.status(400).json({ error: "Employee creation failed", message: err.message });
    }
});

/* -------------------------------------------------------
   DELETE EMPLOYEE
--------------------------------------------------------*/
router.delete("/:id", auth, checkEmployer, async(req, res) => {
    try {
        const removed = await Employee.findByIdAndDelete(req.params.id);
        if (!removed) return res.status(404).json({ error: "Employee not found" });

        res.json({ message: "Employee deleted successfully" });
    } catch (err) {
        console.error("DELETE EMPLOYEE ERROR:", err);
        res.status(400).json({ error: "Failed to delete employee" });
    }
});

export default router;