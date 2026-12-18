import Joi from "joi";
import { checkBody } from "../utils/common.util.js";
import { StatusCodes } from "http-status-codes";
import jwt from "jsonwebtoken";
import "dotenv/config";
import { User } from "../models/index.js";


// Set registration requirements
// username : required / length 100 char max (1 character allowed)
// Password basic requirement min length 8 / required
// Use utils checkBody to manage error 400 

export function validateUserRegistration(req, res, next) {
    const userRegistrationSchema = Joi.object({
        username: Joi.string().max(100).required(),
        // @TODO Add regex to force complexity of pwd
        password: Joi.string().min(8).max(30).required()
    });
    checkBody(userRegistrationSchema, req.body, res, next);
}

// Validation of login
// Check username / pwd requirements
// Use utils checkBody to send error message

export function validateUserLogin(req, res, next) {
    const userLoginSchema = Joi.object({
        username: Joi.string().required(),
        password: Joi.string().required()
    });
    checkBody(userLoginSchema, req.body, res, next);
}

// Authenticate user actions 
// If auth not valid > unauthorized
// Extract token from authHeader
// use jwt to check token validity
// If token not valid > unauthorized

export function authenticate(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res
            .status(StatusCodes.UNAUTHORIZED)
            .json({ error: "Authorization token missing or invalid" });
    }
    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        return res
            .status(StatusCodes.UNAUTHORIZED)
            .json({ error: "Invalid or expired token" });
    }
}

// Use anonymous embodied req function to insert the required roles in the function
// If user null > error 404
// If user is admin or has required role > ok
// Else denying access

export function isAllowed(requiredRole) {
    return async (req, res, next) => {
        const user = await User.findByPk(req.user.user_id, {
            include: "role"
        });
        if(!user) {
            return res.status(StatusCodes.NOT_FOUND).json({ error: "User not found" });
        }
        if(user.role.name === "admin" || user.role.name === requiredRole) {
            return next();
        }
        return res.status(StatusCodes.FORBIDDEN).json({ error: "Access denied" });

        /* Alternate condition : if(user.role.name !== requiredRole) {
            return res.status(StatusCodes.FORBIDDEN).json({ error: "Access denied" });
        }
        next();*/
    }
}