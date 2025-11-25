import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Employee from "../models/Employee.js";
import Employer from "../models/Employer.js";

const router = express.Router();

/* --------------------------------------------
   LOGIN CONTROLLER (Employee + Employer)
---------------------------------------------*/
router.post("/login", async(req, res) => {
    try {
        const { emailOrPhone, password } = req.body;

        if (!emailOrPhone || !password) {
            return res.status(400).json({ error: "Email/Phone and password required" });
        }

        let user;

        // 1️⃣ find user by email
        user = await Employer.findOne({ email: emailOrPhone }) ||
            await Employee.findOne({ email: emailOrPhone });

        // 2️⃣ if not email, check phone
        if (!user) {
            user = await Employee.findOne({ phone: emailOrPhone });
        }

        if (!user) {
            return res.status(400).json({ error: "User not found" });
        }

        // 3️⃣ Compare password
        const validPass = await bcrypt.compare(password, user.password);
        if (!validPass) {
            return res.status(400).json({ error: "Incorrect password" });
        }

        // 4️⃣ Generate JWT
        const token = jwt.sign({
                id: user._id,
                email: user.email,
                role: user.role || "employee",
            },
            process.env.JWT_SECRET, { expiresIn: "7d" }
        );

        res.json({
            message: "Login successful",
            token,
            user,
        });
    } catch (err) {
        console.error("LOGIN ERROR:", err);
        res.status(500).json({ error: "Login failed" });
    }
});

export default router;