import User from "../models/User.models.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import GenerateToken from "../utils/GenToken.js";



const Register = async (req, res) =>{
    
    try{

        const {name, email, password} = req.body;
        if(!name || !email || !password){
            return res.status(400).json({ message: "Please provide all required inputs or data" });
        }

        const existingUser = await User.findOne({ email });
        if(existingUser){
            return res.status(400).json({ message: "User already exists" });
        }

        const HashedPassword = await bcrypt.hash(password, 10);

        const NewUser = await User.create({
            name,
            email,
            password: HashedPassword
        })

        res.status(201).json({ message: "User registered successfully", user: NewUser });


    }catch(error){
        console.error(error);
        res.status(500).json({ message: "Server error " + error.message });
    }
};



const login = async (req, res) => {
    try {

        // 1. Get login information
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        // 2. Find user
        const user = await User.findOne({ email }).select("+password");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // 3. Compare password
        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        if (user.role === "admin") {
            return res.status(403).json({
                success: false,
                message: "Admin accounts must use the admin panel"
            });
        }

        // 4. Generate JWT
        const token = GenerateToken(user._id);

        // 5. Set HTTP-only cookie
        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: "/"
        });

        // 6. Send response
        return res.status(200).json({
            success: true,
            message: "Login successful",
            data: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: error.message + " catch error in login"
        });

    }
};



const getMe = async (req, res) => {
    try {

        return res.status(200).json({
            success: true,
            data: req.user
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: error.message
        });

    }
};



const logout = async (req, res) => {

    res.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/"
    });

    return res.status(200).json({
        success: true,
        message: "Logged out successfully"
    });
};


export {Register, logout, login, getMe};