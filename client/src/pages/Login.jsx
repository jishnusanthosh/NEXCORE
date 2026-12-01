
import React from "react";
import { Link } from "react-router-dom";
import {
  Cpu,
  Mail,
  Lock,
  ArrowRight,
  Eye,
} from "lucide-react";

function Login() {
  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12 bg-[#080B12]">
      <div className="w-full max-w-md">

   
        <div className="text-center mb-8">
         
          <h1 className="text-3xl font-bold text-white">
            Welcome Back
          </h1>

          <p className="text-gray-400 mt-2 text-sm">
            Sign in to continue your gaming journey.
          </p>
        </div>
        <div className="bg-[#111827] border border-gray-800 rounded-2xl p-6 sm:p-8 shadow-xl">
          <form className="space-y-5">

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Email Address
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                />

                <input
                  type="email"
                  placeholder="you@example.com"
                  className="w-full h-12 pl-11 pr-4 rounded-lg bg-[#080B12] border border-gray-700 text-white placeholder:text-gray-600 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                />
              </div>
            </div>

     
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-gray-300">
                  Password
                </label>

                <Link
                  to="/forgot-password"
                  className="text-xs text-blue-500 hover:text-blue-400 transition-colors"
                >
                  Forgot Password?
                </Link>
              </div>

              <div className="relative">
                <Lock
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                />

                <input
                  type="password"
                  placeholder="Enter your password"
                  className="w-full h-12 pl-11 pr-12 rounded-lg bg-[#080B12] border border-gray-700 text-white placeholder:text-gray-600 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                />

                <Eye
                  size={18}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
                />
              </div>
            </div>

       
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="remember"
                className="w-4 h-4 accent-blue-500 cursor-pointer"
              />

              <label
                htmlFor="remember"
                className="text-sm text-gray-400 cursor-pointer"
              >
                Remember me
              </label>
            </div>

            <button
              type="button"
              className="w-full h-12 flex items-center justify-center gap-2 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-semibold transition-all duration-200"
            >
              Sign In
              <ArrowRight size={18} />
            </button>

          </form>

   
          <div className="mt-7 pt-6 border-t border-gray-800 text-center">
            <p className="text-sm text-gray-400">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="text-blue-500 hover:text-blue-400 font-semibold transition-colors"
              >
                Create Account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
