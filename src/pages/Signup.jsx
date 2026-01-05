import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff ,Github } from 'lucide-react'
import { useState, useEffect} from 'react'
import { registerUser } from '../authSlice'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, NavLink } from 'react-router'
import { FcGoogle } from 'react-icons/fc'
import GoogleAuthButton from '../components/GoogleAuthButton';

// 1️. Zod schema
const signupSchema = z.object({
  firstName: z.string().min(3, 'Minimum character should be 3'),
  emailId: z.string().email('Invalid Email'),
  password: z.string().min(8, 'Password is too weak'),
})

function Signup() {
  const [showPassword, setShowPassword] = useState(false)
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {isAuthenticated,loading} = useSelector((state)=>state.auth);
  // 2️.React Hook Form setup
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(signupSchema),
  })

  useEffect(()=>{
    if(isAuthenticated){  //if user is authenticated redirect to homepage by /
      navigate("/");
    }
  }, [isAuthenticated, navigate]);
  // 3️. Submit handler
  const onSubmit = (data) => {
dispatch(registerUser(data)).unwrap()
  .then(() => {
    navigate("/verify-notice"); // ✅ yahi change
  })
  .catch(() => {});    //  backend API call here
  }
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="w-full max-w-sm bg-white shadow-lg rounded-3xl px-6 py-8">
        {/* Title */}
        <header className="fixed top-0 left-0 w-full flex justify-between items-center px-6 py-4 bg-white shadow">
          <h1 className="text-xl font-bold text-blue-600">AlgoVerse</h1>
        </header>
        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)}>

          {/* First Name */}
          <div className="mb-4">
            <label className="font-semibold text-sm text-gray-600 block">
              First Name
            </label>
            <input
              type="text"
              placeholder="John"
              className={`border text-black rounded-lg px-3 py-2 mt-1 text-sm w-full ${
                errors.firstName ? 'border-red-500' : 'border-black'
              }`}
              {...register('firstName')}
            />
            {errors.firstName && (
              <p className="text-red-500 text-xs mt-1">
                {errors.firstName.message}
              </p>
            )}
          </div>

          {/* Email */}
          <div className="mb-4">
            <label className="font-semibold text-sm text-gray-600 block">
              Email
            </label>
            <input
              type="email"
              placeholder="john@example.com"
              className={`border rounded-lg px-3 py-2 text-black mt-1 text-sm w-full ${
                errors.emailId ? 'border-red-500' : 'border-black'
              }`}
              {...register('emailId')}
            />
            {errors.emailId && (
              <p className="text-red-500 text-xs mt-1">
                {errors.emailId.message}
              </p>
            )}
          </div>

          {/* Password */}
          <div className="mb-6">
            <label className="font-semibold text-sm text-gray-600 block">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                className={`border text-black rounded-lg px-3 py-2 mt-1 text-sm w-full ${
                  errors.password ? 'border-red-500' : 'border-black'
                }`}
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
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
            className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold disabled:opacity-60"
          >
            {loading ? 'Signing Up...' : 'Sign Up'}
          </button>
        </form>
        {/* Divider */}
        <div className="flex items-center my-6">
          <span className="flex-1 border-b" />
          <span className="mx-3 text-xs text-gray-500 uppercaseconsider">or</span>
          <span className="flex-1 border-b" />
        </div>

        {/* OAuth */}
        <div className="space-y-3">
               <GoogleAuthButton type="user" isLoading={loading} />

          {/* <button className="flex items-center justify-center gap-3 w-full py-2 bg-white hover:bg-gray-200 text-gray-700 shadow rounded-lg">
            <Github />
            Sign up with Github
          </button> */}
        </div>

        {/* Footer */}
        <p className="text-center text-sm mt-6 text-black">
          Already have an account?{' '}
          <NavLink to="/login" className="text-blue-600 font-semibold">
            Login
          </NavLink>
        </p>
      </div>
    </div>
  )
}
export default Signup