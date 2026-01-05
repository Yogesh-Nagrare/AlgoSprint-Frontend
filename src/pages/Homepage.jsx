import { useEffect, useState, useMemo } from 'react';
import { NavLink, useNavigate } from 'react-router'; 
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Search, RotateCcw, Code, Database, Brain, Hash, Layout, CheckCircle2, Menu, X, TrendingUp, Award, Target, Zap, Clock, Calendar, Filter } from 'lucide-react';
import axiosClient from '../utils/axiosClient';
import { logoutUser } from '../authSlice';
import SolvedStats from '../components/SolvedStats';
import DailyChallengeCard from '../components/DailyChallengeCard';

// Helper to get Category Icons
const getCategoryIcon = (tag) => {
  const t = tag?.toLowerCase() || '';
  if (t.includes('array') || t.includes('string')) return <Code size={14} className="text-blue-400" />;
  if (t.includes('hash') || t.includes('sorting')) return <Hash size={14} className="text-purple-400" />;
  if (t.includes('dp') || t.includes('greedy')) return <Brain size={14} className="text-pink-400" />;
  if (t.includes('math')) return <Layout size={14} className="text-orange-400" />;
  return <Database size={14} className="text-emerald-400" />;
};

// Helper for Difficulty Badge Styles
const getDifficultyStyles = (difficulty) => {
  const d = difficulty?.toLowerCase();
  if (d === 'easy') return 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20';
  if (d === 'medium') return 'bg-orange-500/10 text-orange-500 border border-orange-500/20';
  if (d === 'hard') return 'bg-red-500/10 text-red-500 border border-red-500/20';
  return 'bg-gray-500/10 text-gray-500 border border-gray-500/20';
};

