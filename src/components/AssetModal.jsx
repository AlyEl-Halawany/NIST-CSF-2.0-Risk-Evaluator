import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from './Button';
import { X } from 'lucide-react';
import { ASSET_TYPES, CRITICALITY_LEVELS } from '../lib/threats';

const AssetModal = ({ isOpen, onClose, asset, assetForm, setAssetForm, onSave }) => {
    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
                >
                    {/* Header */}
                    <div className="sticky top-0 bg-slate-900 border-b border-slate-700 p-6 flex items-center justify-between z-10">
                        <h2 className="text-2xl font-bold text-white">
                            {asset ? 'Edit Asset' : 'Add New Asset'}
                        </h2>
                        <button
                            onClick={onClose}
                            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                        >
                            <X size={24} />
                        </button>
                    </div>

                    {/* Form */}
                    <div className="p-6 space-y-6">
                        {/* Asset Name */}
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                Asset Name <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={assetForm.name}
                                onChange={(e) => setAssetForm({ ...assetForm, name: e.target.value })}
                                placeholder="e.g., Production Server, Customer Database"
                                className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                            />
                        </div>

                        {/* Asset Type */}
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                Asset Type
                            </label>
                            <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                                {ASSET_TYPES.map(type => (
                                    <button
                                        key={type.value}
                                        onClick={() => setAssetForm({ ...assetForm, type: type.value })}
                                        className={`p-3 rounded-lg border-2 transition-all ${assetForm.type === type.value
                                                ? 'bg-blue-600 border-blue-600 text-white'
                                                : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'
                                            }`}
                                    >
                                        <div className="text-2xl mb-1">{type.icon}</div>
                                        <div className="text-xs font-medium">{type.label}</div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Description */}
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                Description
                            </label>
                            <textarea
                                value={assetForm.description}
                                onChange={(e) => setAssetForm({ ...assetForm, description: e.target.value })}
                                placeholder="Brief description of the asset..."
                                rows={3}
                                className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 resize-none"
                            />
                        </div>

                        {/* Owner and Department */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-2">
                                    Owner
                                </label>
                                <input
                                    type="text"
                                    value={assetForm.owner}
                                    onChange={(e) => setAssetForm({ ...assetForm, owner: e.target.value })}
                                    placeholder="e.g., John Doe"
                                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-2">
                                    Department
                                </label>
                                <input
                                    type="text"
                                    value={assetForm.department}
                                    onChange={(e) => setAssetForm({ ...assetForm, department: e.target.value })}
                                    placeholder="e.g., IT, Finance"
                                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                                />
                            </div>
                        </div>

                        {/* Location */}
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                Location
                            </label>
                            <input
                                type="text"
                                value={assetForm.location}
                                onChange={(e) => setAssetForm({ ...assetForm, location: e.target.value })}
                                placeholder="e.g., Data Center A, Cloud (AWS)"
                                className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                            />
                        </div>

                        {/* Criticality */}
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                Criticality Level
                            </label>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                                {CRITICALITY_LEVELS.map(level => (
                                    <button
                                        key={level.value}
                                        onClick={() => setAssetForm({ ...assetForm, criticality: level.value })}
                                        className={`p-3 rounded-lg border-2 transition-all ${assetForm.criticality === level.value
                                                ? `bg-${level.color}-600 border-${level.color}-600 text-white`
                                                : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'
                                            }`}
                                    >
                                        <div className="text-sm font-bold">{level.label}</div>
                                        <div className="text-xs opacity-70 mt-1">{level.description}</div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Business Value */}
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-2">
                                Business Value (1-5)
                            </label>
                            <div className="flex items-center gap-2">
                                {[1, 2, 3, 4, 5].map(value => (
                                    <button
                                        key={value}
                                        onClick={() => setAssetForm({ ...assetForm, businessValue: value })}
                                        className={`w-12 h-12 rounded-lg border-2 transition-all ${assetForm.businessValue >= value
                                                ? 'bg-blue-600 border-blue-600 text-white'
                                                : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'
                                            }`}
                                    >
                                        {value}
                                    </button>
                                ))}
                                <span className="text-sm text-slate-400 ml-2">
                                    {assetForm.businessValue === 1 && 'Minimal'}
                                    {assetForm.businessValue === 2 && 'Low'}
                                    {assetForm.businessValue === 3 && 'Medium'}
                                    {assetForm.businessValue === 4 && 'High'}
                                    {assetForm.businessValue === 5 && 'Critical'}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="sticky bottom-0 bg-slate-900 border-t border-slate-700 p-6 flex items-center justify-end gap-3">
                        <Button variant="secondary" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button onClick={onSave}>
                            {asset ? 'Update Asset' : 'Add Asset'}
                        </Button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default AssetModal;
