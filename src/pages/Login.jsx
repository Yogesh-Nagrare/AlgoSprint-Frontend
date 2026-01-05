import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, NavLink } from 'react-router'; 
import { loginUser } from "../authSlice";
import { useEffect, useState } from 'react';
import { Eye, EyeOff} from 'lucide-react'

const loginSchema = z.object({
  emailId: z.string().email("Invalid Email"),
  password: z.string().min(8, "Password is too weak") 
});

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, loading} = useSelector((state) => state.auth);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(loginSchema) }); // Using renamed schema

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  const onSubmit = (data) => {
    dispatch(loginUser(data));  //ye dispatch data authslice.js ke pss jayega
  };

  return (
<div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="w-full max-w-sm bg-white border border-gray-200 shadow-lg rounded-xl p-8">
        <header className="fixed top-0 left-0 w-full flex justify-between items-center px-6 py-4 bg-white shadow">
          <h1 className="text-xl font-bold text-blue-600">AlgoVerse</h1>
        </header>
        {/* Branding */}

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Email
            </label>
            <input
              type="email"
              placeholder="john@example.com"
              className={`mt-1 w-full text-black rounded-md border px-3 py-2 text-sm
                ${
                  errors.emailId
                    ? 'border-red-500'
                    : 'border-gray-300 focus:border-blue-500'
                }
                focus:outline-none focus:ring-2 focus:ring-blue-500`}
              {...register('emailId')}
            />
            {errors.emailId && (
              <p className="text-red-500 text-xs mt-1">
                {errors.emailId.message}
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Password
            </label>
            <div className="relative mt-1">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                className={`w-full rounded-md text-black border px-3 py-2 pr-10 text-sm
                  ${
                    errors.password
                      ? 'border-red-500'
                      : 'border-gray-300 focus:border-blue-500'
                  }
                  focus:outline-none focus:ring-2 focus:ring-blue-500`}
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && (
              <p className="text-red-500 text-xs mt-1">
                {errors.password.message}
              </p>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-blue-600 py-2 text-white font-semibold
            hover:bg-blue-700 transition disabled:opacity-60"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        {/* Footer */}
        <p className="text-center text-sm text-gray-600 mt-6">
          Don&apos;t have an account?{' '}
          <NavLink to="/signup" className="text-blue-600 font-medium hover:underline">
            Sign Up
          </NavLink>
        </p>
        <div className="flex justify-end">
          <NavLink
            to="/forgot-password"
            className="text-sm text-blue-600 hover:underline"
          >
            Forgot password?
          </NavLink>
        </div>
      </div>
    </div>

  );
}

export default Login;