function Homepage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  
  const [problems, setProblems] = useState([]);
  const [solvedProblems, setSolvedProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [problemsPerPage] = useState(12);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState('default');

  const [filters, setFilters] = useState({
    difficulty: 'all',
    tag: 'all',
    status: 'all',
    search: '' 
  });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [probRes, solvedRes] = await Promise.all([
          axiosClient.get('/problem/getAllProblem'),
          user ? axiosClient.get('/problem/problemSolvedByUser') : Promise.resolve({ data: [] })
        ]);
        setProblems(probRes.data);
        setSolvedProblems(solvedRes.data);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const filteredProblems = useMemo(() => {
    let filtered = problems.filter(problem => {
      const isSolved = solvedProblems.some(sp => sp._id === problem._id);
      const difficultyMatch = filters.difficulty === 'all' || problem.difficulty.toLowerCase() === filters.difficulty.toLowerCase();
      const tagMatch = filters.tag === 'all' || 
                       (Array.isArray(problem.tags) 
                        ? problem.tags.some(t => t.toLowerCase() === filters.tag.toLowerCase())
                        : problem.tags?.toLowerCase() === filters.tag.toLowerCase());

      const searchMatch = problem.title.toLowerCase().includes(filters.search.toLowerCase());
      let statusMatch = true;
      if (filters.status === 'solved') statusMatch = isSolved;
      if (filters.status === 'unsolved') statusMatch = !isSolved;
      
      return difficultyMatch && tagMatch && statusMatch && searchMatch;
    });

    if (sortBy === 'title') {
      filtered.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === 'difficulty') {
      const diffOrder = { easy: 1, medium: 2, hard: 3 };
      filtered.sort((a, b) => diffOrder[a.difficulty.toLowerCase()] - diffOrder[b.difficulty.toLowerCase()]);
    }

    return filtered;
  }, [problems, solvedProblems, filters, sortBy]);

  const indexOfLastProblem = currentPage * problemsPerPage;
  const indexOfFirstProblem = indexOfLastProblem - problemsPerPage;
  const currentDisplayedProblems = filteredProblems.slice(indexOfFirstProblem, indexOfLastProblem);
  const totalPages = Math.ceil(filteredProblems.length / problemsPerPage);

  const tags = ["All", "Array", "String", "Hash Table", "DP", "Math", "Sorting", "Greedy"];

  const activeFiltersCount = [
    filters.difficulty !== 'all',
    filters.tag !== 'all',
    filters.status !== 'all',
    filters.search !== ''
  ].filter(Boolean).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#070707] via-[#0a0a0a] to-[#050505] text-gray-200 font-sans pb-20 selection:bg-orange-500/30">
      {/* Animated Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 -left-20 w-96 h-96 bg-orange-500/5 rounded-full blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-purple-500/5 rounded-full blur-[120px] animate-pulse" style={{animationDelay: '1s'}}></div>
      </div>

      {/* NAVBAR */}
      <nav className="bg-[#0c0c0c]/90 backdrop-blur-2xl border-b border-white/10 px-4 md:px-12 h-16 sticky top-0 z-50 flex items-center justify-between shadow-[0_10px_40px_rgba(0,0,0,0.5)]">
        <div className="flex items-center gap-10">
          <NavLink to="/" className="flex items-center gap-2 group">
            <div className="bg-gradient-to-br from-orange-400 via-orange-500 to-orange-600 p-1.5 rounded-xl text-black transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 shadow-[0_0_20px_rgba(249,115,22,0.5)]">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"/>
              </svg>
            </div>
            <span className="text-xl font-black text-white tracking-tighter italic">CODE<span className="text-orange-500">MASTER</span></span>
          </NavLink>

          <div className="hidden lg:flex items-center gap-8 ml-4">
            <NavLink to="/" className={({ isActive }) => `text-[10px] font-black uppercase tracking-[0.2em] transition-all hover:text-white relative group ${isActive ? 'text-orange-500' : 'text-gray-500'}`}>
              Problems
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-orange-500 group-hover:w-full transition-all duration-300"></span>
            </NavLink>
            <NavLink to="/contests" className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 hover:text-white transition-all relative group">
              Contests
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-orange-500 group-hover:w-full transition-all duration-300"></span>
            </NavLink>
            <NavLink to="/leaderboard" className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 hover:text-white transition-all relative group">
              Leaderboard
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-orange-500 group-hover:w-full transition-all duration-300"></span>
            </NavLink>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button className="hidden sm:flex px-5 py-2 rounded-full bg-gradient-to-r from-orange-500/10 to-orange-600/10 border border-orange-500/30 text-orange-500 text-[10px] font-black uppercase tracking-widest hover:bg-gradient-to-r hover:from-orange-500 hover:to-orange-600 hover:text-black transition-all duration-300">
            <Zap size={12} className="mr-1" /> Premium
          </button>

          {user ? (
            <div className="dropdown dropdown-end">
              <div tabIndex={0} role="button" className="group flex items-center gap-3 bg-white/5 border border-white/10 p-1 pr-3 rounded-full hover:bg-white/10 transition-all">
                <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-white/20 flex items-center justify-center bg-gradient-to-br from-orange-500/20 to-purple-500/20 group-hover:border-orange-500/50">
                  {user.profilePic ? (
                    <img src={user.profilePic} alt="profile" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-xs font-black text-orange-500">{user.firstName?.substring(0, 2).toUpperCase()}</span>
                  )}
                </div>
                <span className="text-xs font-bold text-gray-300 group-hover:text-white">{user.firstName}</span>
              </div>
              <ul tabIndex={0} className="mt-3 p-2 shadow-2xl menu dropdown-content bg-[#111] rounded-2xl w-52 border border-white/10 backdrop-blur-xl">
                {user.role === 'admin' && <li><button onClick={() => navigate('/admin')} className="hover:text-orange-500">Admin Panel</button></li>}
                <li><button onClick={() => navigate('/profile')}>Profile</button></li>
                <li><button onClick={() => dispatch(logoutUser())} className="text-red-400">Logout</button></li>
              </ul>
            </div>
          ) : (
            <button onClick={() => navigate('/login')} className="text-xs font-black uppercase tracking-widest text-gray-400 hover:text-orange-500">Sign In</button>
          )}
          {/* <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="lg:hidden p-2 hover:bg-white/5 rounded-xl transition-all">
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button> */}
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto p-4 md:p-10 relative z-10">
        
        {/* Stats and Top Section */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-4">
                <div className="flex items-center gap-3">
                    <CheckCircle2 size={20} className="text-emerald-400" />
                    <div><p className="text-2xl font-black text-white">{solvedProblems.length}</p><p className="text-[9px] font-bold text-emerald-400 uppercase">Solved</p></div>
                </div>
            </div>
            <div className="bg-blue-500/10 border border-blue-500/20 rounded-2xl p-4">
                <div className="flex items-center gap-3">
                    <Target size={20} className="text-blue-400" />
                    <div><p className="text-2xl font-black text-white">{problems.length}</p><p className="text-[9px] font-bold text-blue-400 uppercase">Total</p></div>
                </div>
            </div>
            <div className="bg-purple-500/10 border border-purple-500/20 rounded-2xl p-4">
                <div className="flex items-center gap-3">
                    <TrendingUp size={20} className="text-purple-400" />
                    <div><p className="text-2xl font-black text-white">{problems.length > 0 ? Math.round((solvedProblems.length / problems.length) * 100) : 0}%</p><p className="text-[9px] font-bold text-purple-400 uppercase">Progress</p></div>
                </div>
            </div>
            <div className="bg-orange-500/10 border border-orange-500/20 rounded-2xl p-4">
                <div className="flex items-center gap-3">
                    <Award size={20} className="text-orange-400" />
                    <div><p className="text-2xl font-black text-white">7</p><p className="text-[9px] font-bold text-orange-400 uppercase">Streak</p></div>
                </div>
            </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
          <DailyChallengeCard/>
          <SolvedStats problems={problems} solvedProblems={solvedProblems} />
        </div>

        {/* Filters and Problems */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3">
            <div className="bg-[#0f0f0f] border border-white/10 rounded-2xl p-4 mb-4 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <button onClick={() => setShowFilters(!showFilters)} className="lg:hidden flex items-center gap-2 px-4 py-2 bg-white/5 rounded-xl border border-white/10">
                        <Filter size={16} /><span className="text-xs font-bold">Filters</span>
                    </button>
                    <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-xs font-bold text-gray-300 outline-none">
                        <option value="default">Default Order</option>
                        <option value="title">Sort by Title</option>
                        <option value="difficulty">Sort by Difficulty</option>
                    </select>
                </div>
                <div className="text-xs text-gray-500 font-bold">Showing {indexOfFirstProblem + 1}-{Math.min(indexOfLastProblem, filteredProblems.length)} of {filteredProblems.length}</div>
            </div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-[#0f0f0f] rounded-2xl border border-white/10 overflow-hidden shadow-2xl">
              {loading ? (
                <div className="p-20 flex items-center justify-center"><div className="w-12 h-12 border-4 border-orange-500/20 border-t-orange-500 rounded-full animate-spin"></div></div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-white/[0.02] border-b border-white/10">
                        <th className="p-6 text-[10px] font-black uppercase text-gray-500 tracking-[0.2em] w-20 text-center">Status</th>
                        <th className="p-6 text-[10px] font-black uppercase text-gray-500 tracking-[0.2em]">Problem Title</th>
                        <th className="p-6 text-[10px] font-black uppercase text-gray-500 tracking-[0.2em] text-center hidden md:table-cell">Difficulty</th>
                        <th className="p-6 text-[10px] font-black uppercase text-gray-500 tracking-[0.2em] text-center hidden lg:table-cell">Category</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.03]">
                        {currentDisplayedProblems.map((problem, idx) => {
                          const isSolved = solvedProblems.some(sp => sp._id === problem._id);
                          return (
                            <tr key={problem._id} className="group cursor-pointer hover:bg-white/[0.02] transition-all" onClick={() => navigate(`/problem/${problem._id}`)}>
                              <td className="p-6 text-center">
                                {isSolved ? <CheckCircle2 size={18} className="text-emerald-500 mx-auto" /> : <div className="w-4 h-4 rounded-full border border-white/20 mx-auto"></div>}
                              </td>
                              <td className="p-6">
                                <span className="text-sm font-bold group-hover:text-orange-500 transition-colors">{problem.title}</span>
                              </td>
                              <td className="p-6 text-center hidden md:table-cell">
                                <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${getDifficultyStyles(problem.difficulty)}`}>{problem.difficulty}</span>
                              </td>
                              <td className="p-6 text-center hidden lg:table-cell">
                                <div className="flex items-center justify-center gap-2 text-gray-400">{getCategoryIcon(problem.tags?.[0])} <span className="text-[10px] font-bold">{problem.tags?.[0] || 'Logic'}</span></div>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              )}
              {/* Pagination */}
              <div className="p-6 border-t border-white/10 flex items-center justify-between bg-white/[0.01]">
                <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)} className="p-2 hover:bg-white/5 rounded-lg disabled:opacity-30"><ChevronLeft/></button>
                <div className="text-xs font-bold">Page {currentPage} of {totalPages}</div>
                <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)} className="p-2 hover:bg-white/5 rounded-lg disabled:opacity-30"><ChevronRight/></button>
              </div>
            </motion.div>
          </div>

          {/* SIDEBAR FILTERS */}
          <div className={`lg:col-span-1 ${showFilters ? 'block' : 'hidden lg:block'}`}>
            <div className="bg-[#0f0f0f] p-8 rounded-2xl border border-white/10 sticky top-24 space-y-8">
              <div className="flex items-center justify-between">
                <h3 className="text-[10px] font-black uppercase tracking-widest text-white flex items-center gap-2"><Filter size={14} className="text-orange-500"/> Filters</h3>
                <button onClick={() => setFilters({difficulty:'all', tag:'all', status:'all', search:''})} className="text-gray-500 hover:text-orange-500 transition-all"><RotateCcw size={14}/></button>
              </div>

              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={16}/>
                <input type="text" placeholder="Search..." value={filters.search} onChange={(e) => setFilters({...filters, search: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl py-2.5 pl-11 pr-4 text-xs focus:border-orange-500/50 outline-none" />
              </div>

              <div className="space-y-4">
                <p className="text-[9px] font-black text-gray-500 uppercase">Difficulty</p>
                <div className="flex flex-wrap gap-2">
                  {['all', 'easy', 'medium', 'hard'].map(d => (
                    <button key={d} onClick={() => setFilters({...filters, difficulty: d})} className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase border transition-all ${filters.difficulty === d ? 'bg-orange-500 border-orange-500 text-black' : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/20'}`}>{d}</button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <p className="text-[9px] font-black text-gray-500 uppercase">Status</p>
                <div className="flex flex-col gap-2">
                  {['all', 'solved', 'unsolved'].map(s => (
                    <button key={s} onClick={() => setFilters({...filters, status: s})} className={`text-left px-4 py-3 rounded-xl text-[10px] font-bold uppercase border transition-all ${filters.status === s ? 'bg-white/10 border-orange-500/50 text-orange-500' : 'bg-transparent border-white/5 text-gray-500 hover:bg-white/5'}`}>{s}</button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Homepage;