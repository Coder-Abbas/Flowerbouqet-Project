import jwt from "jsonwebtoken";
import User from "../models/User.models.js";


const isAdmin = async (req, res, next) => {
    const adminPage = req.baseUrl.toLowerCase() === "/admin";

    function sendError(status, message) {
        if (adminPage) {
            return res.redirect("/Admin/login.html");
        }
        return res.status(status).json({ success: false, message });
    }

    try {
        const token = req.cookies.token;

        if (!token) {
            return sendError(401, "Please login first");
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Use the same key that your GenToken.js puts inside the token
        const userId = decoded.id || decoded.userId || decoded._id;
        const user = await User.findById(userId);

        if (!user || user.role !== "admin") {
            return sendError(403, "Access denied. Admin only.");
        }

        req.user = user;
        next();
    } catch (error) {
        return sendError(401, "Invalid or expired token");
    }
};

export default isAdmin;