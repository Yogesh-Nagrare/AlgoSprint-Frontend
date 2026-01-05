import { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import Editor from '@monaco-editor/react';
import { useParams, NavLink } from 'react-router'; 
import { useDispatch, useSelector } from 'react-redux';
import { updateCode, setPersistedLanguage } from '../redux/editorSlice'; 
import axiosClient from "../utils/axiosClient";
import SubmissionHistory from "../components/SubmissionHistory";
import ChatAi from '../components/ChatAi';
import Editorial from '../components/Editorial';
import { 
    ChevronDown, 
    Play, 
    Send, 
    Code2, 
    FileText, 
    History, 
    Lightbulb, 
    MessageSquare, 
    Terminal,
    CheckCircle2,
    XCircle,
    Info
} from 'lucide-react'; // Using Lucide for a modern look

const langMap = {
    cpp: 'C++',
    java: 'Java',
    javascript: 'JavaScript'
};

const ProblemPage = () => {
    const dispatch = useDispatch();
    const { problemId } = useParams();

    const editorState = useSelector((state) => state.editor) || {};
    const userCode = editorState.userCode || {};
    const lastSelectedLanguage = editorState.lastSelectedLanguage || {};
    
    const [selectedTestCaseIndex, setSelectedTestCaseIndex] = useState(0);
    const [problem, setProblem] = useState(null);
    const [selectedLanguage, setSelectedLanguage] = useState(
        lastSelectedLanguage?.[problemId] || 'javascript' 
    );
    
    const [code, setCode] = useState('');
    const [loading, setLoading] = useState(false);
    const [runResult, setRunResult] = useState(null);
    const [submitResult, setSubmitResult] = useState(null);
    const [activeLeftTab, setActiveLeftTab] = useState('description');
    const [activeRightTab, setActiveRightTab] = useState('code');
    const editorRef = useRef(null);

    const { handleSubmit } = useForm();

    useEffect(() => {
        const fetchProblem = async () => {
            setLoading(true);
            try {
                const response = await axiosClient.get(`/problem/problemById/${problemId}`);
                setProblem(response.data);
                setLoading(false);
            } catch (error) {
                console.error('Error fetching problem:', error);
                setLoading(false);
            }
        };
        fetchProblem();
    }, [problemId]);

    useEffect(() => {
        if (problem) {
            const savedCode = userCode?.[problemId]?.[selectedLanguage];
            if (savedCode) {
                setCode(savedCode);
            } else {
                const defaultInitial = problem.startCode.find(
                    (sc) => sc.language === langMap[selectedLanguage]
                )?.initialCode;
                setCode(defaultInitial || '');
            }
        }
    }, [selectedLanguage, problem, problemId, userCode]);

    const handleEditorChange = (value) => {
        const newCode = value || '';
        setCode(newCode); 
        dispatch(updateCode({ problemId, language: selectedLanguage, code: newCode }));
    };

    const handleLanguageChange = (language) => {
        setSelectedLanguage(language);
        dispatch(setPersistedLanguage({ problemId, language }));
    };

    const handleEditorDidMount = (editor) => { editorRef.current = editor; };

    const handleRun = async () => {
        setLoading(true);
        setRunResult(null);
        setSelectedTestCaseIndex(0);
        try {
            const response = await axiosClient.post(`/submission/run/${problemId}`, { code, language: selectedLanguage });
            setRunResult(response.data);
            setLoading(false);
            setActiveRightTab('testcase');
        } catch (error) {
            setRunResult({ success: false, error: 'Internal server error' });
            setLoading(false);
            setActiveRightTab('testcase');
        }
    };

    const handleSubmitCode = async () => {
        setLoading(true);
        setSubmitResult(null);
        try {
            const response = await axiosClient.post(`/submission/submit/${problemId}`, { code, language: selectedLanguage });
            setSubmitResult(response.data);
            setLoading(false);
            setActiveRightTab('result');
        } catch (error) {
            setLoading(false);
            setActiveRightTab('result');
        }
    };

    const getDifficultyColor = (difficulty) => {
        switch (difficulty?.toLowerCase()) {
            case 'easy': return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
            case 'medium': return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
            case 'hard': return 'text-rose-500 bg-rose-500/10 border-rose-500/20';
            default: return 'text-gray-400 bg-gray-400/10 border-gray-400/20';
        }
    };

    if (loading && !problem) {
        return (
            <div className="flex flex-col justify-center items-center min-h-screen bg-[#0a0a0a]">
                <div className="w-16 h-16 border-4 border-orange-500/20 border-t-orange-500 rounded-full animate-spin mb-4"></div>
                <p className="text-gray-400 animate-pulse font-medium">Preparing your workspace...</p>
            </div>
        );
    }

    return (
        <div className="h-screen flex flex-col bg-[#0f0f0f] text-gray-200 overflow-hidden font-sans">
            {/* Top Navigation Bar */}
            <div className="flex items-center justify-between px-6 py-3 border-b border-white/5 bg-[#1a1a1a] shadow-xl z-20">
                <div className="flex items-center gap-3">
                    <NavLink to="/" className="flex items-center gap-2 text-gray-400 hover:text-white transition-all group">
                        <div className="p-1.5 rounded-md group-hover:bg-white/10">
                            <Code2 size={18} />
                        </div>
                        <span className="text-sm font-medium">Problems</span>
                    </NavLink>
                    <span className="text-gray-700">/</span>
                    <span className="font-semibold text-gray-100 tracking-tight">{problem?.title}</span>
                </div>
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1 px-2 py-1 rounded bg-white/5 text-[11px] text-gray-400 uppercase tracking-widest font-bold">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                        Server Online
                    </div>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 flex gap-3 p-3 overflow-hidden">
                
                {/* LEFT PANEL */}
                <div className="w-1/2 flex flex-col bg-[#1e1e1e] rounded-xl border border-white/10 overflow-hidden shadow-2xl">
                    <div className="flex items-center bg-[#252525] border-b border-white/5 px-2">
                        {[
                            { id: 'description', label: 'Description', icon: <FileText size={14}/> },
                            { id: 'editorial', label: 'Editorial', icon: <Lightbulb size={14}/> },
                            { id: 'solutions', label: 'Solutions', icon: <Info size={14}/> },
                            { id: 'submissions', label: 'History', icon: <History size={14}/> },
                            { id: 'chatAI', label: 'AI Help', icon: <MessageSquare size={14}/> }
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveLeftTab(tab.id)}
                                className={`flex items-center gap-2 px-5 py-3 text-[13px] font-medium transition-all relative ${
                                    activeLeftTab === tab.id ? 'text-orange-500 bg-white/5' : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
                                }`}
                            >
                                {tab.icon}
                                {tab.label}
                                {activeLeftTab === tab.id && (
                                    <div className="absolute bottom-0 left-0 w-full h-[2px] bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.6)]"></div>
                                )}
                            </button>
                        ))}
                    </div>

                    <div className="flex-1 overflow-y-auto p-8 custom-scrollbar scroll-smooth">
                        {problem && (
                            <div className="max-w-3xl mx-auto">
                                {activeLeftTab === 'description' && (
                                    <div className="animate-in fade-in slide-in-from-left-4 duration-500">
                                        <h1 className="text-3xl font-bold text-white mb-4 tracking-tight">{problem.title}</h1>
                                        <div className="flex items-center gap-3 mb-8">
                                            <span className={`px-4 py-1 rounded-full text-xs font-bold border ${getDifficultyColor(problem.difficulty)}`}>
                                                {problem.difficulty}
                                            </span>
                                            <span className="text-gray-500 text-xs flex items-center gap-1">
                                                <History size={12} /> 1.2k Submissions
                                            </span>
                                        </div>
                                        <div className="text-gray-300 leading-relaxed text-[16px] space-y-6 mb-12 font-normal">
                                            {problem.description.split('\n').map((para, i) => (
                                                <p key={i}>{para}</p>
                                            ))}
                                        </div>
                                        <div className="space-y-10">
                                            {problem.visibleTestCases.map((example, index) => (
                                                <div key={index} className="group">
                                                    <h3 className="text-gray-100 font-bold text-sm uppercase tracking-widest mb-3 flex items-center gap-2">
                                                        <span className="w-6 h-6 rounded bg-white/5 flex items-center justify-center text-[10px] text-orange-500 border border-white/10">0{index + 1}</span>
                                                        Example {index + 1}
                                                    </h3>
                                                    <div className="bg-[#141414] border border-white/5 p-5 rounded-xl font-mono text-[13px] leading-7 group-hover:border-white/10 transition-colors">
                                                        <div className="flex gap-4"><span className="text-orange-500/70 w-16 shrink-0">Input:</span> <span className="text-gray-200">{example.input}</span></div>
                                                        <div className="flex gap-4"><span className="text-emerald-500/70 w-16 shrink-0">Output:</span> <span className="text-gray-200">{example.output}</span></div>
                                                        <div className="flex gap-4"><span className="text-emerald-500/70 w-16 shrink-0">Expanation:</span> <span className="text-gray-200">{example.explanation}</span></div>

                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                {activeLeftTab === 'editorial' && <Editorial secureUrl={problem.secureUrl} thumbnailUrl={problem.thumbnailUrl} duration={problem.duration}/>}
                                {activeLeftTab === 'submissions' && <SubmissionHistory problemId={problemId} />}
                                {activeLeftTab === 'chatAI' && <ChatAi problem={problem} />}
                                {activeLeftTab === 'solutions' && (
                                     <div className="space-y-6 animate-in fade-in duration-500">
                                        {problem.referenceSolution?.map((sol, i) => (
                                            <div key={i} className="bg-[#141414] rounded-xl border border-white/10 overflow-hidden">
                                                <div className="bg-white/5 px-4 py-2 text-[11px] font-bold text-orange-400 uppercase tracking-widest flex justify-between items-center">
                                                    {sol.language}
                                                    <button className="hover:text-white transition-colors">Copy</button>
                                                </div>
                                                <pre className="p-5 text-[13px] font-mono text-gray-300 overflow-x-auto"><code>{sol.completeCode}</code></pre>
                                            </div>
                                        ))}
                                     </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* RIGHT PANEL (EDITOR) */}
                <div className="w-1/2 flex flex-col bg-[#1e1e1e] rounded-xl border border-white/10 overflow-hidden shadow-2xl">
                    <div className="flex items-center justify-between bg-[#252525] border-b border-white/5 px-4 h-12">
                        <div className="flex items-center gap-2">
                            <div className="dropdown relative group">
                                <label tabIndex={0} className="flex items-center gap-2 px-3 py-1.5 rounded-md hover:bg-white/5 text-gray-300 cursor-pointer transition-colors text-xs font-semibold">
                                    <Code2 size={14} className="text-orange-500"/>
                                    {langMap[selectedLanguage]} 
                                    <ChevronDown size={14} />
                                </label>
                                <ul tabIndex={0} className="dropdown-content absolute left-0 top-full mt-1 z-[100] menu p-1.5 shadow-2xl bg-[#2a2a2a] border border-white/10 rounded-lg w-44 backdrop-blur-xl">
                                    {['javascript', 'java', 'cpp'].map(lang => (
                                        <li key={lang}>
                                            <button 
                                                onClick={() => handleLanguageChange(lang)} 
                                                className={`w-full text-left px-3 py-2 rounded-md text-xs transition-colors ${selectedLanguage === lang ? 'bg-orange-500/10 text-orange-500' : 'hover:bg-white/5 text-gray-400'}`}
                                            >
                                                {langMap[lang]}
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                             <button className="p-1.5 text-gray-500 hover:text-white transition-colors"><Settings size={14}/></button>
                        </div>
                    </div>

                    <div className="flex-1 relative flex flex-col overflow-hidden bg-[#1e1e1e]">
                        {activeRightTab === 'code' ? (
                            <Editor
                                height="100%"
                                language={selectedLanguage === 'cpp' ? 'cpp' : selectedLanguage}
                                value={code}
                                onChange={handleEditorChange}
                                onMount={handleEditorDidMount}
                                theme="vs-dark"
                                options={{ 
                                    fontSize: 14, 
                                    minimap: { enabled: false }, 
                                    padding: { top: 20 },
                                    lineNumbersMinChars: 3,
                                    smoothScrolling: true,
                                    cursorSmoothCaretAnimation: "on",
                                    fontFamily: "'Fira Code', 'Cascadia Code', monospace"
                                }}
                            />
                        ) : (
                            <div className="flex-1 p-8 bg-[#141414] overflow-y-auto custom-scrollbar animate-in slide-in-from-right-4 duration-300">
                                <div className="flex justify-between items-center mb-8 border-b border-white/5 pb-4">
                                    <div className="flex items-center gap-2">
                                        <Terminal size={18} className="text-orange-500" />
                                        <h3 className="text-white font-bold tracking-tight">
                                            {activeRightTab === 'testcase' ? 'Execution Results' : 'Submission Summary'}
                                        </h3>
                                    </div>
                                    <button 
                                        onClick={() => setActiveRightTab('code')} 
                                        className="text-[11px] font-bold uppercase tracking-widest text-gray-500 hover:text-white bg-white/5 px-3 py-1.5 rounded-md transition-all"
                                    >
                                        Close Console
                                    </button>
                                </div>

                                {activeRightTab === 'testcase' && runResult && (
                                    <div className="space-y-6">
                                        <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-lg ${runResult.success ? 'text-emerald-400 bg-emerald-400/10 border border-emerald-400/20' : 'text-rose-500 bg-rose-500/10 border border-rose-500/20'}`}>
                                            {runResult.success ? <CheckCircle2 size={20}/> : <XCircle size={20}/>}
                                            {runResult.success ? 'Accepted' : 'Runtime Error'}
                                        </div>

                                        <div className="flex gap-3 mb-6 overflow-x-auto pb-2 custom-scrollbar">
                                            {runResult.testCases?.map((tc, index) => (
                                                <button
                                                    key={index}
                                                    onClick={() => setSelectedTestCaseIndex(index)}
                                                    className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-all border shrink-0 ${
                                                        selectedTestCaseIndex === index
                                                            ? 'bg-white/10 border-white/20 text-white shadow-lg'
                                                            : 'bg-transparent border-transparent text-gray-500 hover:text-gray-300 hover:bg-white/5'
                                                    }`}
                                                >
                                                    <span className={`inline-block w-2 h-2 rounded-full mr-2 ${tc.status_id === 3 ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-rose-500 shadow-[0_0_8px_#f43f5e]'}`}></span>
                                                    Case {index + 1}
                                                </button>
                                            ))}
                                        </div>

                                        {runResult.testCases?.[selectedTestCaseIndex] && (
                                            <div className="grid gap-4 animate-in fade-in zoom-in-95 duration-300">
                                                {[
                                                    { label: 'Input', value: runResult.testCases[selectedTestCaseIndex].stdin, color: 'text-gray-400' },
                                                    { label: 'Output', value: runResult.testCases[selectedTestCaseIndex].stdout || 'null', color: 'text-emerald-400' },
                                                    { label: 'Expected', value: runResult.testCases[selectedTestCaseIndex].expected_output, color: 'text-orange-400' }
                                                ].map((item, i) => (
                                                    <div key={i} className="space-y-2">
                                                        <div className={`text-[10px] font-bold uppercase tracking-[0.2em] ${item.color}`}>{item.label}</div>
                                                        <pre className="bg-[#1e1e1e] p-4 rounded-xl text-gray-200 border border-white/5 font-mono text-[13px] shadow-inner">{item.value}</pre>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}

                                {activeRightTab === 'result' && submitResult && (
                                    <div className={`p-8 rounded-2xl border transition-all ${submitResult.accepted ? 'bg-emerald-500/5 border-emerald-500/20 shadow-[0_0_40px_rgba(16,185,129,0.05)]' : 'bg-rose-500/5 border-rose-500/20 shadow-[0_0_40px_rgba(244,63,94,0.05)]'}`}>
                                        <div className={`text-3xl font-black mb-6 flex items-center gap-3 ${submitResult.accepted ? 'text-emerald-400' : 'text-rose-500'}`}>
                                            {submitResult.accepted ? <CheckCircle2 size={32}/> : <XCircle size={32}/>}
                                            {submitResult.accepted ? 'Accepted' : 'Wrong Answer'}
                                        </div>
                                        <div className="grid grid-cols-2 gap-8 text-sm">
                                            <div className="bg-white/5 p-4 rounded-xl">
                                                <div className="text-gray-500 text-[10px] font-bold uppercase mb-1">Runtime</div>
                                                <div className="text-white font-mono text-lg">{submitResult.runtime} <span className="text-xs text-gray-500">ms</span></div>
                                            </div>
                                            <div className="bg-white/5 p-4 rounded-xl">
                                                <div className="text-gray-500 text-[10px] font-bold uppercase mb-1">Memory</div>
                                                <div className="text-white font-mono text-lg">{submitResult.memory} <span className="text-xs text-gray-500">KB</span></div>
                                            </div>
                                            <div className="col-span-2 bg-white/5 p-4 rounded-xl border border-white/5">
                                                <div className="text-gray-500 text-[10px] font-bold uppercase mb-2">Progress</div>
                                                <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
                                                    <div 
                                                        className={`h-full transition-all duration-1000 ${submitResult.accepted ? 'bg-emerald-500' : 'bg-rose-500'}`}
                                                        style={{ width: `${(submitResult.passedTestCases / submitResult.totalTestCases) * 100}%` }}
                                                    ></div>
                                                </div>
                                                <div className="mt-2 text-white font-medium flex justify-between items-center">
                                                    <span>Test Cases Passed</span>
                                                    <span>{submitResult.passedTestCases} / {submitResult.totalTestCases}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="h-16 bg-[#252525] border-t border-white/5 flex items-center justify-between px-6">
                        <button 
                            onClick={() => setActiveLeftTab('chatAI')} 
                            className="flex items-center gap-2 text-xs font-bold text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 px-4 py-2 rounded-lg transition-all group"
                        >
                            <MessageSquare size={16} className="text-orange-500 group-hover:scale-110 transition-transform" />
                            AI Tutor
                        </button>
                        <div className="flex gap-3">
                            <button 
                                onClick={handleRun} 
                                disabled={loading} 
                                className="flex items-center gap-2 px-6 py-2 bg-[#3a3a3a] hover:bg-[#4a4a4a] text-white text-sm font-semibold rounded-lg transition-all disabled:opacity-50 active:scale-95"
                            >
                                <Play size={14} fill="currentColor" />
                                {loading ? 'Running...' : 'Run'}
                            </button>
                            <button 
                                onClick={handleSubmitCode} 
                                disabled={loading} 
                                className="flex items-center gap-2 px-6 py-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold rounded-lg transition-all shadow-[0_0_20px_rgba(249,115,22,0.3)] disabled:opacity-50 active:scale-95"
                            >
                                <Send size={14} />
                                {loading ? 'Submitting...' : 'Submit'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Global Style overrides for scrollbar and DaisyUI conflict */}
            <style jsx="true">{`
                .custom-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: #333; border-radius: 10px; }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #444; }
                .dropdown-content { visibility: hidden; opacity: 0; transform: translateY(-10px); transition: all 0.2s; }
                .dropdown:focus-within .dropdown-content { visibility: visible; opacity: 1; transform: translateY(0); }
            `}</style>
        </div>
    );
};

// Placeholder Settings icon since it's common in IDEs
const Settings = ({size}) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path><circle cx="12" cy="12" r="3"></circle></svg>
);

export default ProblemPage;