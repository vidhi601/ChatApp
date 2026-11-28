
import { generateToken } from "../jwt/generateToken.js";
import user from "../models/user.js";
import bcrypt from "bcrypt";

export const signup = async (req, res) => {
    const { fullname, email, password, confirmPassword } = req.body;

    try {
        if (password !== confirmPassword) {
            return res.status(400).json({
                error: "Password do not match"
            });
        }

        const existinguser = await user.findOne({ email });

        if (existinguser) {
            return res.status(400).json({
                error: "User already exist"
            });
        }

        const hashPassword = await bcrypt.hash(password, 10);

        const newuser = new user({
            fullname,
            email,
            password: hashPassword,
        });

        await newuser.save();

        generateToken(newuser._id, res);

        return res.status(201).json({
            message: "User registered successfully"
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            error: "Something went wrong"
        });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const existinguser = await user.findOne({ email });

        if (!existinguser) {
            return res.status(400).json({
                error: "User not found"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            existinguser.password
        );

        if (!isMatch) {
            return res.status(400).json({
                error: "Invalid password"
            });
        }

        generateToken(existinguser._id, res);

        return res.status(200).json({
            message: "Login successful"
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            error: "Server error"
        });
    }
};

export const logout = async (req, res) => {
    try {
        const isProduction = process.env.NODE_ENV === "production";

        res.clearCookie("token", {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? "none" : "strict",
            path: "/"
        });

        return res.status(200).json({
            message: "Logout successful"
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            error: "Server error"
        });
    }
};

export const getProfile = async (req, res) => {
    return res.status(200).json({
        user: req.user,
    });
};

export const getUsers = async (req, res) => {
    try {
        const users = await user.find({
            _id: { $ne: req.user._id }
        }).select("-password");

        return res.status(200).json({ users });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            error: "Server error"
        });
    }
};
