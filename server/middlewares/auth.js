import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async(req, res, next) => {
    let token = req.headers.authorization;

    try {
        if (token && token.startsWith("Bearer ")) {
            token = token.split(" ")[1];
        }

        const decode = jwt.verify(token, process.env.JWT_SECRET);
        const userId = decode.id;

        const user = await User.findById(userId);

        if (!user) {
            return res.json({ success: false, message: "Not Authorized, user not found" });
        }

        req.user = user;
        next();

    } catch (error) {
        return res.json({ success: false, message: "Not authorized, token failed" });
    }
};