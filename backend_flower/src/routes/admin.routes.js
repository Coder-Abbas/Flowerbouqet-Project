import User from "../models/User.models.js";
import isAdmin from "../middlewares/admin.middleware.js";
import express from "express";
const router = express.Router();
import { adminLogin, getMe, AdminLogout } from "../controller/admin.controller.js";
import AuthController from "../controller/auth.controller.js";


router.use(isAdmin);

router.post("/Login", isAdmin, adminLogin);
router.get("/Me", isAdmin, getMe);
router.post("/logout", isAdmin, AdminLogout)