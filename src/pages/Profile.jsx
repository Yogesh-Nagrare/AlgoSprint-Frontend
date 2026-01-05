import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router';
import { motion } from 'framer-motion';
import { User, Mail, Shield, Calendar, Code, ChevronLeft, ExternalLink } from 'lucide-react';
import axios from 'axios'; // Import standard axios for Cloudinary
import axiosClient from '../utils/axiosClient';
import SolvedStats from '../components/SolvedStats';
// Add these imports at the top
import { Camera, Loader2 } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { updateUserProfilePic } from '../authSlice'; // The one we just added


function Profile() {
  const { user } = useSelector((state) => state.auth);
    // console.log("Redux User Data:", user); 

  const navigate = useNavigate();
  const [solvedProblems, setSolvedProblems] = useState([]);
  const [allProblems, setAllProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const dispatch = useDispatch();
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        const [solvedRes, allRes] = await Promise.all([
          axiosClient.get('/problem/problemSolvedByUser'),
          axiosClient.get('/problem/getAllProblem')
        ]);
        setSolvedProblems(solvedRes.data);
        setAllProblems(allRes.data);
      } catch (error) {
        console.error("Error fetching profile data", error);
      } finally {
        setLoading(false);
      }
    };
    if (user) fetchProfileData();
  }, [user]);

  if (!user) return null;

