import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { CheckCircle, XCircle, Loader2 } from "lucide-react";

function VerifyEmail() {
  const navigate = useNavigate();

  // get token from URL
  const token = window.location.pathname.split("/").pop();

  const hasRun = useRef(false); // ✅ persists across renders

  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    // ✅ prevents double execution in StrictMode
    if (hasRun.current) return;
    hasRun.current = true;

    const verifyEmail = async () => {
      try {
        const res = await fetch(
          `http://localhost:3000/user/verify-email/${token}`,
          {
            method: "GET",
            credentials: "include",
          }
        );

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "Verification failed");
        }

        setSuccess(data.message || "Email verified successfully");
        setError("");
      } catch (err) {
        setError(err.message || "Invalid or expired verification link");
        setSuccess("");
      } finally {
        setLoading(false);
      }
    };

    verifyEmail();
  }, [token]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="w-full max-w-sm bg-white border border-gray-200 shadow-lg rounded-xl p-8 text-center">

        {/* Header */}
        <header className="fixed top-0 left-0 w-full flex justify-between items-center px-6 py-4 bg-white shadow">
          <h1 className="text-xl font-bold text-blue-600">AlgoVerse</h1>
        </header>

        {/* Loading */}
        {loading && (
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="animate-spin text-blue-600" size={36} />
            <p className="text-gray-700 font-medium">
              Verifying your email...
            </p>
          </div>
        )}

        {/* Success */}
        {!loading && success && (
          <div className="flex flex-col items-center gap-4">
            <CheckCircle className="text-green-600" size={48} />
            <h2 className="text-xl font-semibold text-gray-800">
              Email Verified 🎉
            </h2>
            <p className="text-sm text-gray-600">{success}</p>
            <button
              onClick={() => navigate("/login")}
              className="w-full mt-4 rounded-md bg-blue-600 py-2 text-white font-semibold
              hover:bg-blue-700 transition"
            >
              Go to Login
            </button>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="flex flex-col items-center gap-4">
            <XCircle className="text-red-600" size={48} />
            <h2 className="text-xl font-semibold text-gray-800">
              Verification Failed
            </h2>
            <p className="text-sm text-gray-600">{error}</p>
            <button
              onClick={() => navigate("/login")}
              className="w-full mt-4 rounded-md bg-gray-800 py-2 text-white font-semibold
              hover:bg-gray-900 transition"
            >
              Back to Login
            </button>
          </div>
        )}

      </div>
    </div>
  );
}

export default VerifyEmail;
