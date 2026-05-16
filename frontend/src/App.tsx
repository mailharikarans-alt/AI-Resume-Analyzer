import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  UploadCloud, 
  FileText, 
  Briefcase, 
  CheckCircle, 
  AlertTriangle, 
  Zap, 
  BarChart3,
  Loader2,
  ChevronRight
} from 'lucide-react';
import axios from 'axios';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

// Interfaces
interface AnalysisResult {
  matchScore: number;
  strengthScore: number;
  skillsGap: string[];
  atsSuggestions: string[];
  matchedSkills: string[];
  summary: string;
}

function App() {
  const [file, setFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf']
    },
    maxFiles: 1
  });

  const handleAnalyze = async () => {
    if (!file || !jobDescription) {
      setError('Please provide both a resume PDF and a job description.');
      return;
    }

    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append('resume', file);
    formData.append('jobDescription', jobDescription);

    try {
      // Connect to backend
      const response = await axios.post('http://localhost:5000/api/analyze', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setResult(response.data);
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || 'Failed to analyze resume. Make sure the backend is running and API key is set.');
    } finally {
      setLoading(false);
    }
  };

  const CircularProgress = ({ value, label, color }: { value: number, label: string, color: string }) => (
    <div className="flex flex-col items-center justify-center p-6 glass-panel">
      <div className="relative w-32 h-32 flex items-center justify-center">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="8"
          />
          <motion.circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            initial={{ strokeDasharray: "0 300" }}
            animate={{ strokeDasharray: `${(value / 100) * 283} 300` }}
            transition={{ duration: 1.5, ease: "easeOut" }}
          />
        </svg>
        <div className="absolute flex flex-col items-center justify-center">
          <span className="text-3xl font-bold">{value}%</span>
        </div>
      </div>
      <span className="mt-4 text-slate-300 font-medium">{label}</span>
    </div>
  );

  return (
    <div className="min-h-screen p-6 md:p-12 font-sans relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary-600/20 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600/20 blur-[120px] rounded-full" />
      </div>

      <div className="max-w-6xl mx-auto space-y-12">
        
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-4"
        >
          <div className="inline-flex items-center justify-center p-3 bg-primary-500/10 rounded-2xl mb-4 border border-primary-500/20">
            <Zap className="w-8 h-8 text-primary-400 mr-2" />
            <h1 className="text-3xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-400 to-blue-400 tracking-tight">
              AI Resume Analyzer
            </h1>
          </div>
          <p className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto">
            Upload your resume, paste the job description, and let our AI optimize your profile for ATS success.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Input Section */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card p-8 flex flex-col space-y-8"
          >
            {/* Resume Upload */}
            <div className="space-y-4">
              <div className="flex items-center text-lg font-medium text-slate-200">
                <FileText className="w-5 h-5 mr-2 text-primary-400" />
                Step 1: Upload Resume (PDF)
              </div>
              <div 
                {...getRootProps()} 
                className={cn(
                  "border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-200 flex flex-col items-center justify-center min-h-[160px]",
                  isDragActive ? "border-primary-400 bg-primary-400/10" : "border-slate-600 hover:border-primary-400/50 hover:bg-slate-800/30",
                  file ? "bg-slate-800/50 border-primary-500/50" : ""
                )}
              >
                <input {...getInputProps()} />
                <UploadCloud className={cn("w-12 h-12 mb-4", file ? "text-primary-400" : "text-slate-400")} />
                {file ? (
                  <p className="text-slate-200 font-medium">{file.name}</p>
                ) : (
                  <div className="text-slate-400">
                    <p className="font-medium text-slate-300">Drag & drop your PDF here</p>
                    <p className="text-sm mt-1">or click to browse files</p>
                  </div>
                )}
              </div>
            </div>

            {/* Job Description */}
            <div className="space-y-4 flex-grow flex flex-col">
              <div className="flex items-center text-lg font-medium text-slate-200">
                <Briefcase className="w-5 h-5 mr-2 text-primary-400" />
                Step 2: Paste Job Description
              </div>
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the target job description here..."
                className="glass-input flex-grow min-h-[200px] resize-none"
              />
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/50 text-red-200 px-4 py-3 rounded-xl flex items-start">
                <AlertTriangle className="w-5 h-5 mr-2 shrink-0 mt-0.5 text-red-400" />
                <p className="text-sm">{error}</p>
              </div>
            )}

            <button
              onClick={handleAnalyze}
              disabled={loading || !file || !jobDescription}
              className="btn-primary flex items-center justify-center w-full text-lg"
            >
              {loading ? (
                <>
                  <Loader2 className="w-6 h-6 mr-2 animate-spin" />
                  Analyzing with AI...
                </>
              ) : (
                <>
                  <BarChart3 className="w-6 h-6 mr-2" />
                  Generate Analysis
                </>
              )}
            </button>
          </motion.div>

          {/* Results Section */}
          <div className="glass-card p-8 flex flex-col overflow-hidden relative min-h-[600px]">
            <AnimatePresence mode="wait">
              {!result && !loading && (
                <motion.div 
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex-grow flex flex-col items-center justify-center text-slate-400 text-center space-y-4 p-8"
                >
                  <div className="w-24 h-24 bg-slate-800/50 rounded-full flex items-center justify-center mb-4">
                    <BarChart3 className="w-12 h-12 text-slate-600" />
                  </div>
                  <h3 className="text-xl font-medium text-slate-300">Awaiting Input</h3>
                  <p className="max-w-xs">Upload a resume and paste a job description to see your comprehensive AI analysis.</p>
                </motion.div>
              )}

              {loading && (
                <motion.div 
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex-grow flex flex-col items-center justify-center space-y-6"
                >
                  <div className="relative">
                    <div className="w-24 h-24 border-4 border-primary-500/20 rounded-full"></div>
                    <div className="w-24 h-24 border-4 border-primary-500 border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
                    <Zap className="w-8 h-8 text-primary-400 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 animate-pulse" />
                  </div>
                  <h3 className="text-xl font-medium text-slate-200">AI is reading your resume...</h3>
                  <p className="text-slate-400 text-sm">Comparing against job requirements</p>
                </motion.div>
              )}

              {result && !loading && (
                <motion.div 
                  key="result"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col space-y-8 h-full overflow-y-auto pr-2"
                >
                  {/* Scores */}
                  <div className="grid grid-cols-2 gap-4">
                    <CircularProgress value={result.matchScore} label="Job Match Score" color="#3b82f6" />
                    <CircularProgress value={result.strengthScore} label="Resume Strength" color="#8b5cf6" />
                  </div>

                  {/* Summary */}
                  <div className="glass-panel p-6 space-y-3">
                    <h3 className="text-lg font-medium text-slate-200 flex items-center">
                      <Zap className="w-5 h-5 mr-2 text-yellow-400" />
                      Executive Summary
                    </h3>
                    <p className="text-slate-300 leading-relaxed text-sm md:text-base">
                      {result.summary}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Matched Skills */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium text-slate-200 flex items-center">
                        <CheckCircle className="w-5 h-5 mr-2 text-green-400" />
                        Matched Skills
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {result.matchedSkills.map((skill, i) => (
                          <span key={i} className="px-3 py-1.5 bg-green-500/10 border border-green-500/20 text-green-300 rounded-lg text-sm">
                            {skill}
                          </span>
                        ))}
                        {result.matchedSkills.length === 0 && (
                          <span className="text-slate-400 italic text-sm">No significant skills matched.</span>
                        )}
                      </div>
                    </div>

                    {/* Skills Gap */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium text-slate-200 flex items-center">
                        <AlertTriangle className="w-5 h-5 mr-2 text-red-400" />
                        Skills Gap
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {result.skillsGap.map((skill, i) => (
                          <span key={i} className="px-3 py-1.5 bg-red-500/10 border border-red-500/20 text-red-300 rounded-lg text-sm">
                            {skill}
                          </span>
                        ))}
                        {result.skillsGap.length === 0 && (
                          <span className="text-slate-400 italic text-sm">No significant skills missing!</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* ATS Suggestions */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium text-slate-200 flex items-center">
                      <Briefcase className="w-5 h-5 mr-2 text-blue-400" />
                      ATS Optimization Suggestions
                    </h3>
                    <ul className="space-y-3">
                      {result.atsSuggestions.map((suggestion, i) => (
                        <li key={i} className="glass-panel p-4 text-sm text-slate-300 flex items-start">
                          <ChevronRight className="w-5 h-5 mr-2 shrink-0 text-primary-400" />
                          <span>{suggestion}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>
      </div>
    </div>
  );
}

export default App;
