import React, { useState, useMemo, useRef } from 'react';
import { useData } from '../context/DataContext';
import Layout from '../components/Layout';
import Button from '../components/Button';
import RiskMatrix from '../components/RiskMatrix';
import AssetModal from '../components/AssetModal';
import ThreatModal from '../components/ThreatModal';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus, Package, Server, Database, Cloud, Users,
    AlertTriangle, Shield, FileText, Download, Upload,
    Edit2, Trash2, ChevronDown, ChevronRight, X, Brain
} from 'lucide-react';
import { ASSET_TYPES, CRITICALITY_LEVELS, getAllThreats, LIKELIHOOD_SCALE, IMPACT_SCALE } from '../lib/threats';
import { calculateRiskScore, classifyRisk, getRiskLevelConfig, generateRecommendedActions, calculateAssetRisk } from '../lib/riskCalculation';
import { generateAssetReport, exportAsJSON, exportAsCSV, exportAsText } from '../lib/assetExport';
import { parseAssetCSV, validateImportedAssets, downloadCSVTemplate } from '../lib/assetImport';
import { analyzeAssets, processAnalysisResponse } from '../lib/assetAnalysis';

const Assets = () => {
    const { assets, addAsset, addAssets, updateAsset, deleteAsset, addThreatToAsset, updateThreatInAsset, deleteThreatFromAsset, user } = useData();

    const [showAssetModal, setShowAssetModal] = useState(false);
    const [showThreatModal, setShowThreatModal] = useState(false);
    const [editingAsset, setEditingAsset] = useState(null);
    const [selectedAsset, setSelectedAsset] = useState(null);
    const [editingThreat, setEditingThreat] = useState(null);
    const [expandedAssets, setExpandedAssets] = useState(new Set());
    const [showExportMenu, setShowExportMenu] = useState(false);
    const [importing, setImporting] = useState(false);
    const [importError, setImportError] = useState(null);
    const fileInputRef = useRef(null);
    const [analyzing, setAnalyzing] = useState(false);
    const [analysisSummary, setAnalysisSummary] = useState(null);
    const [analysisError, setAnalysisError] = useState(null);

    // Asset form state
    const [assetForm, setAssetForm] = useState({
        name: '',
        type: 'hardware',
        description: '',
        owner: '',
        department: '',
        location: '',
        criticality: 'medium',
        businessValue: 3,
        threats: []
    });

    // Threat form state
    const [threatForm, setThreatForm] = useState({
        threatId: '',
        name: '',
        category: 'cyber',
        description: '',
        likelihood: 3,
        impact: 3,
        existingControls: '',
        recommendedActions: []
    });

    // Calculate summary statistics
    const summary = useMemo(() => {
        const stats = {
            total: assets.length,
            byType: {},
            byCriticality: {},
            riskDistribution: { critical: 0, high: 0, medium: 0, low: 0 },
            totalThreats: 0
        };

        assets.forEach(asset => {
            // Count by type
            stats.byType[asset.type] = (stats.byType[asset.type] || 0) + 1;

            // Count by criticality
            stats.byCriticality[asset.criticality] = (stats.byCriticality[asset.criticality] || 0) + 1;

            // Calculate risk distribution
            if (asset.threats) {
                stats.totalThreats += asset.threats.length;
                asset.threats.forEach(threat => {
                    stats.riskDistribution[threat.riskLevel]++;
                });
            }
        });

        return stats;
    }, [assets]);

    // Handle asset modal
    const openAssetModal = (asset = null) => {
        if (asset) {
            setEditingAsset(asset);
            setAssetForm(asset);
        } else {
            setEditingAsset(null);
            setAssetForm({
                name: '',
                type: 'hardware',
                description: '',
                owner: '',
                department: '',
                location: '',
                criticality: 'medium',
                businessValue: 3,
                threats: []
            });
        }
        setShowAssetModal(true);
    };

    const closeAssetModal = () => {
        setShowAssetModal(false);
        setEditingAsset(null);
    };

    const handleSaveAsset = () => {
        if (!assetForm.name.trim()) {
            alert('Please enter an asset name');
            return;
        }

        if (editingAsset) {
            updateAsset(editingAsset.id, assetForm);
        } else {
            addAsset(assetForm);
        }

        closeAssetModal();
    };

    const handleDeleteAsset = (id) => {
        if (window.confirm('Are you sure you want to delete this asset? This will also remove all associated threats.')) {
            deleteAsset(id);
        }
    };

    // Handle threat modal
    const openThreatModal = (asset, threat = null) => {
        setSelectedAsset(asset);

        if (threat) {
            setEditingThreat(threat);
            setThreatForm({
                threatId: threat.threatId || '',
                name: threat.name,
                category: threat.category || 'cyber',
                description: threat.description || '',
                likelihood: threat.likelihood,
                impact: threat.impact,
                existingControls: (threat.existingControls || []).join(', '),
                recommendedActions: threat.recommendedActions || []
            });
        } else {
            setEditingThreat(null);
            setThreatForm({
                threatId: '',
                name: '',
                category: 'cyber',
                description: '',
                likelihood: 3,
                impact: 3,
                existingControls: '',
                recommendedActions: []
            });
        }

        setShowThreatModal(true);
    };

    const closeThreatModal = () => {
        setShowThreatModal(false);
        setSelectedAsset(null);
        setEditingThreat(null);
    };

    const handleSelectPredefinedThreat = (threatId) => {
        const threat = getAllThreats().find(t => t.id === threatId);
        if (threat) {
            setThreatForm({
                ...threatForm,
                threatId: threat.id,
                name: threat.name,
                category: threat.category,
                description: threat.description,
                likelihood: threat.defaultLikelihood,
                impact: threat.defaultImpact
            });
        }
    };

    const handleSaveThreat = () => {
        if (!threatForm.name.trim()) {
            alert('Please enter a threat name');
            return;
        }

        const riskScore = calculateRiskScore(threatForm.likelihood, threatForm.impact);
        const riskLevel = classifyRisk(riskScore, selectedAsset.criticality);
        const recommendedActions = generateRecommendedActions(
            { category: threatForm.category },
            riskLevel
        );

        const threatData = {
            threatId: threatForm.threatId,
            name: threatForm.name,
            category: threatForm.category,
            description: threatForm.description,
            likelihood: threatForm.likelihood,
            impact: threatForm.impact,
            riskScore,
            riskLevel,
            existingControls: threatForm.existingControls.split(',').map(c => c.trim()).filter(c => c),
            recommendedActions
        };

        if (editingThreat) {
            updateThreatInAsset(selectedAsset.id, editingThreat.id, threatData);
        } else {
            addThreatToAsset(selectedAsset.id, threatData);
        }

        closeThreatModal();
    };

    const handleDeleteThreat = (assetId, threatId) => {
        if (window.confirm('Are you sure you want to delete this threat?')) {
            deleteThreatFromAsset(assetId, threatId);
        }
    };

    // Toggle asset expansion
    const toggleAssetExpansion = (assetId) => {
        const newExpanded = new Set(expandedAssets);
        if (newExpanded.has(assetId)) {
            newExpanded.delete(assetId);
        } else {
            newExpanded.add(assetId);
        }
        setExpandedAssets(newExpanded);
    };

    // Export functions
    const handleExport = (format) => {
        const reportData = generateAssetReport(assets, user);
        const timestamp = new Date().toISOString().split('T')[0];

        switch (format) {
            case 'json':
                exportAsJSON(reportData, `asset-risk-report-${timestamp}.json`);
                break;
            case 'csv':
                exportAsCSV(reportData, `asset-risk-report-${timestamp}.csv`);
                break;
            case 'text':
                exportAsText(reportData, `asset-risk-report-${timestamp}.txt`);
                break;
            default:
                break;
        }

        setShowExportMenu(false);
    };

    // Handle CSV import
    const handleImportClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileSelect = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setImporting(true);
        setImportError(null);

        try {
            const parsedAssets = await parseAssetCSV(file);
            const { valid, errors } = validateImportedAssets(parsedAssets);

            if (errors.length > 0) {
                setImportError(`Import completed with ${errors.length} error(s):\n${errors.slice(0, 5).join('\n')}${errors.length > 5 ? '\n...' : ''}`);
            }

            // Add valid assets without auto-generated threats (bulk operation)
            const assetsToAdd = valid.map(asset => ({
                ...asset,
                threats: []
            }));
            addAssets(assetsToAdd);

            if (valid.length > 0) {
                alert(`Successfully imported ${valid.length} asset(s)${errors.length > 0 ? ` (${errors.length} rows skipped)` : ''}`);
            }
        } catch (error) {
            setImportError(error.message);
            alert(`Import failed: ${error.message}`);
        } finally {
            setImporting(false);
            // Reset file input
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    // Handle Asset Analysis
    const handleAnalyzeAssets = async () => {
        if (assets.length === 0) {
            alert('No assets to analyze. Please add or import assets first.');
            return;
        }

        setAnalyzing(true);
        setAnalysisError(null);
        setAnalysisSummary(null);

        try {
            // Send assets to webhook for analysis
            const response = await analyzeAssets(assets);

            // Process the response
            const { summary, assetThreatsMap, totalVulnerabilities } = processAnalysisResponse(response, assets);

            // Add threats to assets
            let threatsAdded = 0;
            Object.keys(assetThreatsMap).forEach(assetId => {
                const threats = assetThreatsMap[assetId];
                threats.forEach(threat => {
                    addThreatToAsset(assetId, threat);
                    threatsAdded++;
                });
            });

            // Set summary for display
            setAnalysisSummary(summary);

            alert(`Analysis complete! Added ${threatsAdded} vulnerabilities to ${Object.keys(assetThreatsMap).length} assets.`);
        } catch (error) {
            setAnalysisError(error.message);
            alert(`Analysis failed: ${error.message}`);
        } finally {
            setAnalyzing(false);
        }
    };

    // Get icon for asset type
    const getAssetIcon = (type) => {
        const icons = {
            hardware: Server,
            software: Package,
            data: Database,
            service: Cloud,
            people: Users
        };
        return icons[type] || Package;
    };

    return (
        <Layout>
            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-white">Asset Management</h1>
                        <p className="text-slate-400 mt-1">Manage your organization's assets and assess risks</p>
                    </div>

                    <div className="flex gap-3">
                        <Button
                            variant="secondary"
                            onClick={handleImportClick}
                            disabled={importing}
                        >
                            <Upload size={18} className="mr-2" /> {importing ? 'Importing...' : 'Import CSV'}
                        </Button>

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".csv"
                            onChange={handleFileSelect}
                            className="hidden"
                        />

                        <Button
                            onClick={handleAnalyzeAssets}
                            disabled={assets.length === 0 || analyzing}
                            className="bg-purple-600 hover:bg-purple-700 text-white border-none"
                        >
                            {analyzing ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                                    Analyzing...
                                </>
                            ) : (
                                <>
                                    <Brain size={18} className="mr-2" />
                                    Analyze My Assets
                                </>
                            )}
                        </Button>

                        <div className="relative">
                            <Button
                                variant="secondary"
                                onClick={() => setShowExportMenu(!showExportMenu)}
                                disabled={assets.length === 0}
                            >
                                <Download size={18} className="mr-2" /> Export Report
                            </Button>

                            {showExportMenu && (
                                <div className="absolute right-0 mt-2 w-56 bg-slate-900 border border-slate-700 rounded-xl shadow-xl z-10">
                                    <button
                                        onClick={() => handleExport('json')}
                                        className="w-full px-4 py-2 text-left text-white hover:bg-slate-800 rounded-t-xl transition-colors"
                                    >
                                        Export as JSON
                                    </button>
                                    <button
                                        onClick={() => handleExport('csv')}
                                        className="w-full px-4 py-2 text-left text-white hover:bg-slate-800 transition-colors"
                                    >
                                        Export as CSV
                                    </button>
                                    <button
                                        onClick={() => handleExport('text')}
                                        className="w-full px-4 py-2 text-left text-white hover:bg-slate-800 transition-colors"
                                    >
                                        Export as Text
                                    </button>
                                    <div className="border-t border-slate-700 my-1"></div>
                                    <button
                                        onClick={() => { downloadCSVTemplate(); setShowExportMenu(false); }}
                                        className="w-full px-4 py-2 text-left text-blue-400 hover:bg-slate-800 rounded-b-xl transition-colors"
                                    >
                                        Download CSV Template
                                    </button>
                                </div>
                            )}
                        </div>

                        <Button onClick={() => openAssetModal()}>
                            <Plus size={18} className="mr-2" /> Add Asset
                        </Button>
                    </div>
                </div>

                {/* Analysis Summary */}
                <AnimatePresence>
                    {analysisSummary && (
                        <motion.div
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="bg-purple-900/20 border border-purple-500/30 rounded-2xl p-6 mb-6"
                        >
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-2">
                                        <Brain className="text-purple-400" size={24} />
                                        <h3 className="text-lg font-bold text-purple-400">AI Analysis Summary</h3>
                                    </div>
                                    <p className="text-slate-300 leading-relaxed">{analysisSummary}</p>
                                </div>
                                <button
                                    onClick={() => setAnalysisSummary(null)}
                                    className="text-slate-400 hover:text-white transition-colors"
                                >
                                    <X size={20} />
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Analysis Error */}
                <AnimatePresence>
                    {analysisError && (
                        <motion.div
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="bg-red-900/20 border border-red-500/30 rounded-2xl p-4 mb-6"
                        >
                            <div className="flex items-start justify-between">
                                <div className="flex items-center gap-2">
                                    <AlertTriangle className="text-red-400" size={20} />
                                    <p className="text-red-300">{analysisError}</p>
                                </div>
                                <button
                                    onClick={() => setAnalysisError(null)}
                                    className="text-slate-400 hover:text-white transition-colors"
                                >
                                    <X size={16} />
                                </button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-slate-400 text-sm">Total Assets</span>
                            <Package className="text-blue-500" size={20} />
                        </div>
                        <div className="text-3xl font-bold text-white">{summary.total}</div>
                    </div>

                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-slate-400 text-sm">Total Threats</span>
                            <AlertTriangle className="text-orange-500" size={20} />
                        </div>
                        <div className="text-3xl font-bold text-white">{summary.totalThreats}</div>
                    </div>

                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-slate-400 text-sm">Critical Risks</span>
                            <Shield className="text-red-500" size={20} />
                        </div>
                        <div className="text-3xl font-bold text-white">{summary.riskDistribution.critical}</div>
                    </div>

                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-slate-400 text-sm">High Risks</span>
                            <Shield className="text-orange-500" size={20} />
                        </div>
                        <div className="text-3xl font-bold text-white">{summary.riskDistribution.high}</div>
                    </div>
                </div>

                {/* Risk Matrix */}
                {assets.length > 0 && <RiskMatrix assets={assets} />}

                {/* Assets List */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                    <h2 className="text-xl font-bold text-white mb-4">Asset Inventory</h2>

                    {assets.length === 0 ? (
                        <div className="text-center py-12">
                            <Package className="mx-auto text-slate-600 mb-4" size={48} />
                            <p className="text-slate-400 mb-4">No assets added yet</p>
                            <Button onClick={() => openAssetModal()}>
                                <Plus size={18} className="mr-2" /> Add Your First Asset
                            </Button>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {assets.map(asset => {
                                const AssetIcon = getAssetIcon(asset.type);
                                const isExpanded = expandedAssets.has(asset.id);
                                const assetRisk = calculateAssetRisk(asset.threats || []);
                                const riskConfig = getRiskLevelConfig(assetRisk.overallRiskLevel);

                                return (
                                    <div key={asset.id} className="border border-slate-700 rounded-xl overflow-hidden">
                                        {/* Asset Header */}
                                        <div className="p-4 bg-slate-800/50 flex items-center justify-between">
                                            <div className="flex items-center gap-4 flex-1">
                                                <button
                                                    onClick={() => toggleAssetExpansion(asset.id)}
                                                    className="text-slate-400 hover:text-white transition-colors"
                                                >
                                                    {isExpanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                                                </button>

                                                <div className={`p-2 rounded-lg ${riskConfig.bgColor}`}>
                                                    <AssetIcon className={riskConfig.textColor} size={24} />
                                                </div>

                                                <div className="flex-1">
                                                    <h3 className="text-white font-bold">{asset.name}</h3>
                                                    <div className="flex items-center gap-3 mt-1">
                                                        <span className="text-xs text-slate-400 capitalize">{asset.type}</span>
                                                        <span className={`text-xs px-2 py-0.5 rounded-full ${asset.criticality === 'critical' ? 'bg-red-500/20 text-red-400' :
                                                            asset.criticality === 'high' ? 'bg-orange-500/20 text-orange-400' :
                                                                asset.criticality === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                                                                    'bg-blue-500/20 text-blue-400'
                                                            }`}>
                                                            {asset.criticality}
                                                        </span>
                                                        {asset.threats && asset.threats.length > 0 && (
                                                            <span className="text-xs text-slate-400">
                                                                {asset.threats.length} {asset.threats.length === 1 ? 'threat' : 'threats'}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className={`px-3 py-1 rounded-lg ${riskConfig.bgColor} ${riskConfig.borderColor} border`}>
                                                    <span className={`text-sm font-bold ${riskConfig.textColor} capitalize`}>
                                                        {assetRisk.overallRiskLevel} Risk
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2 ml-4">
                                                <button
                                                    onClick={() => openAssetModal(asset)}
                                                    className="p-2 text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors"
                                                    title="Edit Asset"
                                                >
                                                    <Edit2 size={18} />
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteAsset(asset.id)}
                                                    className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                                                    title="Delete Asset"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </div>

                                        {/* Expanded Content */}
                                        <AnimatePresence>
                                            {isExpanded && (
                                                <motion.div
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: 'auto', opacity: 1 }}
                                                    exit={{ height: 0, opacity: 0 }}
                                                    transition={{ duration: 0.2 }}
                                                    className="border-t border-slate-700"
                                                >
                                                    <div className="p-4 space-y-4">
                                                        {/* Asset Details */}
                                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                                            {asset.owner && (
                                                                <div>
                                                                    <span className="text-xs text-slate-500">Owner</span>
                                                                    <p className="text-sm text-white">{asset.owner}</p>
                                                                </div>
                                                            )}
                                                            {asset.department && (
                                                                <div>
                                                                    <span className="text-xs text-slate-500">Department</span>
                                                                    <p className="text-sm text-white">{asset.department}</p>
                                                                </div>
                                                            )}
                                                            {asset.location && (
                                                                <div>
                                                                    <span className="text-xs text-slate-500">Location</span>
                                                                    <p className="text-sm text-white">{asset.location}</p>
                                                                </div>
                                                            )}
                                                            {asset.businessValue && (
                                                                <div>
                                                                    <span className="text-xs text-slate-500">Business Value</span>
                                                                    <p className="text-sm text-white">{asset.businessValue}/5</p>
                                                                </div>
                                                            )}
                                                        </div>

                                                        {asset.description && (
                                                            <div>
                                                                <span className="text-xs text-slate-500">Description</span>
                                                                <p className="text-sm text-slate-300 mt-1">{asset.description}</p>
                                                            </div>
                                                        )}

                                                        {/* Threats */}
                                                        <div>
                                                            <div className="flex items-center justify-between mb-3">
                                                                <h4 className="text-sm font-bold text-white">Threats & Vulnerabilities</h4>
                                                                <Button
                                                                    size="sm"
                                                                    variant="secondary"
                                                                    onClick={() => openThreatModal(asset)}
                                                                >
                                                                    <Plus size={14} className="mr-1" /> Add Threat
                                                                </Button>
                                                            </div>

                                                            {asset.threats && asset.threats.length > 0 ? (
                                                                <div className="space-y-2">
                                                                    {asset.threats.map(threat => {
                                                                        const threatRiskConfig = getRiskLevelConfig(threat.riskLevel);
                                                                        return (
                                                                            <div key={threat.id} className={`p-3 rounded-lg ${threatRiskConfig.bgColor} border ${threatRiskConfig.borderColor}`}>
                                                                                <div className="flex items-start justify-between">
                                                                                    <div className="flex-1">
                                                                                        <div className="flex items-center gap-2 mb-1">
                                                                                            <h5 className="text-sm font-bold text-white">{threat.name}</h5>
                                                                                            <span className={`text-xs px-2 py-0.5 rounded-full ${threatRiskConfig.bgColor} ${threatRiskConfig.textColor} capitalize`}>
                                                                                                {threat.riskLevel}
                                                                                            </span>
                                                                                        </div>
                                                                                        <div className="flex items-center gap-4 text-xs text-slate-400 mb-2">
                                                                                            <span>Likelihood: {threat.likelihood}/5</span>
                                                                                            <span>Impact: {threat.impact}/5</span>
                                                                                            <span className="font-bold">Risk Score: {threat.riskScore}</span>
                                                                                        </div>
                                                                                        {threat.description && (
                                                                                            <p className="text-xs text-slate-300 mb-2">{threat.description}</p>
                                                                                        )}
                                                                                        {threat.existingControls && threat.existingControls.length > 0 && (
                                                                                            <div className="text-xs text-slate-400">
                                                                                                <span className="font-medium">Controls: </span>
                                                                                                {threat.existingControls.join(', ')}
                                                                                            </div>
                                                                                        )}
                                                                                    </div>
                                                                                    <div className="flex items-center gap-1 ml-2">
                                                                                        <button
                                                                                            onClick={() => openThreatModal(asset, threat)}
                                                                                            className="p-1.5 text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 rounded transition-colors"
                                                                                            title="Edit Threat"
                                                                                        >
                                                                                            <Edit2 size={14} />
                                                                                        </button>
                                                                                        <button
                                                                                            onClick={() => handleDeleteThreat(asset.id, threat.id)}
                                                                                            className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded transition-colors"
                                                                                            title="Delete Threat"
                                                                                        >
                                                                                            <Trash2 size={14} />
                                                                                        </button>
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                        );
                                                                    })}
                                                                </div>
                                                            ) : (
                                                                <div className="text-center py-6 border border-dashed border-slate-700 rounded-lg">
                                                                    <p className="text-sm text-slate-500">No threats identified for this asset</p>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            {/* Asset Modal */}
            <AssetModal
                isOpen={showAssetModal}
                onClose={closeAssetModal}
                asset={editingAsset}
                assetForm={assetForm}
                setAssetForm={setAssetForm}
                onSave={handleSaveAsset}
            />

            {/* Threat Modal */}
            <ThreatModal
                isOpen={showThreatModal}
                onClose={closeThreatModal}
                asset={selectedAsset}
                threat={editingThreat}
                threatForm={threatForm}
                setThreatForm={setThreatForm}
                onSave={handleSaveThreat}
                onSelectPredefinedThreat={handleSelectPredefinedThreat}
            />
        </Layout>
    );
};

export default Assets;
