
import { useEffect, useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { Mail, ArrowRight, RefreshCw } from "lucide-react";
import { showSuccess, showError } from "../services/toastService";

const VerifyEmail = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const email = location.state?.email || "";

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(60);

  useEffect(() => {
    if (!email) {
      showError("Please register before verifying your email.");
      navigate("/register", { replace: true });
    }
  }, [email, navigate]);

  useEffect(() => {
    if (countdown <= 0) return;

    const timer = setTimeout(() => {
      setCountdown((previous) => previous - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown]);

  const handleOtpChange = (e) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 6);
    setOtp(value);
  };

  const handleVerify = async (e) => {
    e.preventDefault();

    if (otp.length !== 6) {
      showError("Please enter your 6-digit OTP.");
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

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.success) {
        throw new Error(data.message || "OTP verification failed.");
      }

      showSuccess(
        data.message || "Your NEXCORE account is ready. Please log in."
      );

      navigate("/login", { replace: true });
    } catch (error) {
      showError(error.message || "Unable to verify OTP.");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (countdown > 0 || resending) return;

    try {
      setResending(true);

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/auth/resend-otp`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email }),
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.success) {
        if (data.resendAvailableIn) {
          setCountdown(data.resendAvailableIn);
        }

        throw new Error(data.message || "Unable to resend OTP.");
      }

      setCountdown(data.resendAvailableIn || 60);
      setOtp("");

      showSuccess(data.message || "A new OTP has been sent to your email.");
    } catch (error) {
      showError(error.message || "Unable to resend OTP.");
    } finally {
      setResending(false);
    }
  };

  if (!email) {
    return null;
  }

  return (
    <div className="flex min-h-[85vh] items-center justify-center bg-[#080B12] px-4 py-12">
      <div className="w-full max-w-md">
        <div className="rounded-2xl border border-gray-800 bg-[#111827] p-6 text-center shadow-xl sm:p-8">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-blue-500/10">
            <Mail size={30} className="text-blue-500" />
          </div>

          <h1 className="text-2xl font-bold text-white">
            Verify Your Email
          </h1>

          <p className="mt-3 text-sm leading-6 text-gray-400">
            Your registration is almost complete! We've sent a verification
            code to:
          </p>

          <p className="mt-2 break-all font-semibold text-blue-400">
            {email}
          </p>

          <p className="mt-3 text-sm text-gray-400">
            Enter the 6-digit OTP to activate your NEXCORE account.
            The OTP expires in 5 minutes.
          </p>

          <form onSubmit={handleVerify} className="mt-8 space-y-5">
            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="Enter 6-digit OTP"
              value={otp}
              onChange={handleOtpChange}
              maxLength={6}
              className="h-14 w-full rounded-lg border border-gray-700 bg-[#080B12] text-center text-2xl font-bold tracking-[0.5em] text-white outline-none transition-all placeholder:text-sm placeholder:tracking-normal placeholder:text-gray-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            />

            <button
              type="submit"
              disabled={loading || otp.length !== 6}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-blue-500 font-semibold text-white transition-all hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Verifying..." : "Verify Email"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="mt-7 border-t border-gray-800 pt-6">
            <p className="text-sm text-gray-400">
              Didn't receive the OTP?
            </p>

            <button
              type="button"
              onClick={handleResendOTP}
              disabled={countdown > 0 || resending}
              className="mt-3 inline-flex items-center gap-2 font-semibold text-blue-500 transition-colors hover:text-blue-400 disabled:cursor-not-allowed disabled:text-gray-500"
            >
              <RefreshCw size={16} className={resending ? "animate-spin" : ""} />

              {resending
                ? "Sending OTP..."
                : countdown > 0
                  ? `Resend OTP in ${countdown}s`
                  : "Resend OTP"}
            </button>
          </div>

          <div className="mt-6">
            <Link
              to="/login"
              className="text-sm text-gray-400 transition-colors hover:text-blue-400"
            >
              Back to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerifyEmail;
