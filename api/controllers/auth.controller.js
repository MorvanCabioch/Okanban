import { User, Role } from "../models/index.js";
import { StatusCodes } from "http-status-codes";
import argon2 from "argon2";
import jwt from "jsonwebtoken";
import "dotenv/config";

// Register user function 
// Name is unique and will return an error if the user name entered is not unique
// Using argon2 to hash pwd.
// New User role is set to user by default

export async function registerUser(req, res) {
    const hashedPassword = await argon2.hash(req.body.password);
    try {
        const userRole = await Role.findOne({
            where: {
                name: "user"
            }
        });
        const user = await User.create({ username: req.body.username, password: hashedPassword, role_id: userRole.id });
        res.status(StatusCodes.CREATED).json({ id: user.id, username: user.username });
    } catch (error) {
        if (error.name === "SequelizeUniqueConstraintError") {
            return res.status(StatusCodes.CONFLICT).json({ error: "Username already exists" });
        }
        res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ error: "Internal Server Error" });
    }

}

// LogIn function 
// Token generation for 1h period

export async function loginUser(req, res) {
    const user = await User.findOne({
        where: {
            username: req.body.username
        }
    })
    if(!user || !await argon2.verify(user.password, req.body.password)) {
        return res.status(StatusCodes.UNAUTHORIZED).json({ error: "Invalid username or password" });
    }
    const token = jwt.sign({user_id: user.id}, process.env.JWT_SECRET, {
        expiresIn: "1h"
    });
    /*if(!user || !argon2.verify(user.password, req.body.password)) {
        return res.status(StatusCodes.UNAUTHORIZED).json({ error: "Invalid username or password" });
    } else {
        res.status(StatusCodes.OK).json({message: "Connection successfull"});
    }*/
    res.status(StatusCodes.OK).json({ token });
}

// Function to get user inforamtion id, username & role
// Add an error if user info is empty

export async function getConnectedUser(req, res) {
    const user = await User.findByPk(req.user.user_id, {
        attributes: ["id", "username"],
        include: "role"
    });
    if(!user) {
        return res.status(StatusCodes.NOT_FOUND).json({ error: "User not found" });
    }
    res.status(StatusCodes.OK).json(user);

}