const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
        setUploading(true);

        // 1. Backend se data fetch karein
        const sigRes = await axiosClient.get('/user/avatar-signature');
        console.log("Backend Response:", sigRes.data); // DEBUG LOG 1

        const { signature, timestamp, public_id, api_key, upload_url } = sigRes.data;

        // 2. FormData taiyar karein
        const formData = new FormData();
        formData.append('file', file);
        formData.append('api_key', api_key);
        formData.append('timestamp', timestamp);
        formData.append('signature', signature);
        formData.append('public_id', public_id);

        // DEBUG LOG 2: FormData values check karein
        console.log("Sending to Cloudinary:", {
            api_key,
            timestamp,
            public_id,
            signature
        });

        // 3. Cloudinary Upload (Standard Axios use karein)
        const uploadRes = await axios.post(upload_url, formData);
        console.log("Cloudinary Upload Success:", uploadRes.data);

        // 4. Metadata Save
        const saveRes = await axiosClient.post('/user/update-avatar', {
            cloudinaryPublicId: uploadRes.data.public_id,
            secureUrl: uploadRes.data.secure_url,
        });

        dispatch(updateUserProfilePic(saveRes.data.profilePic));
        alert("Profile picture updated!");

    } catch (err) {
        // IMPORTANT: Cloudinary detail mein batata hai error kyu aaya
        console.error("Error Status:", err.response?.status);
        console.error("Cloudinary Error Message:", err.response?.data?.error?.message); 
        console.log("Full Error Object:", err);
        alert(err.response?.data?.error?.message || "Upload failed");
    } finally {
        setUploading(false);
    }
};
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-gray-200 pb-20 selection:bg-orange-500/30">
      {/* Top Header */}
      <div className="max-w-7xl mx-auto px-6 pt-10">
        <button 
          onClick={() => navigate('/')}
          className="group flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] text-gray-500 hover:text-white transition-all mb-10"
        >
          <ChevronLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
          Back to Problems
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* LEFT COLUMN: USER INFO CARD */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-1 space-y-6"
          >
            <div className="bg-[#111] rounded-[2.5rem] border border-white/5 p-10 relative overflow-hidden shadow-2xl">
              {/* Profile Background Decor */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 blur-[50px] rounded-full -mr-16 -mt-16"></div>
              
              <div className="relative z-10 flex flex-col items-center text-center">
                {/* Avatar */}
                {/* <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-orange-500 to-yellow-500 p-1 mb-6 shadow-xl shadow-orange-500/20">
                  <div className="w-full h-full rounded-full bg-[#111] flex items-center justify-center text-3xl font-black text-white">
                    {user.firstName?.substring(0, 1)}{user.lastName?.substring(0, 1)}
                  </div>
                </div> */}
                <div className="relative group cursor-pointer">
                  <div className="w-24 h-24 rounded-full overflow-hidden bg-[#111] border-2 border-orange-500">
                      {uploading ? (
                        <div className="flex items-center justify-center h-full"><Loader2 className="animate-spin" /></div>
                      ) : (
                        // Is line ko dhundiye aur replace kijiye
                      <img 
                        src={user?.profilePic || `https://ui-avatars.com/api/?name=${user?.firstName}+${user?.lastName}&background=f97316&color=fff`} 
                        className="w-full h-full object-cover" 
                        alt="Profile"
                      />
                      )}
                  </div>
                  
                  {/* Hidden File Input */}
                  <label className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-full cursor-pointer">
                      <Camera size={20} />
                      <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
                  </label>
                </div>

                <h1 className="text-3xl font-black text-white tracking-tight mb-1">
                  {user.firstName} {user.lastName}
                </h1>
                <p className="text-orange-500 text-xs font-bold uppercase tracking-widest mb-8">
                  {user.role} Member
                </p>

                {/* Info List */}
                <div className="w-full space-y-4 text-left border-t border-white/5 pt-8">
                  <div className="flex items-center gap-4">
                    <div className="p-2 bg-white/5 rounded-lg text-gray-400"><Mail size={16} /></div>
                    <div className="flex flex-col">
                      <span className="text-[10px] uppercase font-black text-gray-600 tracking-widest">Email Address</span>
                      <span className="text-sm font-medium text-gray-300">{user.emailId}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="p-2 bg-white/5 rounded-lg text-gray-400"><Shield size={16} /></div>
                    <div className="flex flex-col">
                      <span className="text-[10px] uppercase font-black text-gray-600 tracking-widest">Account ID</span>
                      <span className="text-xs font-mono text-gray-400">{user._id}</span>
                    </div>
                  </div>
                </div>

                <button className="w-full mt-10 bg-white/5 hover:bg-white/10 border border-white/10 py-3 rounded-2xl text-xs font-bold transition-all">
                  Edit Profile
                </button>
              </div>
            </div>

            {/* QUICK STAT CARD */}
            <div className="bg-gradient-to-br from-orange-500/10 to-transparent border border-orange-500/10 rounded-[2rem] p-8">
                <div className="flex items-center gap-3 mb-2">
                   <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse"></div>
                   <span className="text-[10px] font-black uppercase tracking-widest text-orange-500">Global Rank</span>
                </div>
                <div className="text-4xl font-black text-white italic tracking-tighter">#12,402</div>
                <p className="text-gray-500 text-[10px] font-medium mt-2">Top 8.4% of all CodeMaster users</p>
            </div>
          </motion.div>

          {/* RIGHT COLUMN: STATS & ACTIVITY */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* STATS DASHBOARD */}
{/* STATS DASHBOARD */}
<motion.div 
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  className="bg-[#111] rounded-[2.5rem] border border-white/5 p-6 md:p-10 shadow-2xl overflow-visible"
>
  <div className="flex items-center justify-between mb-10">
    <div className="flex items-center gap-4">
      <div className="p-3 bg-orange-500/10 rounded-2xl text-orange-500">
        <Code size={20} />
      </div>
      <h2 className="text-xl font-bold text-white tracking-tight">Solving Proficiency</h2>
    </div>
  </div>
  
  {/* CHANGE: Changed md:grid-cols-2 to xl:flex-row for better space management */}
  <div className="flex flex-col xl:flex-row gap-10 items-start">
    
    {/* Solved Stats now gets more room */}
    <div className="w-full xl:flex-1 min-w-0">
      <SolvedStats problems={allProblems} solvedProblems={solvedProblems} />
    </div>
    
    {/* XP Cards column */}
    <div className="w-full xl:w-72 space-y-4 shrink-0">
       <div className="p-6 rounded-3xl bg-white/[0.02] border border-white/5">
          <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Total Submission Points</p>
          <p className="text-3xl font-black text-white">{solvedProblems.length * 10} <span className="text-orange-500 text-sm italic">XP</span></p>
       </div>
       <div className="p-6 rounded-3xl bg-white/[0.02] border border-white/5">
          <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Most Solved Category</p>
          <p className="text-xl font-bold text-white">Array & Hashing</p>
       </div>
    </div>
  </div>
</motion.div>

            {/* RECENT ACTIVITY LIST */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-[#111] rounded-[2.5rem] border border-white/5 p-10"
            >
               <h2 className="text-sm font-black text-white uppercase tracking-[0.2em] mb-8">Recently Solved</h2>
               <div className="space-y-4">
                  {loading ? (
                    [1,2,3].map(i => <div key={i} className="h-16 bg-white/5 rounded-2xl animate-pulse"></div>)
                  ) : solvedProblems.length > 0 ? (
                    solvedProblems.slice(0, 5).map((prob) => (
                      <div 
                        key={prob._id}
                        className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.05] transition-all group cursor-pointer"
                        onClick={() => navigate(`/problem/${prob._id}`)}
                      >
                         <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 group-hover:scale-110 transition-transform">
                               <Code size={18} />
                            </div>
                            <div>
                               <h4 className="text-sm font-bold text-gray-200">{prob.title}</h4>
                               <span className="text-[10px] text-gray-500 font-bold uppercase tracking-tighter">{prob.difficulty}</span>
                            </div>
                         </div>
                         <ExternalLink size={14} className="text-gray-700 group-hover:text-orange-500 transition-colors" />
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-10">
                       <p className="text-gray-500 text-sm">No problems solved yet. Start your journey!</p>
                       <button onClick={() => navigate('/')} className="mt-4 text-orange-500 text-xs font-bold">Browse Problems</button>
                    </div>
                  )}
               </div>
            </motion.div>

          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;