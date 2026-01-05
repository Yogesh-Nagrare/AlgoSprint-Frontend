// src/pages/VerifyNotice.jsx

const VerifyNotice = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-md text-center max-w-md">
        <h2 className="text-2xl font-bold mb-4 text-black">📧 Verify your Email</h2>

        <p className="text-gray-600 mb-6">
          We have sent a verification link to your email address.  
          Please check your inbox and verify your email to continue.
        </p>

        <a
          href="/login"
          className="inline-block bg-blue-600 text-white px-6 py-2 rounded"
        >
          Go to Login
        </a>
      </div>
    </div>
  );
};

export default VerifyNotice;
