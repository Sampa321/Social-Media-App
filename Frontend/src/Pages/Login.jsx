import meettlyImage from "../assets/meetly-left-illustration.png"
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../Service/api";
import {
    Users,
    MessageCircle,
    Heart,
    HeartOff
} from "lucide-react";

export default function Login({ setUser }) {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false); 
    const [showPassword, setShowPassword] = useState(false);
    
    const navigate = useNavigate();

    // Login function
    async function loggedIn(e) {
        e.preventDefault();

        if (!email.trim() || !password) {
            alert("Please enter email and password!");
            return;
        }

        try {
            setLoading(true);

            const data = await apiRequest("/auth/login", {
                method: "POST",
                body: JSON.stringify({
                    email: email.trim(),
                    password
                })
            });

            if (data.success) {

                setUser(data.user);

                alert("Login successfully!");

                setEmail("");
                setPassword("");

                navigate("/");

            } else {
                alert(data.message || "Login failed!");
            }

        } catch (error) {

            console.log("Login error:", error);

            alert(error.message || "Unable to connect to server!");

        } finally {
            setLoading(false);
        }
    }

    return (

        <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2
        bg-gray-50 text-gray-900
        dark:bg-gray-950 dark:text-white
        transition-colors duration-300">

            {/* LEFT COLUMN */}

            <div className="relative flex flex-col justify-center items-center
            p-8 sm:p-10 lg:p-12 overflow-hidden
            bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700
            dark:from-gray-900 dark:via-indigo-950 dark:to-purple-950
            text-white transition-colors duration-300">

                {/* Background circles */}

                <div className="absolute w-72 h-72 bg-white/10
                rounded-full -top-20 -left-20"></div>

                <div className="absolute w-96 h-96 bg-white/10
                rounded-full -bottom-32 -right-20"></div>

                <div className="relative z-10 max-w-lg text-center">

                    {/* Welcome heading */}

                    <h1 className="text-3xl sm:text-4xl lg:text-5xl
                    font-extrabold mb-5">
                        Welcome to Meetly
                    </h1>

                    <p className="text-base sm:text-lg
                    text-blue-100 dark:text-gray-300
                    mb-8 leading-relaxed">
                        Connect with friends, share your memories,
                        discover new people and make every moment special.
                    </p>

                    {/* Illustration */}

                    <img
                        src={meettlyImage}
                        alt="Friends connecting on Meetly"
                        className="w-full max-w-2xl mx-auto"
                    />


                    {/* Features */}

                    <div className="grid grid-cols-3 gap-3 sm:gap-4 mt-10">

                        <div className="bg-white/15 dark:bg-white/10
                        backdrop-blur-md rounded-xl p-3 sm:p-4">

                            <Users
                                className="mx-auto mb-2"
                                size={27}
                            />

                            <p className="text-sm font-semibold">
                                Connect
                            </p>

                        </div>

                        <div className="bg-white/15 dark:bg-white/10
                        backdrop-blur-md rounded-xl p-3 sm:p-4">

                            <MessageCircle
                                className="mx-auto mb-2"
                                size={27}
                            />

                            <p className="text-sm font-semibold">
                                Chat
                            </p>

                        </div>

                        <div className="bg-white/15 dark:bg-white/10
                        backdrop-blur-md rounded-xl p-3 sm:p-4">

                            <Heart
                                className="mx-auto mb-2"
                                size={27}
                            />

                            <p className="text-sm font-semibold">
                                Share
                            </p>

                        </div>

                    </div>

                    <p className="mt-10 text-sm
                    text-blue-100 dark:text-gray-300">
                        Your people. Your moments. Your Meetly.
                    </p>

                </div>
            </div>


            {/* RIGHT COLUMN */}

            <div className="flex justify-center items-center
            px-5 sm:px-8 py-12
            bg-gray-50 dark:bg-gray-950
            transition-colors duration-300">

                <div className="w-full max-w-md">

                    {/* Login heading */}

                    <div className="text-center mb-8">

                        <div className="inline-flex items-center justify-center
                        w-16 h-16 rounded-2xl
                        bg-gradient-to-br from-blue-600 to-purple-600
                        text-white mb-5 shadow-lg">

                            <Users size={32} />

                        </div>

                        <h2 className="text-3xl sm:text-4xl font-bold
                        text-gray-900 dark:text-white">
                            Hello Again!
                        </h2>

                        <p className="text-gray-500 dark:text-gray-400 mt-3">
                            Welcome back! Please login to your account.
                        </p>

                    </div>


                    {/* Login form */}

                    <form
                        onSubmit={loggedIn}
                        className="bg-white dark:bg-gray-900
                        p-6 sm:p-8 rounded-2xl shadow-xl
                        border border-gray-200 dark:border-gray-800
                        space-y-5 transition-colors duration-300"
                    >

                        {/* Email */}

                        <div>

                            <label className="block text-sm font-semibold
                            text-gray-700 dark:text-gray-300 mb-2">
                                Email Address
                            </label>

                            <input
                                type="email"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="w-full px-4 py-3 rounded-xl
                                border border-gray-300 dark:border-gray-700
                                bg-gray-50 dark:bg-gray-800
                                text-gray-900 dark:text-white
                                placeholder-gray-400
                                outline-none focus:ring-2
                                focus:ring-blue-500
                                transition"
                            />

                        </div>


                        {/* Password */}
<div>
    <label className="block text-sm font-semibold
    text-gray-700 dark:text-gray-300 mb-2">
        Password
    </label>

    <div className="relative">
        <input
            type={showPassword ? "text" : "password"}
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full px-4 py-3 pr-12 rounded-xl
            border border-gray-300 dark:border-gray-700
            bg-gray-50 dark:bg-gray-800
            text-gray-900 dark:text-white
            placeholder-gray-400
            outline-none focus:ring-2
            focus:ring-blue-500
            transition"
        />

        <button
            type="button"
            onClick={() => setShowPassword(prev => !prev)}
            className="absolute right-4 top-1/2 -translate-y-1/2
            text-pink-500 hover:text-red-500 transition"
        >
            {showPassword ? (
                <HeartOff size={22} />
            ) : (
                <Heart size={22} fill="currentColor" />
            )}
        </button>
    </div>
</div>


                        {/* Login button */}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 rounded-xl
                            bg-gradient-to-r from-blue-600 to-purple-600
                            hover:from-blue-700 hover:to-purple-700
                            text-white font-bold shadow-lg
                            transition duration-300
                            disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            {loading ? "Logging in..." : "Login to Meetly"}
                        </button>


                        {/* Signup link */}

                        <p className="text-center text-sm
                        text-gray-500 dark:text-gray-400">

                            Don't have an account?{" "}

                            <Link
                                to="/signup"
                                className="text-blue-600 dark:text-blue-400
                                font-bold hover:underline"
                            >
                                Create Account
                            </Link>

                        </p>

                    </form>


                    {/* Footer */}

                    <p className="text-center text-xs
                    text-gray-400 dark:text-gray-500 mt-8">
                        © 2026 Meetly. Connect. Share. Belong.
                    </p>

                </div>

            </div>

        </div>
    );
}
