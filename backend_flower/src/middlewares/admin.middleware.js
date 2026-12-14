import User from "../models/User.models.js";

const adminMiddleware = async (req, res, next) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Please login first"
            });
        }

        const userId = req.user._id || req.user.id;

        const user = await User.findById(userId).select("_id role");

        if (!user || user.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Admin access denied"
            });
        }

        // Use the latest database user
        req.user = user;

        next();

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Admin authorization failed"
        });
    }
};

export default adminMiddleware;
