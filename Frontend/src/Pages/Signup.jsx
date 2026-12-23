
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { HeartOff, Heart } from "lucide-react";


export default function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const navigate = useNavigate();

  async function register(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setError("Please fill all fields.");
      return;
    }

    if (password.length < 5) {
      setError("Password must contain at least 5 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

    if (!BACKEND_URL) {
      setError("Backend URL is not configured.");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch(`${BACKEND_URL}/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password
        })
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.message || "Signup failed.");
        return;
      }

      setSuccess("Account created successfully!");

      setTimeout(() => navigate("/login"), 1500);

    } catch (err) {
      setError("Unable to connect to server.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white dark:bg-gray-950">

      {/* LEFT SIDE */}
      <div className="hidden lg:flex flex-col justify-center items-center
                      relative overflow-hidden px-12 py-16
                      bg-gradient-to-br from-indigo-700 via-purple-700 to-pink-600
                      text-white">

        <div className="absolute w-80 h-80 bg-white/10 rounded-full -top-24 -left-20" />
        <div className="absolute w-96 h-96 bg-white/10 rounded-full -bottom-32 -right-20" />

        <div className="relative z-10 max-w-lg text-center">

          <div className="w-20 h-20 rounded-3xl bg-white/20
                          flex items-center justify-center
                          text-4xl font-bold mx-auto mb-8
                          border border-white/30">
            S
          </div>

          <h1 className="text-5xl font-extrabold mb-6">
            SocialConnect
          </h1>

          <h2 className="text-3xl font-bold leading-snug mb-5">
            Connect. Share. Explore.
          </h2>

          <p className="text-lg text-white/80 leading-relaxed">
            Join our community and connect with people around the world.
            Share your moments, discover new experiences and build
            meaningful connections.
          </p>

          <div className="mt-12 flex justify-center gap-4">
            <div className="bg-white/15 backdrop-blur-md rounded-2xl p-5">
              <div className="text-3xl mb-2">👥</div>
              <p className="font-semibold">Connect</p>
            </div>

            <div className="bg-white/15 backdrop-blur-md rounded-2xl p-5">
              <div className="text-3xl mb-2">📸</div>
              <p className="font-semibold">Share</p>
            </div>

            <div className="bg-white/15 backdrop-blur-md rounded-2xl p-5">
              <div className="text-3xl mb-2">🌍</div>
              <p className="font-semibold">Explore</p>
            </div>
          </div>

        </div>

        <p className="absolute bottom-6 text-sm text-white/70">
          © 2026 SocialConnect. All rights reserved.
        </p>
      </div>

      {/* RIGHT SIDE */}
      <div className="flex justify-center items-center px-5 py-10 sm:px-10">

        <div className="w-full max-w-md">

          {/* Mobile branding */}
          <div className="lg:hidden text-center mb-8">
            <div className="w-14 h-14 rounded-2xl mx-auto mb-3
                            bg-gradient-to-r from-indigo-600 to-purple-600
                            flex items-center justify-center text-white
                            text-2xl font-bold">
              S
            </div>

            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              SocialConnect
            </h1>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
              Create Account
            </h2>

            <p className="text-gray-500 dark:text-gray-400 mt-2">
              Enter your details to get started.
            </p>
          </div>

          <form onSubmit={register} className="space-y-5">

            <div>
              <label className="block text-sm font-semibold mb-2
                                text-gray-700 dark:text-gray-300">
                Full Name
              </label>

              <input
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={e => setName(e.target.value)}
                autoComplete="name"
                className="w-full px-4 py-3 rounded-xl border
                           border-gray-300 dark:border-gray-700
                           bg-gray-50 dark:bg-gray-900
                           text-gray-900 dark:text-white outline-none
                           focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2
                                text-gray-700 dark:text-gray-300">
                Email Address
              </label>

              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                autoComplete="email"
                className="w-full px-4 py-3 rounded-xl border
                           border-gray-300 dark:border-gray-700
                           bg-gray-50 dark:bg-gray-900
                           text-gray-900 dark:text-white outline-none
                           focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            
{/* Password */}
<div>
  <label className="block text-sm font-semibold mb-2
                    text-gray-700 dark:text-gray-300">
    Password
  </label>

  <div className="relative">
    <input
      type={showPassword ? "text" : "password"}
      placeholder="Create a password"
      value={password}
      onChange={e => setPassword(e.target.value)}
      required
      autoComplete="new-password"
      className="w-full px-4 py-3 pr-12 rounded-xl border
                 border-gray-300 dark:border-gray-700
                 bg-gray-50 dark:bg-gray-900
                 text-gray-900 dark:text-white outline-none
                 focus:ring-2 focus:ring-indigo-500"
    />

    <button
      type="button"
      onClick={() => setShowPassword(!showPassword)}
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

  <p className="text-xs text-gray-500 mt-2">
    Minimum 5 characters.
  </p>
</div>

{/* Confirm Password */}
<div>
  <label className="block text-sm font-semibold mb-2
                    text-gray-700 dark:text-gray-300">
    Confirm Password
  </label>

  <div className="relative">
    <input
      type={showPassword ? "text" : "password"}
      placeholder="Confirm your password"
      value={confirmPassword}
      onChange={e => setConfirmPassword(e.target.value)}
      autoComplete="new-password"
      className="w-full px-4 py-3 pr-12 rounded-xl border
                 border-gray-300 dark:border-gray-700
                 bg-gray-50 dark:bg-gray-900
                 text-gray-900 dark:text-white outline-none
                 focus:ring-2 focus:ring-indigo-500"
    />

    <button
      type="button"
      onClick={() => setShowPassword(!showPassword)}
      className="absolute right-4 top-1/2 -translate-y-1/2
                 text-pink-500 hover:text-pink-700 hover:scale-110 active:scale-90 transition"
      aria-label={showPassword ? "Hide password" : "Show password"}
    >
      {showPassword ? (
  <HeartOff
    size={22}
  />
) : (
  <Heart
    size={22}
    fill="currentColor"
  />
)}
    </button>
  </div>
</div>

            {error && (
              <p className="text-sm text-red-600 bg-red-50
                            dark:bg-red-950 dark:text-red-300 p-3 rounded-lg">
                {error}
              </p>
            )}

            {success && (
              <p className="text-sm text-green-600 bg-green-50
                            dark:bg-green-950 dark:text-green-300 p-3 rounded-lg">
                {success}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl text-white font-semibold
                         bg-gradient-to-r from-indigo-600 to-purple-600
                         hover:from-indigo-700 hover:to-purple-700
                         shadow-lg transition-all active:scale-[0.98]
                         disabled:opacity-60"
            >
              {loading ? "Creating Account..." : "Create Account →"}
            </button>

          </form>

          <p className="text-center text-sm mt-7 text-gray-600 dark:text-gray-400">
            Already have an account?{" "}
            <Link to="/login"
              className="font-bold text-indigo-600 hover:underline">
              Login
            </Link>
          </p>

        </div>
      </div>
    </div>
  );
}
