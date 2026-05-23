import React, { useMemo, useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
import Layout from '../components/Layout';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid, LineChart, Line, AreaChart, Area, PieChart, Pie, Cell, RadialBarChart, RadialBar } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../components/Button';
import { AlertOctagon, TrendingUp, Filter, ChevronDown, CheckCircle, X, FileText, History, FileCheck, Check, AlertTriangle, HelpCircle, PlusCircle, Activity, Trash2, Calendar, Clock } from 'lucide-react';
import { generateExecutiveSummary, sendReportWebhook } from '../lib/utils';
import { Award } from 'lucide-react';

const ChartCard = ({ title, icon, children, onClick }) => (
    <motion.div
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={onClick}
        className="bg-slate-900/50 border border-slate-800 p-5 rounded-3xl cursor-pointer hover:border-blue-500/50 transition-colors h-[320px] flex flex-col relative group print:bg-white print:border-slate-200"
    >
        <div className="absolute top-4 right-4 text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity">
            <TrendingUp size={16} />
        </div>
        <h3 className="text-sm font-bold text-slate-300 mb-4 flex items-center gap-2 uppercase tracking-wider print:text-black">
            {icon} {title}
        </h3>
        <div className="flex-1 min-h-0">
            {children}
        </div>
    </motion.div>
);

