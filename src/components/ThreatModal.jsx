import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from './Button';
import { X, AlertTriangle } from 'lucide-react';
import { getAllThreats, LIKELIHOOD_SCALE, IMPACT_SCALE } from '../lib/threats';
import { calculateRiskScore, classifyRisk, getRiskLevelConfig } from '../lib/riskCalculation';

const ThreatModal = ({ isOpen, onClose, asset, threat, threatForm, setThreatForm, onSave, onSelectPredefinedThreat }) => {
    if (!isOpen || !asset) return null;

    const allThreats = getAllThreats();
    const currentRiskScore = calculateRiskScore(threatForm.likelihood, threatForm.impact);
    const currentRiskLevel = classifyRisk(currentRiskScore, asset.criticality);
    const riskConfig = getRiskLevelConfig(currentRiskLevel);

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    className="bg-slate-900 border border-slate-700 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto"
                >
                    {/* Header */}
                    <div className="sticky top-0 bg-slate-900 border-b border-slate-700 p-6 flex items-center justify-between z-10">
                        <div>
                            <h2 className="text-2xl font-bold text-white">
                                {threat ? 'Edit Threat' : 'Add Threat'}
                            </h2>
                            <p className="text-sm text-slate-400 mt-1">Asset: {asset.name}</p>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                        >
                            <X size={24} />
                        </button>
                    </div>

                    {/* Form */}
                    <div className="p-6 space-y-6">
                        {/* Predefined Threats */}
                        {!threat && (
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-2">
                                    Select from Threat Library (Optional)
                                </label>
                                <select
                                    value={threatForm.threatId}
                                    onChange={(e) => onSelectPredefinedThreat(e.target.value)}
                                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
                                >
                                    <option value="">-- Custom Threat --</option>
                                    <optgroup label="Cyber Threats">
                                        {allThreats.filter(t => t.category === 'cyber').map(t => (
                                            <option key={t.id} value={t.id}>{t.name}</option>
                                        ))}
                                    </optgroup>
                                    <optgroup label="Physical Threats">
                                        {allThreats.filter(t => t.category === 'physical').map(t => (
                                            <option key={t.id} value={t.id}>{t.name}</option>
                                        ))}
                                    </optgroup>
                                    <optgroup label="Human Errors">
                                        {allThreats.filter(t => t.category === 'human').map(t => (
                                            <option key={t.id} value={t.id}>{t.name}</option>
                                        ))}
                                    </optgroup>
                                    <optgroup label="System Failures">
                                        {allThreats.filter(t => t.category === 'system').map(t => (
                                            <option key={t.id} value={t.id}>{t.name}</option>
                                        ))}
                                    </optgroup>
                                </select>
                            </div>
                        )}

                        {/* Threat Name */}
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                Threat Name <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={threatForm.name}
                                onChange={(e) => setThreatForm({ ...threatForm, name: e.target.value })}
                                placeholder="e.g., Ransomware Attack, Data Breach"
                                className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                            />
                        </div>

                        {/* Description */}
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                Description
                            </label>
                            <textarea
                                value={threatForm.description}
                                onChange={(e) => setThreatForm({ ...threatForm, description: e.target.value })}
                                placeholder="Describe the threat and its potential impact..."
                                rows={3}
                                className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 resize-none"
                            />
                        </div>

                        {/* Likelihood */}
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                Likelihood (Probability of Occurrence)
                            </label>
                            <div className="space-y-2">
                                {LIKELIHOOD_SCALE.map(scale => (
                                    <button
                                        key={scale.value}
                                        onClick={() => setThreatForm({ ...threatForm, likelihood: scale.value })}
                                        className={`w-full p-3 rounded-lg border-2 transition-all text-left ${threatForm.likelihood === scale.value
                                                ? 'border-blue-600 bg-blue-600/20'
                                                : 'border-slate-700 bg-slate-800 hover:border-slate-600'
                                            }`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-white font-bold">{scale.value}. {scale.label}</span>
                                                    <span className="text-xs text-slate-400">({scale.description})</span>
                                                </div>
                                            </div>
                                            <div className="flex gap-1">
                                                {[...Array(scale.value)].map((_, i) => (
                                                    <div key={i} className="w-2 h-6 rounded-full" style={{ backgroundColor: scale.color }}></div>
                                                ))}
                                            </div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Impact */}
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                Impact (Severity of Consequences)
                            </label>
                            <div className="space-y-2">
                                {IMPACT_SCALE.map(scale => (
                                    <button
                                        key={scale.value}
                                        onClick={() => setThreatForm({ ...threatForm, impact: scale.value })}
                                        className={`w-full p-3 rounded-lg border-2 transition-all text-left ${threatForm.impact === scale.value
                                                ? 'border-blue-600 bg-blue-600/20'
                                                : 'border-slate-700 bg-slate-800 hover:border-slate-600'
                                            }`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-white font-bold">{scale.value}. {scale.label}</span>
                                                    <span className="text-xs text-slate-400">({scale.description})</span>
                                                </div>
                                            </div>
                                            <div className="flex gap-1">
                                                {[...Array(scale.value)].map((_, i) => (
                                                    <div key={i} className="w-2 h-6 rounded-full" style={{ backgroundColor: scale.color }}></div>
                                                ))}
                                            </div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Risk Score Preview */}
                        <div className={`p-4 rounded-xl border-2 ${riskConfig.borderColor} ${riskConfig.bgColor}`}>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <AlertTriangle className={riskConfig.textColor} size={24} />
                                    <div>
                                        <div className="text-sm text-slate-400">Calculated Risk Score</div>
                                        <div className={`text-2xl font-bold ${riskConfig.textColor}`}>
                                            {currentRiskScore} / 25
                                        </div>
                                    </div>
                                </div>
                                <div className={`px-4 py-2 rounded-lg ${riskConfig.bgColor} border ${riskConfig.borderColor}`}>
                                    <div className="text-xs text-slate-400">Risk Level</div>
                                    <div className={`text-lg font-bold ${riskConfig.textColor} capitalize`}>
                                        {currentRiskLevel}
                                    </div>
                                </div>
                            </div>
                            <div className="mt-3 text-xs text-slate-400">
                                {riskConfig.actionTimeframe}
                            </div>
                        </div>

                        {/* Existing Controls */}
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                Existing Controls (comma-separated)
                            </label>
                            <input
                                type="text"
                                value={threatForm.existingControls}
                                onChange={(e) => setThreatForm({ ...threatForm, existingControls: e.target.value })}
                                placeholder="e.g., Firewall, Antivirus, MFA"
                                className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                            />
                            <p className="text-xs text-slate-500 mt-1">
                                List any security controls already in place to mitigate this threat
                            </p>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="sticky bottom-0 bg-slate-900 border-t border-slate-700 p-6 flex items-center justify-end gap-3">
                        <Button variant="secondary" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button onClick={onSave}>
                            {threat ? 'Update Threat' : 'Add Threat'}
                        </Button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default ThreatModal;
