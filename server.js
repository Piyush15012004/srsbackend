import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import User from "./models/User.js";
import Employee from "./models/Employee.js";
import employeeRoutes from "./routes/employees.js";
import attendanceRoutes from "./routes/attendance.js";
import visitsRouter from "./routes/visits.js";
// Load env variables FIRST
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use("/attendance", attendanceRoutes);
app.use("/visits", visitsRouter);
// ------------------------------------------------
// CONNECT TO MONGO ATLAS
// ------------------------------------------------
mongoose
    .connect(process.env.MONGO_URI)
    .then(() => console.log("✅ MongoDB Connected"))
    .catch((err) => console.log("❌ Mongo Error:", err));

// ------------------------------------------------
// FIXED EMPLOYERS (Hardcoded via .env)
// ------------------------------------------------
const FIXED_EMPLOYERS = [{
        email: process.env.FIXED_EMPLOYER_1_EMAIL,
        password: process.env.FIXED_EMPLOYER_PASSWORD,
    },
    {
        email: process.env.FIXED_EMPLOYER_2_EMAIL,
        password: process.env.FIXED_EMPLOYER_PASSWORD,
    }
];

// ------------------------------------------------
// LOGIN ROUTE — EMPLOYER + EMPLOYEE
// ------------------------------------------------
app.post("/login", async(req, res) => {
    try {
        const { emailOrPhone, password } = req.body;

        if (!emailOrPhone || !password) {
            return res.status(400).json({ error: "All fields required" });
        }

        // ------------------ 1) CHECK FIXED EMPLOYERS ------------------
        const fixed = FIXED_EMPLOYERS.find(e => e.email === emailOrPhone);

        if (fixed) {
            if (password !== fixed.password) {
                return res.status(400).json({ error: "Invalid employer password" });
            }

            const token = jwt.sign({ email: fixed.email, role: "employer" },
                process.env.JWT_SECRET, { expiresIn: "7d" }
            );

            return res.json({
                message: "Employer login successful",
                token,
                user: {
                    full_name: "Employer",
                    email: fixed.email,
                    role: "employer",
                }
            });
        }

        // ------------------ 2) CHECK NORMAL USERS IN USER MODEL ------------------
        let user = await User.findOne({
            $or: [{ email: emailOrPhone }, { phone: emailOrPhone }],
        });

        // ------------------ 3) CHECK EMPLOYEE MODEL IF NOT FOUND ------------------
        if (!user) {
            user = await Employee.findOne({
                $or: [{ email: emailOrPhone }, { phone: emailOrPhone }],
            });
        }

        // If still not found → invalid login
        if (!user) {
            return res.status(400).json({ error: "User not found" });
        }

        // ------------------ PASSWORD CHECK ------------------
        const match = await bcrypt.compare(password, user.password);
        if (!match) {
            return res.status(400).json({ error: "Invalid password" });
        }

        // ------------------ ROLE ASSIGNMENT ------------------
        const role = user.role || "employee";

        const token = jwt.sign({ id: user._id, role },
            process.env.JWT_SECRET, { expiresIn: "7d" }
        );

        return res.json({
            message: `${role} login successful`,
            token,
            user: {
                _id: user._id,
                full_name: user.full_name,
                email: user.email,
                phone: user.phone,
                role,
            },
        });

    } catch (err) {
        console.error("LOGIN ERROR:", err);
        res.status(500).json({ error: "Server error" });
    }
});

// ------------------------------------------------
// CREATE EMPLOYEE (USE ONLY FOR TESTING)
// ------------------------------------------------
app.post("/create-employee", async(req, res) => {
    try {
        const { full_name, email, phone, password } = req.body;

        const hashed = await bcrypt.hash(password, 10);

        const emp = await User.create({
            full_name,
            email,
            phone,
            password: hashed,
            role: "employee",
        });

        res.json({ message: "Employee created", emp });
    } catch (error) {
        console.error("CREATE EMPLOYEE ERROR:", error);
        res.status(500).json({ error: "User creation failed", details: error });
    }
});

// ------------------------------------------------
// EMPLOYEE ROUTES
// ------------------------------------------------
app.use("/employees", employeeRoutes);

// ------------------------------------------------
app.listen(process.env.PORT, () =>
    console.log(`🚀 Server running on port ${process.env.PORT}`)
);