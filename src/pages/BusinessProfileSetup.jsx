import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useData } from '../context/DataContext';
import Button from '../components/Button';
import { Check, X, Timer, ArrowRight } from 'lucide-react';

const BusinessProfileSetup = () => {
    const { profileQuestions, saveProfileAnswers } = useData();
    const [currentIndex, setCurrentIndex] = useState(0);
    const [answers, setAnswers] = useState({});
    const navigate = useNavigate();

    const handleAnswer = (value) => {
        const currentQuestion = profileQuestions[currentIndex];
        const newAnswers = { ...answers, [currentQuestion.id]: value };
        setAnswers(newAnswers);

        if (currentIndex < profileQuestions.length - 1) {
            setCurrentIndex(prev => prev + 1);
        } else {
            // Completed
            saveProfileAnswers(newAnswers);
            navigate('/dashboard');
        }
    };

    const currentQuestion = profileQuestions[currentIndex];

    if (!currentQuestion) return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 relative overflow-hidden">
            {/* Background Gradients */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-blue-900/20 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-purple-900/20 rounded-full blur-[120px]" />
            </div>

            <div className="max-w-2xl w-full z-10">
                <div className="mb-8 flex items-center justify-between text-slate-400">
                    <div className="flex items-center gap-2">
                        <Timer size={20} className="text-blue-500" />
                        <span>60-Second Setup</span>
                    </div>
                    <span>{currentIndex + 1} / {profileQuestions.length}</span>
                </div>

                <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl p-10 shadow-2xl">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentIndex}
                            initial={{ x: 20, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: -20, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                        >
                            <h2 className="text-3xl font-bold text-white mb-2 leading-tight">
                                {currentQuestion.question}
                            </h2>
                            {currentQuestion.domain && (
                                <span className="inline-block px-3 py-1 rounded-full bg-slate-800 text-xs font-semibold text-slate-400 mb-8 border border-slate-700">
                                    {currentQuestion.domain}
                                </span>
                            )}

                            <div className="grid grid-cols-2 gap-4 mt-8">
                                <button
                                    onClick={() => handleAnswer(false)}
                                    className="flex flex-col items-center justify-center gap-2 p-8 rounded-2xl bg-slate-800/50 border border-slate-700 hover:bg-slate-800 hover:border-slate-600 transition-all group"
                                >
                                    <div className="w-12 h-12 rounded-full bg-slate-700 group-hover:bg-red-500/20 flex items-center justify-center transition-colors">
                                        <X size={24} className="text-slate-400 group-hover:text-red-500" />
                                    </div>
                                    <span className="text-lg font-medium text-slate-300 group-hover:text-white">No</span>
                                </button>

                                <button
                                    onClick={() => handleAnswer(true)}
                                    className="flex flex-col items-center justify-center gap-2 p-8 rounded-2xl bg-blue-600/10 border border-blue-900/50 hover:bg-blue-600 hover:border-blue-500 transition-all group"
                                >
                                    <div className="w-12 h-12 rounded-full bg-blue-900/30 group-hover:bg-blue-500 flex items-center justify-center transition-colors">
                                        <Check size={24} className="text-blue-400 group-hover:text-white" />
                                    </div>
                                    <span className="text-lg font-medium text-blue-200 group-hover:text-white">Yes</span>
                                </button>
                            </div>
                        </motion.div>
                    </AnimatePresence>
                </div>

                <div className="mt-8 text-center">
                    <p className="text-slate-500 text-sm">
                        This helps us tailor the evaluation to your specific business risks.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default BusinessProfileSetup;
