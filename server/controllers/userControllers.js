import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Chat from '../models/Chat.js';
import User from "../models/User.js";

// Generate Token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d'
    })
}


// register user
export const registerUser = async(req, res) => {
    const { name, email, password } = req.body;

    try {
        const userExist = await User.findOne({ email });

        if (userExist) {
            return res.json({ success: false, message: "User Already Exist" });
        }

        const user = await User.create({ name, email, password });

        const token = generateToken(user._id);
        return res.json({ success: true, token });

    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
}


// Login User
export const loginUser = async(req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email }); // ✅ FIXED

        if (user) {
            const isMatch = await bcrypt.compare(password, user.password);

            if (isMatch) {
                const token = generateToken(user._id);
                return res.json({
                    success: true,
                    token
                });
            }
        }

        return res.json({ success: false, message: "Invalid Email or Password" });

    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
}


// get user data
export const getUser = async(req, res) => {
    try {
        const user = req.user;
        return res.json({ success: true, user });

    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
}

//API to get Published Images
export const getPublishedImages = async(req, res) => {
    try {
        const publishedImageMessages = await Chat.aggregate([
            { $unwind: "$messages" },
            { $match: { "messages.isPublished": true, "messages.isImage": true } },
            { $project: { _id: 0, imageUrl: "$messages.content", userName: "$userName" } }
        ])
        res.json({ success: true, images: publishedImageMessages.reverse() });
    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
}