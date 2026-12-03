
import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ShieldCheck, ArrowLeft, Mail, LoaderCircle } from "lucide-react";

const OTPVerification = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const email = location.state?.email || "";

  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  const handleVerify = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!email) {
      setError("Registration email not found. Please register again.");
      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      setError("Please enter a valid 6-digit OTP.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/auth/verify-email`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            otp,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "OTP verification failed");
      }

      localStorage.setItem("token", data.token);

      setSuccess("Your email has been verified successfully!");

      setTimeout(() => {
        navigate("/login", {
          state: {
            message: "Email verified successfully. You can now log in.",
          },
        });
      }, 1200);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center bg-[#080B12] px-4 py-12">
      <div className="w-full max-w-md">

        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
            <ShieldCheck size={32} className="text-blue-500" />
          </div>

          <h1 className="text-3xl font-bold text-white">
            Verify Your Email
          </h1>

          <p className="text-gray-400 text-sm mt-3">
            Enter the 6-digit verification code sent to
          </p>

          <div className="flex items-center justify-center gap-2 mt-2 text-blue-400">
            <Mail size={16} />
            <span className="text-sm break-all">{email}</span>
          </div>
        </div>

        <div className="bg-[#111827] border border-[#263244] rounded-2xl p-6 sm:p-8">

          <form onSubmit={handleVerify}>

            <label className="block text-sm font-medium text-gray-300 mb-3">
              Verification Code
            </label>

            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={otp}
              onChange={(e) => {
                setOtp(e.target.value.replace(/\D/g, ""));
                setError("");
              }}
              placeholder="000000"
              className="w-full bg-[#080B12] border border-[#263244] rounded-xl px-4 py-4 text-center text-2xl tracking-[0.6em] font-bold text-white placeholder:text-gray-600 focus:outline-none focus:border-blue-500 transition"
            />

            {error && (
              <p className="text-red-400 text-sm mt-3">
                {error}
              </p>
            )}

            {success && (
              <p className="text-green-400 text-sm mt-3">
                {success}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || otp.length !== 6}
              className="w-full mt-6 bg-blue-500 hover:bg-blue-600 disabled:bg-blue-500/50 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-xl transition flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <LoaderCircle size={19} className="animate-spin" />
                  Verifying...
                </>
              ) : (
                "Verify Email"
              )}
            </button>

          </form>

          <div className="border-t border-[#263244] mt-6 pt-5 text-center">
            <p className="text-sm text-gray-400">
              Didn't receive the code?
            </p>
            <p className="text-xs text-gray-500 mt-2">
              The OTP expires after 5 minutes. Resend functionality will be added next.
            </p>
          </div>

        </div>

        <Link
          to="/register"
          className="flex items-center justify-center gap-2 text-gray-400 hover:text-blue-400 text-sm mt-6 transition"
        >
          <ArrowLeft size={16} />
          Back to Registration
        </Link>

      </div>
    </div>
  );
};

export default OTPVerification;
