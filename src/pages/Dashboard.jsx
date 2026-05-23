import React, { useMemo } from 'react';
import { useData } from '../context/DataContext';
import Layout from '../components/Layout';
import Button from '../components/Button';
import { PieChart, Pie, Cell, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { ArrowRight, AlertTriangle, TrendingUp, Activity, Target, FileCheck, Package, Shield } from 'lucide-react';
import { motion } from 'framer-motion';
import { generateExecutiveSummary } from '../lib/utils';
import { calculateAssetRisk } from '../lib/riskCalculation';

const Dashboard = () => {
    const { nistData, evaluationAnswers, domainMultipliers, lastAssessmentDate, assessmentHistory, assets } = useData();

    // --- Metrics Calculations ---
    const totalControls = nistData.length;
    const answeredControls = Object.keys(evaluationAnswers).length;
    const progress = Math.round((answeredControls / totalControls) * 100) || 0;

    // Compliance Score: Average of (Answer / 4) * 100
    const currentScore = Object.values(evaluationAnswers).reduce((acc, val) => acc + val, 0);
    const maxScore = answeredControls * 4;
    const complianceScore = answeredControls > 0 ? Math.round((currentScore / maxScore) * 100) : 0;

    // Risk Stats for Summary
    const highRisks = nistData.filter(item => {
        const answer = evaluationAnswers[item.subId] || 1;
        const multiplier = domainMultipliers[item.domain] || 1;
        const gap = 4 - answer;
        const risk = gap * multiplier * item.weight;
        return risk > 20; // Generic threshold
    }).length;

    // Logic to find worst functions for summary (highest risk)
    const worstFunctions = useMemo(() => {
        const groups = {};
        const functions = ['GOVERN', 'IDENTIFY', 'PROTECT', 'DETECT', 'RESPOND', 'RECOVER'];
        functions.forEach(f => groups[f] = { totalRisk: 0, maxRisk: 0 });

        nistData.forEach(item => {
            const ans = evaluationAnswers[item.subId] || 1;
            const mult = domainMultipliers[item.domain] || 1;
            const gap = 4 - ans;
            const risk = gap * mult * item.weight;
            const key = item.function.toUpperCase();
            if (groups[key]) {
                groups[key].totalRisk += risk;
                groups[key].maxRisk += (3 * mult * item.weight);
            }
        });

        // Highest risk percentage = worst function
        const scores = Object.keys(groups).map(k => ({
            name: k,
            riskPct: groups[k].maxRisk > 0 ? (groups[k].totalRisk / groups[k].maxRisk) : 0
        }));
        scores.sort((a, b) => b.riskPct - a.riskPct);
        return scores.slice(0, 2).map(s => s.name);
    }, [nistData, evaluationAnswers, domainMultipliers]);

    const executiveSummary = useMemo(() =>
        generateExecutiveSummary(complianceScore, highRisks, worstFunctions),
        [complianceScore, highRisks, worstFunctions]);

    // Data for Charts
    const statusData = [
        { name: 'Compliant', value: complianceScore },
        { name: 'Gap', value: 100 - complianceScore }
    ];
    const COLORS = ['#3b82f6', '#1e293b'];

    // History Trend
    const trendData = assessmentHistory.map((h, i) => ({
        name: `Scan ${i + 1}`,
        score: Object.values(h.answers).reduce((acc, v) => acc + v, 0) / (Object.keys(h.answers).length * 4) * 100
    }));

    // Asset Risk Metrics
    const assetMetrics = useMemo(() => {
        if (!assets || assets.length === 0) {
            return {
                totalAssets: 0,
                totalThreats: 0,
                criticalRisks: 0,
                highRisks: 0,
                topRiskyAssets: []
            };
        }

        let totalThreats = 0;
        let criticalRisks = 0;
        let highRisks = 0;
        const assetRisks = [];

        assets.forEach(asset => {
            const threats = asset.threats || [];
            totalThreats += threats.length;

            threats.forEach(threat => {
                if (threat.riskLevel === 'critical') criticalRisks++;
                if (threat.riskLevel === 'high') highRisks++;
            });

            // Calculate overall asset risk
            const assetRisk = calculateAssetRisk(threats);
            assetRisks.push({
                name: asset.name,
                type: asset.type,
                criticality: asset.criticality,
                riskLevel: assetRisk.overallRiskLevel,
                riskScore: assetRisk.highestRiskScore,
                threatCount: threats.length
            });
        });

        // Sort by risk score and get top 5
        assetRisks.sort((a, b) => b.riskScore - a.riskScore);
        const topRiskyAssets = assetRisks.slice(0, 5);

        return {
            totalAssets: assets.length,
            totalThreats,
            criticalRisks,
            highRisks,
            topRiskyAssets
        };
    }, [assets]);

    return (
        <Layout>
            <div className="mb-8">
                <h1 className="text-4xl font-bold text-white mb-2">Security Dashboard</h1>
                <p className="text-slate-400">Overview of your NIST CSF 2.0 Compliance Posture</p>
            </div>

            {/* Executive Summary Card */}
            {progress > 0 && (
                <div className="mb-8 bg-blue-900/10 border border-blue-900/30 p-6 rounded-3xl">
                    <h3 className="text-xl font-bold text-blue-400 mb-2 flex items-center gap-2">
                        <FileCheck size={24} /> Executive Summary
                    </h3>
                    <p className="text-slate-300 leading-relaxed text-lg">
                        {executiveSummary}
                    </p>
                </div>
            )}

            {/* Hero Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-slate-900 border border-slate-800 p-6 rounded-3xl relative overflow-hidden group">
                    <div className="absolute right-0 top-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Target size={100} className="text-blue-500" />
                    </div>
                    <div className="relative z-10">
                        <p className="text-slate-500 text-sm font-bold uppercase tracking-wider mb-1">Compliance Score</p>
                        <h3 className="text-4xl font-bold text-white mb-2">{complianceScore}%</h3>
                        <div className="flex items-center text-xs font-bold text-green-400 bg-green-500/10 inline-block px-2 py-1 rounded">
                            <TrendingUp size={12} className="mr-1" /> Target: 85%
                        </div>
                    </div>
                    <div className="absolute bottom-0 left-0 w-full h-1 bg-slate-800">
                        <div className="h-full bg-blue-500" style={{ width: `${complianceScore}%` }} />
                    </div>
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-slate-900 border border-slate-800 p-6 rounded-3xl group">
                    <div className="flex items-start justify-between mb-4">
                        <div>
                            <p className="text-slate-500 text-sm font-bold uppercase tracking-wider mb-1">Critical Risks</p>
                            <h3 className="text-4xl font-bold text-white">{highRisks}</h3>
                        </div>
                        <div className="p-3 bg-red-500/20 rounded-2xl text-red-500 group-hover:scale-110 transition-transform">
                            <AlertTriangle size={24} />
                        </div>
                    </div>
                    <p className="text-slate-400 text-sm">Requires immediate attention</p>
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-slate-900 border border-slate-800 p-6 rounded-3xl group">
                    <div className="flex items-start justify-between mb-4">
                        <div>
                            <p className="text-slate-500 text-sm font-bold uppercase tracking-wider mb-1">Controls Reviewed</p>
                            <h3 className="text-4xl font-bold text-white">{answeredControls} <span className="text-xl text-slate-500">/ {totalControls}</span></h3>
                        </div>
                        <div className="p-3 bg-purple-500/20 rounded-2xl text-purple-500 group-hover:scale-110 transition-transform">
                            <Activity size={24} />
                        </div>
                    </div>
                    <p className="text-slate-400 text-sm">{progress}% Complete</p>
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="bg-slate-900 border border-slate-800 p-6 rounded-3xl flex flex-col justify-between group">
                    <div>
                        <h3 className="text-xl font-bold text-white mb-2">Assessment Status</h3>
                        <p className="text-slate-400 text-sm mb-4">
                            {progress === 100 ? 'Assessment Completed' : (progress > 0 ? 'In Progress' : 'Ready to Start')}
                        </p>
                    </div>

                    {progress === 100 ? (
                        <Button
                            onClick={() => window.location.href = '/evaluation'}
                            className="bg-sky-500 hover:bg-sky-600 text-white border-none w-full flex items-center justify-center gap-3 font-bold"
                        >
                            Start New Scan <ArrowRight size={18} />
                        </Button>
                    ) : progress > 0 ? (
                        <Button
                            onClick={() => window.location.href = '/evaluation'}
                            className="bg-emerald-500 hover:bg-emerald-600 text-white border-none w-full flex items-center justify-center gap-3 font-bold"
                        >
                            Resume Scan <ArrowRight size={18} />
                        </Button>
                    ) : (
                        <Button
                            onClick={() => window.location.href = '/evaluation'}
                            className="bg-blue-600 hover:bg-blue-700 text-white border-none w-full flex items-center justify-center gap-3 font-bold"
                        >
                            Start First Scan <ArrowRight size={18} />
                        </Button>
                    )}
                </motion.div>
            </div>

            {/* Asset Risk Overview */}
            {assetMetrics.totalAssets > 0 && (
                <div className="mb-8">
                    <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                        <Package size={28} className="text-blue-500" />
                        Asset Risk Overview
                    </h2>

                    {/* Asset Summary Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-slate-400 text-sm">Total Assets</span>
                                <Package className="text-blue-500" size={20} />
                            </div>
                            <div className="text-3xl font-bold text-white">{assetMetrics.totalAssets}</div>
                        </div>

                        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-slate-400 text-sm">Total Threats</span>
                                <AlertTriangle className="text-orange-500" size={20} />
                            </div>
                            <div className="text-3xl font-bold text-white">{assetMetrics.totalThreats}</div>
                        </div>

                        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-slate-400 text-sm">Critical Risks</span>
                                <Shield className="text-red-500" size={20} />
                            </div>
                            <div className="text-3xl font-bold text-white">{assetMetrics.criticalRisks}</div>
                        </div>

                        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-slate-400 text-sm">High Risks</span>
                                <Shield className="text-orange-500" size={20} />
                            </div>
                            <div className="text-3xl font-bold text-white">{assetMetrics.highRisks}</div>
                        </div>
                    </div>

                    {/* Top Risky Assets */}
                    {assetMetrics.topRiskyAssets.length > 0 && (
                        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
                            <h3 className="text-lg font-bold text-white mb-4">Top Risky Assets</h3>
                            <div className="space-y-3">
                                {assetMetrics.topRiskyAssets.map((asset, idx) => (
                                    <div key={idx} className="flex items-center justify-between p-3 bg-slate-800/50 rounded-xl hover:bg-slate-800 transition-colors">
                                        <div className="flex items-center gap-3 flex-1">
                                            <div className="w-8 h-8 rounded-lg bg-slate-700 flex items-center justify-center text-slate-300 font-bold text-sm">
                                                {idx + 1}
                                            </div>
                                            <div className="flex-1">
                                                <div className="text-white font-medium">{asset.name}</div>
                                                <div className="text-xs text-slate-400 capitalize">
                                                    {asset.type} • {asset.criticality} criticality • {asset.threatCount} {asset.threatCount === 1 ? 'threat' : 'threats'}
                                                </div>
                                            </div>
                                        </div>
                                        <div className={`px-3 py-1 rounded-lg text-sm font-bold capitalize ${asset.riskLevel === 'critical' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                                                asset.riskLevel === 'high' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' :
                                                    asset.riskLevel === 'medium' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' :
                                                        'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                                            }`}>
                                            {asset.riskLevel}
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <Button
                                onClick={() => window.location.href = '/assets'}
                                variant="secondary"
                                className="w-full mt-4"
                            >
                                View All Assets <ArrowRight size={18} />
                            </Button>
                        </div>
                    )}
                </div>
            )}

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Progress Chart */}
                <div className="lg:col-span-2 bg-slate-900 border border-slate-800 p-8 rounded-3xl">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h3 className="text-xl font-bold text-white">Compliance Trend</h3>
                            <p className="text-slate-400 text-sm">Historical performance over last scans</p>
                        </div>
                    </div>

                    <div className="h-[300px] w-full">
                        {trendData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={trendData}>
                                    <defs>
                                        <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                                    <XAxis dataKey="name" stroke="#475569" tickLine={false} axisLine={false} />
                                    <YAxis stroke="#475569" tickLine={false} axisLine={false} domain={[0, 100]} />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px' }}
                                        itemStyle={{ color: '#e2e8f0' }}
                                    />
                                    <Area type="monotone" dataKey="score" stroke="#3b82f6" fillOpacity={1} fill="url(#colorScore)" strokeWidth={3} />
                                </AreaChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full flex items-center justify-center text-slate-500 border-2 border-dashed border-slate-800 rounded-xl">
                                No historical data available yet
                            </div>
                        )}
                    </div>
                </div>

                {/* Status Donut */}
                <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl flex flex-col items-center justify-center">
                    <h3 className="text-xl font-bold text-white mb-2">Overall Status</h3>
                    <div className="h-[250px] w-full relative">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={statusData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={80}
                                    outerRadius={100}
                                    paddingAngle={5}
                                    dataKey="value"
                                    stroke="none"
                                >
                                    {statusData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} cornerRadius={10} />
                                    ))}
                                </Pie>
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                            <span className="text-4xl font-bold text-white">{complianceScore}%</span>
                            <span className="text-xs text-slate-500 uppercase tracking-wider font-bold">Compliant</span>
                        </div>
                    </div>
                    <div className="flex gap-4 mt-4">
                        <div className="flex items-center gap-2 text-sm text-slate-400">
                            <div className="w-3 h-3 rounded-full bg-blue-500" /> Compliant
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-400">
                            <div className="w-3 h-3 rounded-full bg-slate-800" /> Gap
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default Dashboard;
