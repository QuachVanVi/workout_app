"use client";

import React, { useState, useContext } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Dumbbell, User, Lock, Eye, EyeOff } from "lucide-react";
import axios from "axios";
// CHECK THIS PATH: Verify where your context folder is!
// If this fails, try: "../../context/AuthContext"
import AuthContext from "../context/AuthContext"; 

export function AuthPage() {
  // We use 'as any' to stop TypeScript from complaining about the JS context
  const { login } = useContext(AuthContext) as any;

  // UI State
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  // Form Data
  const [formData, setFormData] = useState({
    username: "",
    password: ""
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // --- THE REAL LOGIC START ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); // Clear old errors

    try {
      if (isLogin) {
        // Log in directly
        await login(formData.username, formData.password);
      } else {
        // Register first
        await axios.post('http://localhost:8000/auth', {
          username: formData.username,
          password: formData.password,
        });
        // Then log in automatically
        await login(formData.username, formData.password);
      }
    } catch (err: any) {
      console.error("Auth failed:", err);
      setError("Authentication failed. Please check your credentials.");
    }
  };
  // --- THE REAL LOGIC END ---

  return (
    <div className="relative w-full h-full min-h-screen overflow-hidden bg-black text-white">
      {/* Background Images & Animation */}
      <div className="absolute inset-0">
        <motion.div
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.3 }}
          transition={{ duration: 1.5 }}
        >
          <img
            src="https://images.unsplash.com/photo-1603665409265-bdc00027c217?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxneW0lMjB3b3Jrb3V0JTIwZGFya3xlbnwxfHx8fDE3NjgwNjk4Mzh8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
            alt="Gym background"
            className="w-full h-full object-cover"
          />
        </motion.div>
        <div className="absolute inset-0 bg-linear-to-br from-black/80 via-gray-900/80 to-black/80" />
        
        {/* Animated Blobs */}
        <motion.div
          className="absolute top-20 left-20 w-72 h-72 bg-orange-500/10 rounded-full blur-3xl"
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute bottom-20 right-20 w-96 h-96 bg-red-600/10 rounded-full blur-3xl"
          animate={{ scale: [1.2, 1, 1.2], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        />
      </div>

      {/* Main Content */}
      <div className="relative z-10 w-full min-h-screen flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="w-full max-w-md"
        >
          {/* Logo */}
          <motion.div 
            className="flex items-center justify-center mb-8"
            initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="flex items-center gap-3">
              <motion.div animate={{ rotate: [0, 360] }} transition={{ duration: 20, repeat: Infinity, ease: "linear" }}>
                <Dumbbell className="w-10 h-10 text-orange-500" />
              </motion.div>
              <h1 className="text-4xl font-bold text-white">FIT<span className="text-orange-500">ZONE</span></h1>
            </div>
          </motion.div>

          {/* Card */}
          <motion.div 
            className="bg-gray-900/50 backdrop-blur-xl rounded-2xl p-8 shadow-2xl border border-gray-800"
            initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, delay: 0.3 }}
          >
            {/* Toggle Buttons */}
            <div className="flex gap-2 mb-8 bg-black/30 rounded-lg p-1">
              <button onClick={() => setIsLogin(true)} className={`flex-1 py-3 rounded-md transition-all ${isLogin ? "bg-orange-500 text-white" : "text-gray-400"}`}>Login</button>
              <button onClick={() => setIsLogin(false)} className={`flex-1 py-3 rounded-md transition-all ${!isLogin ? "bg-orange-500 text-white" : "text-gray-400"}`}>Register</button>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded text-red-200 text-sm text-center">
                {error}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm text-gray-300 mb-2">Username</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    className="w-full bg-black/30 border border-gray-700 rounded-lg pl-11 pr-4 py-3 text-white focus:border-orange-500 focus:outline-none transition-all"
                    placeholder="Enter username"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-2">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full bg-black/30 border border-gray-700 rounded-lg pl-11 pr-11 py-3 text-white focus:border-orange-500 focus:outline-none transition-all"
                    placeholder="Enter password"
                    required
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white">
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                className="w-full bg-linear-to-r from-orange-500 to-red-600 text-white py-3 rounded-lg font-semibold shadow-lg hover:shadow-orange-500/50 transition-all"
              >
                {isLogin ? "Sign In" : "Create Account"}
              </motion.button>
            </form>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}