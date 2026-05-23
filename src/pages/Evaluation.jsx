import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import Layout from '../components/Layout';
import Button from '../components/Button';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowLeft, HelpCircle, CheckCircle, RotateCcw, Play, ShieldCheck, History, Calendar, Clock, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { formatRemediation } from '../lib/utils';

const Evaluation = () => {
    const { nistData, saveEvaluationAnswer, evaluationAnswers, lastAssessmentDate, finalizeAssessment, resetEvaluation, assessmentHistory, deleteAssessment } = useData();
    const [currentPage, setCurrentPage] = useState(0);
    const [assessmentStatus, setAssessmentStatus] = useState('LANDING'); // LANDING, IN_PROGRESS, COMPLETED
    const [showRemediation, setShowRemediation] = useState(false);

    const navigate = useNavigate();
    const totalQuestions = nistData.length;
    const currentQuestion = nistData[currentPage];

    const startAssessment = () => {
        setAssessmentStatus('IN_PROGRESS');
        setCurrentPage(0);
    };

    const startNewAssessment = () => {
        resetEvaluation();
        setAssessmentStatus('IN_PROGRESS');
        setCurrentPage(0);
    };

    const handleAnswer = (value) => {
        saveEvaluationAnswer(currentQuestion.subId, value);
        setShowRemediation(false);

        const nextIndex = currentPage + 1;
        if (nextIndex < totalQuestions) {
            setTimeout(() => setCurrentPage(nextIndex), 200);
        } else {
            finalizeAssessment();
            setAssessmentStatus('COMPLETED');
        }
    };

    const handleDeleteAssessment = (id, e) => {
        e.stopPropagation();
        if (window.confirm('Are you sure you want to permanently delete this assessment record?')) {
            deleteAssessment(id);
        }
    };

    const options = [
        { value: 1, label: 'Not Implemented', color: 'bg-red-500/10 border-red-500/20 text-red-400 hover:border-red-500' },
        { value: 2, label: 'Partially Implemented', color: 'bg-orange-500/10 border-orange-500/20 text-orange-400 hover:border-orange-500' },
        { value: 3, label: 'Mostly Implemented', color: 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400 hover:border-yellow-500' },
        { value: 4, label: 'Fully Implemented', color: 'bg-green-500/10 border-green-500/20 text-green-400 hover:border-green-500' },
    ];

    // Landing View
    if (assessmentStatus === 'LANDING') {
        return (
            <Layout>
                <div className="flex flex-col xl:flex-row gap-8">
                    {/* Main Content */}
                    <div className="flex-1 min-h-[60vh] flex flex-col items-center justify-center text-center">
                        <div className="w-24 h-24 bg-blue-600/20 rounded-full flex items-center justify-center mb-6 animate-pulse">
                            <ShieldCheck size={48} className="text-blue-500" />
                        </div>
                        <h1 className="text-4xl font-bold text-white mb-4">NIST CSF 2.0 Evaluation</h1>
                        <p className="text-slate-400 max-w-lg mb-8 text-lg">
                            Begin your comprehensive cybersecurity assessment. This evaluation consists of {totalQuestions} controls across 6 key functions.
                        </p>

                        {lastAssessmentDate && (
                            <div className="mb-8 p-4 bg-slate-900 border border-slate-800 rounded-xl">
                                <p className="text-sm text-slate-500">Last Assessment Completed</p>
                                <p className="text-xl font-bold text-white">{new Date(lastAssessmentDate).toLocaleDateString()}</p>
                            </div>
                        )}

                        <div className="flex gap-4">
                            {lastAssessmentDate ? (
                                <Button onClick={startNewAssessment} size="lg" className="pl-8 pr-8">
                                    <RotateCcw size={20} className="mr-2" /> Start New Assessment
                                </Button>
                            ) : (
                                <Button onClick={startAssessment} size="lg" className="pl-8 pr-8">
                                    <Play size={20} className="mr-2" /> Start Assessment
                                </Button>
                            )}
                        </div>
                    </div>

                    {/* Assessment History Sidebar */}
                    <div className="w-full xl:w-80 flex-shrink-0 print:hidden">
                        <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-6 sticky top-6">
                            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                                <History size={20} className="text-blue-400" /> Assessment History
                            </h3>
                            <div className="space-y-3">
                                {assessmentHistory.length === 0 && (
                                    <div className="p-4 text-center text-slate-500 text-sm italic border border-dashed border-slate-800 rounded-xl">
                                        No past assessments recorded.
                                    </div>
                                )}

                                {assessmentHistory.map((h) => (
                                    <div
                                        key={h.id}
                                        className="group relative p-4 rounded-xl border bg-slate-900 border-slate-800 hover:border-slate-600 transition-all cursor-pointer"
                                        onClick={() => navigate('/risks')}
                                    >
                                        <div className="flex items-center gap-2 mb-2">
                                            <Calendar size={14} className="text-slate-400" />
                                            <span className="text-sm font-medium text-slate-200">
                                                {new Date(h.date).toLocaleDateString()}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2 text-xs text-slate-500">
                                            <Clock size={12} />
                                            {new Date(h.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </div>

                                        <button
                                            onClick={(e) => handleDeleteAssessment(h.id, e)}
                                            className="absolute top-2 right-2 p-2 text-slate-600 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                                            title="Delete Record"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </Layout>
        );
    }

    if (!currentQuestion) return <Layout><div>Loading...</div></Layout>;

    return (
        <Layout>
            <div className="flex flex-col xl:flex-row gap-8">
                {/* Main Evaluation Content */}
                <div className="flex-1 max-w-3xl mx-auto xl:mx-0 relative">
                    <div className="mb-8 flex items-center justify-between">
                        <div>
                            <h2 className="text-2xl font-bold text-white">Evaluation</h2>
                            <span className="text-xs font-mono text-slate-500">{currentQuestion.subId}</span>
                        </div>
                        <span className="text-slate-400">{currentPage + 1} / {totalQuestions}</span>
                    </div>

                    <div className="w-full bg-slate-800 h-2 rounded-full mb-10 overflow-hidden">
                        <motion.div
                            className="bg-blue-600 h-full"
                            initial={{ width: 0 }}
                            animate={{ width: `${((currentPage) / totalQuestions) * 100}%` }}
                            transition={{ duration: 0.3 }}
                        />
                    </div>

                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentQuestion.subId}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-xl relative overflow-hidden"
                        >
                            <AnimatePresence>
                                {showRemediation && (
                                    <motion.div
                                        initial={{ opacity: 0, y: "100%" }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: "100%" }}
                                        className="absolute inset-0 z-10 bg-slate-900/95 backdrop-blur flex flex-col p-8"
                                    >
                                        <div className="flex justify-between items-start mb-6">
                                            <h3 className="text-xl font-bold text-blue-400 flex items-center gap-2">
                                                <HelpCircle /> Remediation Guidance
                                            </h3>
                                            <button onClick={() => setShowRemediation(false)} className="p-2 hover:bg-slate-800 rounded-full">
                                                <ArrowRight className="rotate-90" />
                                            </button>
                                        </div>
                                        <div className="prose prose-invert max-w-none overflow-y-auto max-h-[60vh] pr-2">
                                            {formatRemediation(currentQuestion.remediation).map((step, idx) => (
                                                <div key={idx} className="mb-3 flex items-start gap-3">
                                                    <span className="shrink-0 w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center text-xs font-bold mt-1">
                                                        {idx + 1}
                                                    </span>
                                                    <p className="text-slate-300 leading-relaxed text-lg m-0">
                                                        {step.replace(/^\d+\.\s/, '')}
                                                    </p>
                                                </div>
                                            ))}
                                            {(!currentQuestion.remediation) && (
                                                <p className="text-slate-500 italic">No specific guidance available.</p>
                                            )}
                                        </div>
                                        <div className="mt-auto pt-6">
                                            <Button variant="secondary" onClick={() => setShowRemediation(false)} className="w-full">
                                                Close Guidance
                                            </Button>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <div className="flex items-center gap-3 mb-6">
                                <span className="px-3 py-1 bg-blue-900/30 rounded-lg text-sm font-mono font-bold text-blue-400 border border-blue-900/50">
                                    {currentQuestion.subId}
                                </span>
                                <span className="px-3 py-1 bg-slate-800 rounded-full text-xs font-bold text-slate-400 border border-slate-700">
                                    {currentQuestion.function}
                                </span>
                                <span className="px-3 py-1 bg-slate-800 rounded-full text-xs font-bold text-slate-400 border border-slate-700">
                                    {currentQuestion.domain}
                                </span>
                            </div>

                            <h3 className="text-xl font-medium text-white mb-4 leading-relaxed">
                                {currentQuestion.question}
                            </h3>

                            {currentQuestion.guidance && (
                                <div className="mb-6 p-4 bg-slate-800/50 rounded-lg border border-slate-800 flex gap-3 text-slate-400 text-sm">
                                    <HelpCircle size={20} className="text-blue-500 shrink-0" />
                                    <p>{currentQuestion.guidance}</p>
                                </div>
                            )}

                            <div className="mb-6">
                                <button
                                    onClick={() => setShowRemediation(true)}
                                    className="text-blue-400 hover:text-blue-300 text-sm font-semibold flex items-center gap-2 transition-colors"
                                >
                                    <HelpCircle size={16} />
                                    How to Remediate?
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {options.map((option) => (
                                    <button
                                        key={option.value}
                                        onClick={() => handleAnswer(option.value)}
                                        className={`p-6 rounded-xl border-2 transition-all duration-200 text-left font-semibold ${evaluationAnswers[currentQuestion.subId] === option.value
                                            ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-900/40'
                                            : `bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-white`
                                            }`}
                                    >
                                        {option.label}
                                    </button>
                                ))}
                            </div>
                        </motion.div>
                    </AnimatePresence>

                    <div className="flex justify-between mt-8">
                        <Button
                            variant="secondary"
                            onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
                            disabled={currentPage === 0}
                        >
                            <ArrowLeft size={20} className="mr-2 inline" /> Previous
                        </Button>

                        <Button
                            variant="secondary"
                            onClick={() => {
                                if (currentPage < totalQuestions - 1) {
                                    setCurrentPage(p => p + 1);
                                } else {
                                    finalizeAssessment();
                                    setAssessmentStatus('COMPLETED');
                                }
                            }}
                        >
                            {currentPage === totalQuestions - 1 ? 'Finish' : 'Next'} <ArrowRight size={20} className="ml-2 inline" />
                        </Button>
                    </div>

                    <AnimatePresence>
                        {assessmentStatus === 'COMPLETED' && (
                            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
                                <motion.div
                                    initial={{ scale: 0.9, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    className="bg-slate-900 border border-slate-700 p-8 rounded-2xl max-w-md w-full text-center shadow-2xl"
                                >
                                    <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                                        <CheckCircle size={32} className="text-green-500" />
                                    </div>
                                    <h2 className="text-2xl font-bold text-white mb-2">Assessment Complete!</h2>
                                    <p className="text-slate-400 mb-8">
                                        Your answers have been archived.
                                    </p>

                                    <div className="space-y-3">
                                        <Button onClick={() => navigate('/risks')} className="w-full">
                                            View Risk Analysis
                                        </Button>
                                        <Button variant="secondary" onClick={startNewAssessment} className="w-full">
                                            Start New Assessment
                                        </Button>
                                    </div>
                                </motion.div>
                            </div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Assessment History Sidebar - Also shown during evaluation */}
                <div className="w-full xl:w-80 flex-shrink-0 print:hidden">
                    <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-6 sticky top-6">
                        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                            <History size={20} className="text-blue-400" /> Assessment History
                        </h3>
                        <div className="space-y-3">
                            {assessmentHistory.length === 0 && (
                                <div className="p-4 text-center text-slate-500 text-sm italic border border-dashed border-slate-800 rounded-xl">
                                    No past assessments recorded.
                                </div>
                            )}

                            {assessmentHistory.map((h) => (
                                <div
                                    key={h.id}
                                    className="group relative p-4 rounded-xl border bg-slate-900 border-slate-800 hover:border-slate-600 transition-all cursor-pointer"
                                    onClick={() => navigate('/risks')}
                                >
                                    <div className="flex items-center gap-2 mb-2">
                                        <Calendar size={14} className="text-slate-400" />
                                        <span className="text-sm font-medium text-slate-200">
                                            {new Date(h.date).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 text-xs text-slate-500">
                                        <Clock size={12} />
                                        {new Date(h.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </div>

                                    <button
                                        onClick={(e) => handleDeleteAssessment(h.id, e)}
                                        className="absolute top-2 right-2 p-2 text-slate-600 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                                        title="Delete Record"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default Evaluation;
