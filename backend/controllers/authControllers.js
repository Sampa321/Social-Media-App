import validator from "validator"
import User from "../Models/User.js"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import { sendQuickMail } from "../utils/mail.js";

export async function signup(req, res) {
    try{
        let {name, email, password} = req.body;

         if(!name || !email || !password)
        {
            return res.status(401).json({success : false, message : "Name, Email and Password missing"})
        }

        name = name.trim();
        email = email.trim();
        password = password.trim();

        if(!name || !email || !password)
        {
            return res.status(400).json({success : false, message : "Name, Email and Password fields required"})
        }

        if(!validator.isEmail(email))
        {
            return res.status(400).json({success : false, message : "Enter correct email !"})
        }

        if(password.length  < 5)
        {
            return res.status(401).json({success : false, message : "Enter a Strong passwoed !!"})
        }


        const existingUser = await User.findOne({email});

        if(existingUser)
        {
            return res.status(409).json({success : false, message : "Email already registered!!"});
        }

        // Convert original password to hash string that hacker can't able the actual password
        let hashPassword = await bcrypt.hash(password, 10)


        // Create user
        let user = new User({
            name,
            email,
            password :hashPassword,
        });


        // save user
        await user.save();
        const msg = "Welcome to Our Website , "+ name + " !! Enjoy !!"
        await sendQuickMail("Welcome to Social Media App" , email , msg )
        return res.status(201).json({success : true, message : "Signup successful!!✅"});
    }
    catch(error)
    {
       return res.status(500).json({success : false, message : "Internal server error "+ error.message})
    }
}



export async function login(req, res) {
    try {
        let { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        email = email.trim().toLowerCase();
        password = password.trim();

        if (!validator.isEmail(email)) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid email"
            });
        }

        if (password.length < 5) {
            return res.status(400).json({
                success: false,
                message: "Invalid password"
            });
        }

        const foundUser = await User.findOne({ email });

        if (!foundUser) {
            return res.status(404).json({
                success: false,
                message: "User does not exist"
            });
        }

        const isSamePassword = await bcrypt.compare(
            password,
            foundUser.password
        );

        if (!isSamePassword) {
            return res.status(401).json({
                success: false,
                message: "Invalid credentials"
            });
        }

        const secret = process.env.SECRET;

        if (!secret) {
            throw new Error("JWT SECRET is missing");
        }

        const token = jwt.sign(
            { id: foundUser._id },
            secret,
            { expiresIn: "7d" }
        );

        const isProduction = process.env.NODE_ENV === "production";

        res.cookie("token", token, {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? "none" : "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: "/"
        });

        return res.status(200).json({
            success: true,
            message: "Login successful",
            user: {
                id: foundUser._id,
                name: foundUser.name,
                email: foundUser.email,
                image: foundUser.image
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Internal server error"
        });
    }
}



export async function logout(req, res) {
    try {
        const isProduction = process.env.NODE_ENV === "production";

        res.clearCookie("token", {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? "none" : "lax",
            path: "/"
        });

        return res.status(200).json({
            success: true,
            message: "Logout successful"
        });

    } catch (error) {
        console.error("Logout error:", error);

        return res.status(500).json({
            success: false,
            message: "Logout failed"
        });
    }
}