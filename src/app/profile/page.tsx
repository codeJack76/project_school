"use client"

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Sidebar from "../components/ui/sidebar";

export default function Profile() {
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    confirmPassword: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [updateType, setUpdateType] = useState<'username' | 'password' | 'both'>('username');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors: {[key: string]: string} = {};
    if (updateType === "username" || updateType === "both") {
      if (!formData.username.trim()) {
        newErrors.username = "Username is required";
      } else if (formData.username.length < 3) {
        newErrors.username = "Username must be at least 3 characters";
      }
    }
    if (updateType === "password" || updateType === "both") {
      if (!formData.password) {
        newErrors.password = "Password is required";
      } else if (formData.password.length < 6) {
        newErrors.password = "Password must be at least 6 characters";
      }
      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = "Passwords do not match";
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsLoading(true);
    try {
      const userId = 2; // Replace with actual user ID
      let payload: any = {};
      if (updateType === "username" || updateType === "both") {
        payload.username = formData.username;
      }
      if (updateType === "password" || updateType === "both") {
        payload.password = formData.password;
      }
      const response = await fetch(`/api/login/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error('Failed to update profile');
      setIsLoading(false);
      setIsSubmitted(true);
      setTimeout(() => {
        setIsSubmitted(false);
        setFormData({ username: "", password: "", confirmPassword: "" });
      }, 2000);
    } catch (error) {
      setIsLoading(false);
      setErrors({ submit: 'Failed to update profile. Please try again.' });
    }
  };

  const inputClass = "bg-gray-50 border-2 border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 block w-full p-3 transition-all duration-200";
  const errorInputClass = "bg-gray-50 border-2 border-red-500 text-gray-900 text-sm rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 block w-full p-3 transition-all duration-200";

  return (
    <div className="flex h-screen bg-white">
      <Sidebar />
      <div className="flex flex-col flex-1">
        <section className="bg-gray-600 sticky top-0 z-50 w-full shadow-md">
          <div className="max-w-screen-xl px-10 mx-auto w-full h-12">
            <div className="sm:rounded-lg">
              <div className="flex items-center justify-end py-2 px-2 space-x-2"></div>
            </div>
          </div>
        </section>
        <main className="flex-1 overflow-auto bg-gray-50 flex items-center justify-center p-4">
          <div className="flex gap-8 items-start w-full max-w-3xl">
            {/* Left: Selection */}
            <div className="flex flex-col gap-4 w-56 bg-white rounded-xl shadow p-6">
              <label className="font-semibold text-gray-700 mb-2">Update Options</label>
              <div>
                <input
                  type="radio"
                  id="username"
                  name="updateType"
                  value="username"
                  checked={updateType === 'username'}
                  onChange={() => setUpdateType('username')}
                  className="mr-2"
                />
                <label htmlFor="username">Change Username</label>
              </div>
              <div>
                <input
                  type="radio"
                  id="password"
                  name="updateType"
                  value="password"
                  checked={updateType === 'password'}
                  onChange={() => setUpdateType('password')}
                  className="mr-2"
                />
                <label htmlFor="password">Change Password</label>
              </div>
              <div>
                <input
                  type="radio"
                  id="both"
                  name="updateType"
                  value="both"
                  checked={updateType === 'both'}
                  onChange={() => setUpdateType('both')}
                  className="mr-2"
                />
                <label htmlFor="both">Both</label>
              </div>
            </div>
            {/* Right: Dynamic Form */}
            <motion.form
              onSubmit={handleSubmit}
              className="bg-white rounded-xl shadow-lg p-8 w-full max-w-md"
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <motion.h2
                className="text-2xl font-bold text-gray-800 mb-6 text-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                Profile Settings
              </motion.h2>
              <div className="space-y-4">
                {(updateType === 'username' || updateType === 'both') && (
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 }}
                  >
                    <label htmlFor="username" className="block mb-2 text-sm font-medium text-gray-700">
                      Username
                    </label>
                    <input
                      type="text"
                      id="username"
                      name="username"
                      value={formData.username}
                      onChange={handleChange}
                      className={errors.username ? errorInputClass : inputClass}
                      placeholder="Enter your username"
                      required
                    />
                    <AnimatePresence>
                      {errors.username && (
                        <motion.p
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="text-red-500 text-xs mt-1"
                        >
                          {errors.username}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </motion.div>
                )}
                {(updateType === 'password' || updateType === 'both') && (
                  <>
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.5 }}
                    >
                      <label htmlFor="password" className="block mb-2 text-sm font-medium text-gray-700">
                        New Password
                      </label>
                      <input
                        type="password"
                        id="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        className={errors.password ? errorInputClass : inputClass}
                        placeholder="Enter new password"
                        required
                      />
                      <AnimatePresence>
                        {errors.password && (
                          <motion.p
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="text-red-500 text-xs mt-1"
                          >
                            {errors.password}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </motion.div>
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.6 }}
                    >
                      <label htmlFor="confirmPassword" className="block mb-2 text-sm font-medium text-gray-700">
                        Confirm Password
                      </label>
                      <input
                        type="password"
                        id="confirmPassword"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        className={errors.confirmPassword ? errorInputClass : inputClass}
                        placeholder="Confirm new password"
                        required
                      />
                      <AnimatePresence>
                        {errors.confirmPassword && (
                          <motion.p
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="text-red-500 text-xs mt-1"
                          >
                            {errors.confirmPassword}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  </>
                )}
              </div>
              {/* Submit Error Display */}
              <AnimatePresence>
                {errors.submit && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-center"
                  >
                    {errors.submit}
                  </motion.div>
                )}
              </AnimatePresence>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                className="mt-6"
              >
                <motion.button
                  type="submit"
                  className={`w-full text-white font-medium rounded-lg text-sm px-5 py-3 text-center transition-all duration-200 ${
                    isLoading
                      ? 'bg-blue-400 cursor-not-allowed'
                      : 'bg-blue-600 hover:bg-blue-700 focus:ring-4 focus:ring-blue-300'
                  }`}
                  disabled={isLoading}
                  whileHover={!isLoading ? { scale: 1.02 } : {}}
                  whileTap={!isLoading ? { scale: 0.98 } : {}}
                >
                  {isLoading ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="w-5 h-5 border-2 border-white border-t-transparent rounded-full mx-auto"
                    />
                  ) : isSubmitted ? (
                    "Profile Updated!"
                  ) : (
                    "Update Profile"
                  )}
                </motion.button>
              </motion.div>
            </motion.form>
          </div>
        </main>
      </div>
      <AnimatePresence>
        {isSubmitted && (
          <motion.div
            initial={{ x: 300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 300, opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="fixed top-6 right-6 z-50 bg-green-100 border border-green-400 text-green-700 rounded-lg shadow-lg px-6 py-4"
          >
            Profile updated successfully! 🎉
          </motion.div>
        )}
      </AnimatePresence>
      {isLoading && (
        <div className="fixed inset-0 bg-black bg-opacity-30 z-50 flex items-center justify-center">
          <div className="w-16 h-16 border-4 border-gray-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}
    </div>
  );
}