const RiskReview = () => {
    const { nistData, evaluationAnswers, domainMultipliers, assessmentHistory, user, saveEvaluationAnswer, finalizeAssessment, deleteAssessment, isAssessmentComplete, updateRiskStatus } = useData();
    const [expandedChart, setExpandedChart] = useState(null);
    const [selectedRisk, setSelectedRisk] = useState(null);
    const [sortBy, setSortBy] = useState('risk');
    const [filterFn, setFilterFn] = useState('ALL');
    const [comparisonId, setComparisonId] = useState('CURRENT');
    const [reportStatus, setReportStatus] = useState('IDLE'); // IDLE, LOADING, SUCCESS, ERROR
    const [remediationModalRisk, setRemediationModalRisk] = useState(null);
    const [updateSuccess, setUpdateSuccess] = useState(false);

    const hasData = Object.keys(evaluationAnswers).length > 0;

    // --- Helper to calc stats for a given set of answers ---
    const calculateStats = (answers, multipliers) => {
        const groups = {};
        const functions = ['GOVERN', 'IDENTIFY', 'PROTECT', 'DETECT', 'RESPOND', 'RECOVER'];
        functions.forEach(f => {
            groups[f] = { totalScore: 0, maxScore: 0 };
        });

        nistData.forEach(item => {
            const answer = answers[item.subId] || 1;
            const multiplier = multipliers[item.domain] || 1;
            const weight = item.weight || 1;
            const gap = 4 - answer;
            const riskScore = gap * multiplier * weight;

            const funcKey = item.function.toUpperCase();
            if (groups[funcKey]) {
                groups[funcKey].totalScore += riskScore;
                groups[funcKey].maxScore += (3 * multiplier * weight);
            }
        });
        return groups;
    };

    // --- Main Calculation with Comparison ---
    const riskAnalysis = useMemo(() => {
        const currentStats = calculateStats(evaluationAnswers, domainMultipliers);
        let histStats = null;
        if (comparisonId !== 'CURRENT') {
            const hist = assessmentHistory.find(h => h.id.toString() === comparisonId);
            if (hist) {
                histStats = calculateStats(hist.answers, hist.multipliers);
            }
        }

        const functions = ['GOVERN', 'IDENTIFY', 'PROTECT', 'DETECT', 'RESPOND', 'RECOVER'];
        return functions.map(key => ({
            subject: key,
            Risk: Math.round(currentStats[key].totalScore),
            FullMark: Math.round(currentStats[key].maxScore),
            ...(histStats ? { Prior: Math.round(histStats[key].totalScore) } : {})
        }));
    }, [nistData, evaluationAnswers, domainMultipliers, assessmentHistory, comparisonId]);

    // --- Executive Summary Data Prep ---
    const summaryData = useMemo(() => {
        // Calculate percentages to find worst functions
        const currentStats = calculateStats(evaluationAnswers, domainMultipliers);
        const functionScores = Object.keys(currentStats).map(key => {
            const { totalScore, maxScore } = currentStats[key];
            const percentRisk = maxScore > 0 ? (totalScore / maxScore) : 0;
            return { function: key, percentRisk };
        });

        // Sort by highest risk %
        functionScores.sort((a, b) => b.percentRisk - a.percentRisk);
        const worstFunctions = functionScores.slice(0, 2).map(f => f.function); // Top 2 risky functions

        // Total Compliance Score for context
        const answeredControls = Object.keys(evaluationAnswers).length;
        const currentScore = Object.values(evaluationAnswers).reduce((acc, val) => acc + val, 0);
        const maxTotal = answeredControls * 4;
        const complianceScore = answeredControls > 0 ? Math.round((currentScore / maxTotal) * 100) : 0;

        // High Risks Count
        const highRiskCount = nistData.filter(item => {
            const ans = evaluationAnswers[item.subId] || 1;
            const mult = domainMultipliers[item.domain] || 1;
            return ((4 - ans) * mult * item.weight) > 20;
        }).length;

        return generateExecutiveSummary(complianceScore, highRiskCount, worstFunctions);

    }, [nistData, evaluationAnswers, domainMultipliers]);


    const allRisks = useMemo(() => {
        return nistData.map(item => {
            const answer = evaluationAnswers[item.subId] || 1;
            const multiplier = domainMultipliers[item.domain] || 1;
            const gap = 4 - answer;
            const riskScore = gap * multiplier * item.weight;
            return { ...item, riskScore, answer };
        }).filter(i => i.answer < 4);
    }, [nistData, evaluationAnswers, domainMultipliers]);

    const displayedRisks = useMemo(() => {
        let items = [...allRisks];
        if (filterFn !== 'ALL') items = items.filter(i => i.function.toUpperCase() === filterFn);
        if (sortBy === 'risk') items.sort((a, b) => b.riskScore - a.riskScore);
        else items.sort((a, b) => a.function.localeCompare(b.function));
        return items;
    }, [allRisks, sortBy, filterFn]);


    const handleGenerateReport = async () => {
        // Check if current assessment is complete
        if (!isAssessmentComplete()) {
            setReportStatus('ERROR');
            setTimeout(() => setReportStatus('IDLE'), 3000);
            return;
        }

        setReportStatus('LOADING');

        const success = await sendReportWebhook({
            user,
            evaluationAnswers,
            domainMultipliers,
            nistData
        });

        if (success) {
            setReportStatus('SUCCESS');
        } else {
            setReportStatus('ERROR');
        }

        // Auto-dismiss success/error after 3 seconds
        setTimeout(() => {
            setReportStatus(prev => prev !== 'LOADING' ? 'IDLE' : prev);
        }, 3000);
    };

    // Handle remediation update with real-time refresh
    const handleRemediationUpdate = async (newScore) => {
        if (!remediationModalRisk) return;

        // Update the risk status
        await saveEvaluationAnswer(remediationModalRisk.subId, newScore);

        // Close modal
        setRemediationModalRisk(null);

        // Show success message
        setUpdateSuccess(true);
        setTimeout(() => setUpdateSuccess(false), 3000);
    };

    // --- New Visualizations Data ---
    const complianceStats = useMemo(() => {
        const counts = { 1: 0, 2: 0, 3: 0, 4: 0 };
        Object.values(evaluationAnswers).forEach(ans => {
            if (counts[ans] !== undefined) counts[ans]++;
        });
        return [
            { name: 'Not Implemented', value: counts[1], color: '#ef4444' },
            { name: 'Partially', value: counts[2], color: '#f97316' },
            { name: 'Largely', value: counts[3], color: '#eab308' },
            { name: 'Fully', value: counts[4], color: '#10b981' },
        ].filter(i => i.value > 0);
    }, [evaluationAnswers]);

    // Historical comparison for compliance stats
    const complianceStatsComparison = useMemo(() => {
        if (comparisonId === 'CURRENT') return null;
        const hist = assessmentHistory.find(h => h.id.toString() === comparisonId);
        if (!hist) return null;

        const counts = { 1: 0, 2: 0, 3: 0, 4: 0 };
        Object.values(hist.answers).forEach(ans => {
            if (counts[ans] !== undefined) counts[ans]++;
        });
        return [
            { name: 'Not Implemented (Prior)', value: counts[1], color: '#ef444450' },
            { name: 'Partially (Prior)', value: counts[2], color: '#f9731650' },
            { name: 'Largely (Prior)', value: counts[3], color: '#eab30850' },
            { name: 'Fully (Prior)', value: counts[4], color: '#10b98150' },
        ].filter(i => i.value > 0);
    }, [comparisonId, assessmentHistory]);

    const topDomains = useMemo(() => {
        const domainScores = {};
        nistData.forEach(item => {
            const ans = evaluationAnswers[item.subId] || 1;
            const mult = domainMultipliers[item.domain] || 1;
            const risk = (4 - ans) * mult * item.weight;
            if (!domainScores[item.domain]) domainScores[item.domain] = 0;
            domainScores[item.domain] += risk;
        });

        // Add comparison data if viewing history
        let result = Object.entries(domainScores)
            .map(([name, score]) => ({ name, score: Math.round(score) }))
            .sort((a, b) => b.score - a.score)
            .slice(0, 5);

        if (comparisonId !== 'CURRENT') {
            const hist = assessmentHistory.find(h => h.id.toString() === comparisonId);
            if (hist) {
                const histDomainScores = {};
                nistData.forEach(item => {
                    const ans = hist.answers[item.subId] || 1;
                    const mult = hist.multipliers[item.domain] || 1;
                    const risk = (4 - ans) * mult * item.weight;
                    if (!histDomainScores[item.domain]) histDomainScores[item.domain] = 0;
                    histDomainScores[item.domain] += risk;
                });

                result = result.map(item => ({
                    ...item,
                    priorScore: Math.round(histDomainScores[item.name] || 0)
                }));
            }
        }

        return result;
    }, [nistData, evaluationAnswers, domainMultipliers, comparisonId, assessmentHistory]);

    const overallScore = useMemo(() => {
        const answered = Object.keys(evaluationAnswers).length;
        const total = nistData.length;

        // Calculate Weighted Compliance
        const currentScore = Object.values(evaluationAnswers).reduce((acc, val) => acc + val, 0);
        const maxScore = answered > 0 ? answered * 4 : 1; // Avoid div by 0
        const compliance = answered > 0 ? Math.round((currentScore / maxScore) * 100) : 0;

        return [
            { name: 'Compliance', value: compliance, color: '#3b82f6' },
            { name: 'Gap', value: 100 - compliance, color: '#1e293b' }
        ];
    }, [evaluationAnswers, nistData]);



    // --- Trend Data ---
    const trendData = useMemo(() => {
        // Collect all history points plus current state if it differs
        const points = assessmentHistory.map(entry => {
            const riskCount = nistData.reduce((acc, item) => {
                const ans = entry.answers[item.subId] || 1;
                const mult = entry.multipliers[item.domain] || 1;
                return acc + (((4 - ans) * mult * item.weight) > 5 ? 1 : 0); // Counting Medium+ Risks
            }, 0);
            return {
                date: new Date(entry.date).toLocaleDateString(),
                timestamp: new Date(entry.date).getTime(),
                risks: riskCount
            };
        });

        return points.sort((a, b) => a.timestamp - b.timestamp);
    }, [assessmentHistory, nistData]);



    // --- Severity Helper ---
    const getSeverity = (score) => {
        if (score >= 20) return { label: 'CRITICAL', color: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500/50', icon: AlertOctagon };
        if (score >= 10) return { label: 'HIGH', color: 'text-orange-500', bg: 'bg-orange-500/10', border: 'border-orange-500/50', icon: AlertTriangle };
        if (score >= 5) return { label: 'MEDIUM', color: 'text-yellow-500', bg: 'bg-yellow-500/10', border: 'border-yellow-500/50', icon: AlertTriangle };
        return { label: 'LOW', color: 'text-blue-500', bg: 'bg-blue-500/10', border: 'border-blue-500/50', icon: CheckCircle };
    };

    const handleDeleteAssessment = (id, e) => {
        e.stopPropagation();
        if (window.confirm('Are you sure you want to permanently delete this assessment record?')) {
            deleteAssessment(id);
            if (comparisonId === id.toString()) {
                setComparisonId('CURRENT');
            }
        }
    };

    if (!hasData && assessmentHistory.length === 0) {
        // Empty State
        return (
            <Layout>
                <div className="min-h-[60vh] flex flex-col items-center justify-center text-center">
                    <h2 className="text-3xl font-bold text-white mb-4">No Data Available</h2>
                    <Button onClick={() => window.location.href = '/evaluation'}>Start Assessment</Button>
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="flex flex-col xl:flex-row gap-8">
                {/* Main Content Area */}
                <div className="flex-1 min-w-0">
                    {/* Header controls (Simplified) */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 print:hidden">
                        <div>
                            <div className="flex items-center gap-3 mb-1">
                                <h1 className="text-3xl font-bold text-white">Risk Review</h1>
                                {comparisonId !== 'CURRENT' && (
                                    <span className="px-3 py-1 bg-blue-500 text-white text-xs font-bold rounded-full animate-pulse">
                                        Viewing History
                                    </span>
                                )}
                            </div>
                            <p className="text-slate-400">Deep dive into vulnerabilities and remediation.</p>
                        </div>

                        <div className="flex flex-wrap gap-3">
                            <Button onClick={handleGenerateReport} variant="secondary" disabled={reportStatus === 'LOADING'}>
                                {reportStatus === 'LOADING' ? (
                                    <span className="flex items-center"><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" /> Sending...</span>
                                ) : (
                                    <><FileText size={18} className="mr-2" /> Generate Report</>
                                )}
                            </Button>
                        </div>
                    </div>

                    {/* Success Message Banner */}
                    <AnimatePresence>
                        {updateSuccess && (
                            <motion.div
                                initial={{ opacity: 0, y: -20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                className="mb-6 bg-emerald-900/20 border border-emerald-500/30 p-4 rounded-xl flex items-center gap-3"
                            >
                                <CheckCircle className="text-emerald-500" size={24} />
                                <div>
                                    <p className="text-emerald-400 font-bold">Risk Status Updated Successfully!</p>
                                    <p className="text-emerald-300/70 text-sm">The graphs and data have been updated in real-time.</p>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Compare Banner */}
                    {comparisonId !== 'CURRENT' && (
                        <div className="mb-6 p-4 bg-blue-900/20 border border-blue-500/30 rounded-xl flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <History className="text-blue-400" />
                                <div>
                                    <div className="text-white font-bold">Historical View Mode</div>
                                    <div className="text-sm text-blue-300">
                                        You are viewing data from a past assessment.
                                    </div>
                                </div>
                            </div>
                            <button
                                onClick={() => setComparisonId('CURRENT')}
                                className="px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white text-sm rounded-lg transition-colors"
                            >
                                Return to Current
                            </button>
                        </div>
                    )}

                    {/* Incomplete Assessment Warning */}
                    {!isAssessmentComplete() && comparisonId === 'CURRENT' && (
                        <div className="mb-6 p-4 bg-yellow-900/20 border border-yellow-500/30 rounded-xl flex items-center gap-3">
                            <AlertTriangle className="text-yellow-400 flex-shrink-0" size={24} />
                            <div>
                                <div className="text-white font-bold">Partial Assessment</div>
                                <div className="text-sm text-yellow-300">
                                    {Object.keys(evaluationAnswers).length} of {nistData.length} controls answered.
                                    Complete all controls in the Evaluation page to generate reports and create history entries.
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Executive Summary Section */}
                    <div className="mb-8 bg-blue-900/10 border border-blue-900/30 p-6 rounded-3xl print:bg-white print:text-black print:border-slate-200">
                        <h3 className="text-xl font-bold text-blue-400 mb-2 flex items-center gap-2 print:text-blue-700">
                            <FileCheck size={24} /> Executive Summary
                        </h3>
                        <p className="text-slate-300 leading-relaxed text-lg print:text-slate-800">
                            {summaryData}
                        </p>
                    </div>

                    {/* Charts Area 6-Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 mb-12 print:break-inside-avoid">
                        <ChartCard
                            title="Risk Comparison"
                            icon={<Radar className="text-blue-500" size={18} />}
                            onClick={() => setExpandedChart('radar')}
                        >
                            <ResponsiveContainer width="100%" height="100%">
                                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={riskAnalysis}>
                                    <PolarGrid stroke="#334155" />
                                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 'bold' }} />
                                    <PolarRadiusAxis angle={30} domain={[0, 'auto']} tick={false} axisLine={false} />
                                    <Radar name="Current" dataKey="Risk" stroke="#3b82f6" strokeWidth={2} fill="#3b82f6" fillOpacity={0.4} />
                                    {comparisonId !== 'CURRENT' && (
                                        <Radar name="Prior" dataKey="Prior" stroke="#94a3b8" strokeWidth={2} fill="#94a3b8" fillOpacity={0.1} strokeDasharray="4 4" />
                                    )}
                                    <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }} itemStyle={{ color: '#e2e8f0' }} />
                                </RadarChart>
                            </ResponsiveContainer>
                        </ChartCard>

                        <ChartCard
                            title="Implementation Status"
                            icon={<CheckCircle className="text-emerald-500" size={18} />}
                            onClick={() => setExpandedChart('pie')}
                        >
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie data={complianceStats} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                                        {complianceStats.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                                        ))}
                                    </Pie>
                                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }} itemStyle={{ color: '#e2e8f0' }} />
                                    <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                                </PieChart>
                            </ResponsiveContainer>
                        </ChartCard>

                        <ChartCard
                            title="Overall Compliance"
                            icon={<Award className="text-yellow-500" size={18} />}
                            onClick={() => setExpandedChart('radial')}
                        >
                            <div className="relative w-full h-full flex items-center justify-center">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={overallScore}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={80}
                                            startAngle={90}
                                            endAngle={-270}
                                            dataKey="value"
                                            stroke="none"
                                        >
                                            {overallScore.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} cornerRadius={10} />
                                            ))}
                                        </Pie>
                                        <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }} itemStyle={{ color: '#e2e8f0' }} />
                                    </PieChart>
                                </ResponsiveContainer>
                                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                    <span className="text-4xl font-bold text-white">{overallScore[0].value}%</span>
                                    <span className="text-xs text-slate-400">Compliance</span>
                                </div>
                            </div>
                        </ChartCard>

                        <ChartCard
                            title="Risk Intensity"
                            icon={<TrendingUp className="text-purple-500" size={18} />}
                            onClick={() => setExpandedChart('bar')}
                        >
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={riskAnalysis} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                                    <XAxis dataKey="subject" stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
                                    <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
                                    <Tooltip cursor={{ fill: '#1e293b', opacity: 0.4 }} contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }} itemStyle={{ color: '#e2e8f0' }} />
                                    <Bar dataKey="Risk" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </ChartCard>

                        <ChartCard
                            title="Remediation Trend"
                            icon={<Activity className="text-emerald-500" size={18} />}
                            onClick={() => setExpandedChart('area')}
                        >
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={trendData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorRisksSmall" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                                    <XAxis dataKey="date" stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
                                    <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
                                    <Tooltip cursor={{ stroke: '#10b981', strokeWidth: 2 }} contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }} itemStyle={{ color: '#10b981' }} />
                                    <Area type="monotone" dataKey="risks" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorRisksSmall)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </ChartCard>

                        <ChartCard
                            title="Top Risky Domains"
                            icon={<AlertTriangle className="text-orange-500" size={18} />}
                            onClick={() => setExpandedChart('domains')}
                        >
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart layout="vertical" data={topDomains} margin={{ top: 5, right: 20, left: 40, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
                                    <XAxis type="number" stroke="#94a3b8" hide />
                                    <YAxis dataKey="name" type="category" width={100} stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
                                    <Tooltip cursor={{ fill: '#1e293b', opacity: 0.4 }} contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }} itemStyle={{ color: '#e2e8f0' }} />
                                    <Bar dataKey="score" fill="#f97316" radius={[0, 4, 4, 0]} barSize={20} />
                                </BarChart>
                            </ResponsiveContainer>
                        </ChartCard>
                    </div>

                    {/* Risk Register section */}
                    <div className="flex items-center justify-between mb-6 print:hidden">
                        <h2 className="text-2xl font-bold text-white">Risk Register</h2>
                        <div className="flex gap-3">
                            <div className="relative group">
                                <button className="flex items-center gap-2 px-4 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-slate-300 hover:text-white transition-colors">
                                    <Filter size={16} /> {filterFn === 'ALL' ? 'All Functions' : filterFn} <ChevronDown size={14} />
                                </button>
                                <div className="absolute right-0 top-full mt-2 w-48 bg-slate-900 border border-slate-700 rounded-xl shadow-xl p-2 hidden group-hover:block z-20">
                                    {['ALL', 'GOVERN', 'IDENTIFY', 'PROTECT', 'DETECT', 'RESPOND', 'RECOVER'].map(f => (
                                        <button key={f} onClick={() => setFilterFn(f)} className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${filterFn === f ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}>
                                            {f}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 print:block">
                        {[
                            { id: 'CRITICAL', label: 'Critical Risks', color: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500/20' },
                            { id: 'HIGH', label: 'High Risks', color: 'text-orange-500', bg: 'bg-orange-500/10', border: 'border-orange-500/20' },
                            { id: 'MEDIUM', label: 'Medium Risks', color: 'text-yellow-500', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20' },
                            { id: 'LOW', label: 'Low Risks', color: 'text-blue-500', bg: 'bg-blue-500/10', border: 'border-blue-500/20' }
                        ].map(col => {
                            const colRisks = displayedRisks.filter(r => getSeverity(r.riskScore).label === col.id);

                            return (
                                <div key={col.id} className="flex flex-col gap-4">
                                    <div className={`flex items-center justify-between p-4 rounded-xl ${col.bg} ${col.border} border`}>
                                        <span className={`font-bold ${col.color}`}>{col.label}</span>
                                        <span className="bg-slate-900/50 px-2 py-1 rounded text-xs font-mono text-white border border-slate-700">{colRisks.length}</span>
                                    </div>

                                    <div className="space-y-4">
                                        {colRisks.map((item) => {
                                            const severity = getSeverity(item.riskScore);

                                            return (
                                                <div key={item.subId} onClick={() => setSelectedRisk(item)} className={`relative overflow-hidden bg-slate-900/50 border ${severity.border} rounded-2xl p-5 cursor-pointer hover:bg-slate-900 transition-all group break-inside-avoid print:bg-white print:border-slate-200 flex flex-col`}>
                                                    <div className="flex items-center justify-between mb-3">
                                                        <span className="text-xs font-mono text-slate-500 bg-slate-800/50 px-2 py-1 rounded border border-slate-800">
                                                            {item.subId}
                                                        </span>
                                                        <div className="text-right">
                                                            <div className="text-xl font-bold text-white leading-none print:text-black">{Math.round(item.riskScore)}</div>
                                                        </div>
                                                    </div>

                                                    <div className="flex-1 mb-3">
                                                        <h3 className="font-bold text-white mb-2 group-hover:text-blue-400 transition-colors text-base line-clamp-3 print:text-black">
                                                            {item.riskStatement}
                                                        </h3>
                                                        <p className="text-xs text-slate-500 line-clamp-2 italic">"{item.question}"</p>
                                                    </div>

                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); setRemediationModalRisk(item); }}
                                                        className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-bold rounded-lg border border-slate-700 transition-colors mt-auto opacity-0 group-hover:opacity-100 print:hidden"
                                                    >
                                                        <PlusCircle size={12} /> Update
                                                    </button>
                                                </div>
                                            )
                                        })}
                                        {colRisks.length === 0 && (
                                            <div className="text-center py-8 text-slate-600 text-sm border border-dashed border-slate-800 rounded-xl">
                                                No {col.label.toLowerCase()}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Right Sidebar - History */}
                <div className="w-full xl:w-80 flex-shrink-0 order-first xl:order-last print:hidden">
                    <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-6 sticky top-6">
                        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                            <History size={20} className="text-blue-400" /> Assessment History
                        </h3>
                        <div className="space-y-3">
                            <div
                                onClick={() => setComparisonId('CURRENT')}
                                className={`p-4 rounded-xl border transition-all cursor-pointer ${comparisonId === 'CURRENT'
                                    ? 'bg-blue-600 border-blue-500 shadow-lg shadow-blue-900/20'
                                    : 'bg-slate-900 border-slate-700 hover:border-slate-500'
                                    }`}
                            >
                                <div className="flex items-center justify-between mb-1">
                                    <span className={`font-bold ${comparisonId === 'CURRENT' ? 'text-white' : 'text-slate-200'}`}>Current Session</span>
                                    {comparisonId === 'CURRENT' && <div className="w-2 h-2 rounded-full bg-white animate-pulse" />}
                                </div>
                                <div className={`text-xs ${comparisonId === 'CURRENT' ? 'text-blue-100' : 'text-slate-500'}`}>
                                    Latest active assessment
                                </div>
                            </div>

                            {assessmentHistory.length === 0 && (
                                <div className="p-4 text-center text-slate-500 text-sm italic border border-dashed border-slate-800 rounded-xl">
                                    No past assessments recorded.
                                </div>
                            )}

                            {assessmentHistory.map((h) => (
                                <div
                                    key={h.id}
                                    className={`group relative p-4 rounded-xl border transition-all ${comparisonId === h.id.toString()
                                        ? 'bg-blue-900/30 border-blue-500/50'
                                        : 'bg-slate-900 border-slate-800 hover:border-slate-600'
                                        }`}
                                >
                                    <div
                                        className="cursor-pointer"
                                        onClick={() => setComparisonId(h.id.toString())}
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

            {/* Modals */}
            <AnimatePresence>
                {/* Detail Modal */}
                {selectedRisk && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm print:hidden" onClick={() => setSelectedRisk(null)}>
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            onClick={e => e.stopPropagation()}
                            className="bg-slate-900 border border-slate-700 w-full max-w-2xl max-h-[80vh] overflow-y-auto rounded-3xl shadow-2xl"
                        >
                            <div className="sticky top-0 bg-slate-900 border-b border-slate-800 p-6 flex items-center justify-between z-10">
                                <h2 className="text-xl font-bold text-white flex items-center gap-3">
                                    <AlertOctagon className="text-red-500" /> Risk Detail
                                </h2>
                                <button onClick={() => setSelectedRisk(null)} className="p-2 hover:bg-slate-800 rounded-full"><X className="text-slate-400" /></button>
                            </div>

                            <div className="p-8 space-y-8">
                                {/* Severity Header */}
                                <div className={`flex items-center justify-between p-4 rounded-xl border ${getSeverity(selectedRisk.riskScore).bg} ${getSeverity(selectedRisk.riskScore).border}`}>
                                    <div className="flex items-center gap-3">
                                        <div className={`p-2 rounded-full ${getSeverity(selectedRisk.riskScore).bg} ${getSeverity(selectedRisk.riskScore).color}`}>
                                            {React.createElement(getSeverity(selectedRisk.riskScore).icon, { size: 24 })}
                                        </div>
                                        <div>
                                            <div className={`font-bold ${getSeverity(selectedRisk.riskScore).color}`}>{getSeverity(selectedRisk.riskScore).label} SEVERITY</div>
                                            <div className="text-sm text-slate-400">Risk Score: {Math.round(selectedRisk.riskScore)}</div>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => { setRemediationModalRisk(selectedRisk); }}
                                        className="flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg border border-slate-700 transition-colors shadow-lg"
                                    >
                                        <PlusCircle size={16} /> Update Status
                                    </button>
                                </div>

                                <div>
                                    <div className="flex items-center gap-3 mb-4">
                                        <span className="px-3 py-1 bg-slate-800 rounded-lg text-sm font-mono text-slate-300">{selectedRisk.subId}</span>
                                        <span className="text-slate-500 font-medium">{selectedRisk.function} &gt; {selectedRisk.domain}</span>
                                    </div>
                                    <h3 className="text-lg text-white font-medium leading-relaxed mb-6">{selectedRisk.question}</h3>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                                            <div className="text-slate-500 text-xs uppercase tracking-wider mb-1">Impact Weight</div>
                                            <div className="text-xl font-bold text-white">{selectedRisk.weight}</div>
                                        </div>
                                        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                                            <div className="text-slate-500 text-xs uppercase tracking-wider mb-1">Current Implementation</div>
                                            <div className="text-xl font-bold text-white">{selectedRisk.answer === 1 ? 'Not Implemented' : selectedRisk.answer === 2 ? 'Partially' : selectedRisk.answer === 3 ? 'Largely Implemented' : selectedRisk.answer === 4 ? 'Fully Implemented' : 'N/A'}</div>
                                        </div>
                                    </div>
                                </div>

                                <div className="border-t border-slate-800 pt-6">
                                    <h4 className="text-lg font-bold text-blue-400 mb-4 flex items-center gap-2"><CheckCircle size={20} /> Remediation Recommendations</h4>
                                    <div className="bg-slate-950 border border-slate-800 p-6 rounded-2xl">
                                        {selectedRisk.remediation ? (
                                            <div className="space-y-4">
                                                {selectedRisk.remediation.split('\n').map((step, i) => (
                                                    <div key={i} className="flex gap-4">
                                                        <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-900/50 text-blue-400 flex items-center justify-center text-xs font-bold border border-blue-900">{i + 1}</span>
                                                        <p className="text-slate-300 leading-relaxed text-sm">{step}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-slate-500 italic">No specific remediation steps available.</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Remediation Update Modal */}
            <AnimatePresence>
                {remediationModalRisk && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm print:hidden" onClick={() => setRemediationModalRisk(null)}>
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            onClick={e => e.stopPropagation()}
                            className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-2xl shadow-2xl p-6"
                        >
                            <h3 className="text-xl font-bold text-white mb-2">Update Risk Status</h3>
                            <p className="text-slate-400 text-sm mb-1">Control ID: <b>{remediationModalRisk.subId}</b></p>
                            <p className="text-slate-300 mb-4 text-sm leading-relaxed">{remediationModalRisk.question}</p>
                            <p className="text-slate-500 text-xs mb-6">Select the new implementation level below:</p>

                            <div className="space-y-3">
                                {[
                                    { score: 1, label: 'Not Implemented', color: 'bg-red-500/10 text-red-500 border-red-500/20 hover:bg-red-500/20' },
                                    { score: 2, label: 'Partially Implemented', color: 'bg-orange-500/10 text-orange-500 border-orange-500/20 hover:bg-orange-500/20' },
                                    { score: 3, label: 'Largely Implemented', color: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20 hover:bg-yellow-500/20' },
                                    { score: 4, label: 'Fully Implemented', color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20 hover:bg-emerald-500/20' }
                                ].map((opt) => (
                                    <button
                                        key={opt.score}
                                        onClick={() => handleRemediationUpdate(opt.score)}
                                        className={`w-full p-4 flex items-center justify-between rounded-xl border transition-all ${opt.color} ${remediationModalRisk.answer === opt.score ? 'ring-2 ring-offset-2 ring-offset-slate-900 ring-blue-500' : ''}`}
                                    >
                                        <span className="font-bold">{opt.score} - {opt.label}</span>
                                        {remediationModalRisk.answer === opt.score && <Check size={20} />}
                                    </button>
                                ))}
                            </div>
                            <div className="mt-6 flex justify-end">
                                <Button variant="ghost" onClick={() => setRemediationModalRisk(null)}>Cancel</Button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Expanded Chart Modal */}
            <AnimatePresence>
                {expandedChart && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-sm" onClick={() => setExpandedChart(null)}>
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            onClick={e => e.stopPropagation()}
                            className="bg-slate-900 border border-slate-700 w-full max-w-5xl h-[80vh] rounded-3xl shadow-2xl overflow-hidden flex flex-col"
                        >
                            <div className="p-6 border-b border-slate-800 flex justify-between items-center">
                                <h2 className="text-2xl font-bold text-white">
                                    {{
                                        'radar': 'Risk Comparison',
                                        'pie': 'Implementation Status',
                                        'radial': 'Overall Compliance',
                                        'bar': 'Risk Intensity',
                                        'area': 'Remediation Trend',
                                        'domains': 'Top Risky Domains'
                                    }[expandedChart] || 'Expanded View'}
                                </h2>
                                <button onClick={() => setExpandedChart(null)} className="p-2 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white"><X size={24} /></button>
                            </div>
                            <div className="flex-1 p-8">
                                <ResponsiveContainer width="100%" height="100%">
                                    {expandedChart === 'radar' && (
                                        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={riskAnalysis}>
                                            <PolarGrid stroke="#334155" />
                                            <PolarAngleAxis dataKey="subject" tick={{ fill: '#e2e8f0', fontSize: 14, fontWeight: 'bold' }} />
                                            <PolarRadiusAxis angle={30} domain={[0, 'auto']} tick={false} axisLine={false} />
                                            <Radar name="Current" dataKey="Risk" stroke="#3b82f6" strokeWidth={3} fill="#3b82f6" fillOpacity={0.4} />
                                            {comparisonId !== 'CURRENT' && <Radar name="Prior" dataKey="Prior" stroke="#94a3b8" strokeWidth={2} fill="#94a3b8" fillOpacity={0.1} strokeDasharray="4 4" />}
                                            <Legend wrapperStyle={{ fontSize: '14px', paddingTop: '20px' }} />
                                            <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '14px', padding: '12px' }} itemStyle={{ color: '#e2e8f0' }} />
                                        </RadarChart>
                                    )}
                                    {expandedChart === 'pie' && (
                                        <PieChart>
                                            <Pie data={complianceStats} innerRadius={120} outerRadius={180} paddingAngle={5} dataKey="value" label>
                                                {complianceStats.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />)}
                                            </Pie>
                                            {comparisonId !== 'CURRENT' && complianceStatsComparison && (
                                                <Pie data={complianceStatsComparison} innerRadius={80} outerRadius={110} paddingAngle={5} dataKey="value">
                                                    {complianceStatsComparison.map((entry, index) => <Cell key={`cell-prior-${index}`} fill={entry.color} stroke="none" />)}
                                                </Pie>
                                            )}
                                            <Legend wrapperStyle={{ fontSize: '14px', paddingTop: '20px' }} />
                                            <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '14px' }} itemStyle={{ color: '#e2e8f0' }} />
                                        </PieChart>
                                    )}
                                    {expandedChart === 'radial' && (
                                        <div className="w-full h-full relative flex items-center justify-center">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <PieChart>
                                                    <Pie
                                                        data={overallScore}
                                                        cx="50%"
                                                        cy="50%"
                                                        innerRadius={200}
                                                        outerRadius={280}
                                                        startAngle={90}
                                                        endAngle={-270}
                                                        dataKey="value"
                                                        stroke="none"
                                                    >
                                                        {overallScore.map((entry, index) => (
                                                            <Cell key={`cell-${index}`} fill={entry.color} cornerRadius={20} />
                                                        ))}
                                                    </Pie>
                                                </PieChart>
                                            </ResponsiveContainer>
                                            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                                <span className="text-8xl font-bold text-white">{overallScore[0].value}%</span>
                                                <span className="text-xl text-slate-400 mt-2">Overall Compliance</span>
                                            </div>
                                        </div>
                                    )}
                                    {expandedChart === 'bar' && (
                                        <BarChart data={riskAnalysis} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                                            <XAxis dataKey="subject" stroke="#94a3b8" tick={{ fill: '#e2e8f0', fontSize: 14 }} axisLine={false} tickLine={false} />
                                            <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 14 }} axisLine={false} tickLine={false} />
                                            <Tooltip cursor={{ fill: '#1e293b', opacity: 0.4 }} contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '14px' }} itemStyle={{ color: '#e2e8f0' }} />
                                            <Bar dataKey="Risk" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
                                        </BarChart>
                                    )}
                                    {expandedChart === 'area' && (
                                        <AreaChart data={trendData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                                            <defs>
                                                <linearGradient id="colorRisksLarge" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                                                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                                            <XAxis dataKey="date" stroke="#94a3b8" tick={{ fill: '#e2e8f0', fontSize: 14 }} axisLine={false} tickLine={false} />
                                            <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 14 }} axisLine={false} tickLine={false} />
                                            <Tooltip cursor={{ stroke: '#10b981', strokeWidth: 2 }} contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '14px' }} itemStyle={{ color: '#10b981' }} />
                                            <Legend wrapperStyle={{ fontSize: '14px', paddingTop: '20px' }} />
                                            <Area type="monotone" dataKey="risks" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorRisksLarge)" name="Active Risks Trend" />
                                        </AreaChart>
                                    )}
                                    {expandedChart === 'domains' && (
                                        <BarChart layout="vertical" data={topDomains} margin={{ top: 20, right: 30, left: 100, bottom: 5 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
                                            <XAxis type="number" stroke="#94a3b8" />
                                            <YAxis dataKey="name" type="category" width={150} stroke="#94a3b8" tick={{ fill: '#e2e8f0', fontSize: 14 }} axisLine={false} tickLine={false} />
                                            <Tooltip cursor={{ fill: '#1e293b', opacity: 0.4 }} contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '14px' }} itemStyle={{ color: '#e2e8f0' }} />
                                            <Legend wrapperStyle={{ fontSize: '14px', paddingTop: '10px' }} />
                                            <Bar dataKey="score" fill="#f97316" radius={[0, 8, 8, 0]} name="Current Risk" />
                                            {comparisonId !== 'CURRENT' && (
                                                <Bar dataKey="priorScore" fill="#94a3b8" radius={[0, 8, 8, 0]} name="Prior Risk" />
                                            )}
                                        </BarChart>
                                    )}
                                </ResponsiveContainer>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Status Modal - Reuse existing */}
            <AnimatePresence>
                {(reportStatus === 'SUCCESS' || reportStatus === 'ERROR') && (
                    <div className="fixed inset-0 z-[60] flex items-end sm:items-start justify-center p-4 sm:p-10 pointer-events-none">
                        <motion.div
                            initial={{ opacity: 0, y: 50, scale: 0.9 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 20, scale: 0.95 }}
                            className={`pointer-events-auto px-6 py-4 rounded-2xl shadow-2xl border flex items-center gap-4 ${reportStatus === 'SUCCESS'
                                ? 'bg-emerald-950/90 border-emerald-500/50 text-white'
                                : 'bg-red-950/90 border-red-500/50 text-white'
                                }`}
                        >
                            {reportStatus === 'SUCCESS' ? (
                                <>
                                    <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center">
                                        <Check className="text-emerald-400" size={24} />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-emerald-100">Report Generating</h4>
                                        <p className="text-xs text-emerald-300">Report is generating and will be sent to your mail.</p>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center">
                                        <AlertTriangle className="text-red-400" size={24} />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-red-100">
                                            {!isAssessmentComplete() ? 'Incomplete Assessment' : 'Transmission Failed'}
                                        </h4>
                                        <p className="text-xs text-red-300">
                                            {!isAssessmentComplete()
                                                ? 'Complete all controls before generating reports.'
                                                : 'Could not connect to webhook.'}
                                        </p>
                                    </div>
                                </>
                            )}
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </Layout>
    );
};

export default RiskReview;
