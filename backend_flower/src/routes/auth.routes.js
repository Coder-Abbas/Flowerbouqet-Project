import express from "express";
import { Register, login, logout, getMe } from "../controller/auth.controller.js";
import protect from "../middlewares/auth.middleware.js";
const router = express.Router();




router.post("/register", Register);
router.post("/login", login);

router.get("/me", protect, getMe);
router.post("/logout", logout);


export default router;