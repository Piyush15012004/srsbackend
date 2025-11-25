import jwt from "jsonwebtoken";
import Employee from "../models/Employee.js";

export const employeeAuth = async(req, res, next) => {
    try {
        const header = req.headers.authorization;

        if (!header) {
            return res.status(401).json({ error: "Authorization header missing" });
        }

        const token = header.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const employee = await Employee.findById(decoded.id);
        if (!employee) {
            return res.status(403).json({ error: "Employee not found" });
        }

        req.employee = employee; // save employee info
        next();
    } catch (err) {
        console.log("Employee Auth Error:", err);
        res.status(401).json({ error: "Invalid or expired token" });
    }
};