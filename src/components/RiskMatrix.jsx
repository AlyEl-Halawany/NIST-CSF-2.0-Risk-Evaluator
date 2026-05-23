import React, { useMemo } from 'react';

const RiskMatrix = ({ assets }) => {
    // Generate matrix with detailed threat information
    const matrixData = useMemo(() => {
        const matrix = Array(5).fill(null).map(() =>
            Array(5).fill(null).map(() => ({ count: 0, threats: [] }))
        );

        assets.forEach(asset => {
            if (asset.threats) {
                asset.threats.forEach(threat => {
                    const l = (threat.likelihood || 1) - 1; // 0-4
                    const i = (threat.impact || 1) - 1; // 0-4
                    const row = 4 - l; // Flip likelihood axis (high at top)
                    const col = 4 - i; // Flip impact axis (catastrophic on left)

                    matrix[row][col].count++;
                    matrix[row][col].threats.push({
                        assetName: asset.name,
                        assetType: asset.type,
                        threatName: threat.name,
                        likelihood: threat.likelihood,
                        impact: threat.impact,
                        riskScore: threat.riskScore
                    });
                });
            }
        });

        return matrix;
    }, [assets]);

    // Color scale for heatmap
    const getColor = (count) => {
        if (count === 0) return 'bg-slate-800';
        if (count <= 2) return 'bg-blue-500/30';
        if (count <= 5) return 'bg-yellow-500/50';
        if (count <= 10) return 'bg-orange-500/70';
        return 'bg-red-500/90';
    };

    const impactLabels = ['Catastrophic', 'Major', 'Moderate', 'Minor', 'Negligible'];
    const likelihoodLabels = ['Almost Certain', 'Likely', 'Possible', 'Unlikely', 'Rare'];

    return (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <h3 className="text-lg font-bold text-white mb-4">Risk Matrix Heatmap</h3>

            <div className="overflow-x-auto">
                <div className="inline-block min-w-full">
                    {/* Matrix container */}
                    <div className="flex gap-2">
                        {/* Y-axis label */}
                        <div className="flex flex-col justify-center items-center w-16">
                            <div className="transform -rotate-90 whitespace-nowrap text-sm font-bold text-slate-400">
                                Likelihood →
                            </div>
                        </div>

                        {/* Matrix grid */}
                        <div>
                            {/* X-axis labels */}
                            <div className="flex gap-1 mb-1 ml-20">
                                {impactLabels.map((label, idx) => (
                                    <div key={idx} className="w-20 text-center text-xs font-medium text-slate-400">
                                        {label}
                                    </div>
                                ))}
                            </div>

                            {/* Grid rows */}
                            {matrixData.map((row, rowIdx) => (
                                <div key={rowIdx} className="flex gap-1 mb-1">
                                    {/* Y-axis label */}
                                    <div className="w-20 flex items-center justify-end pr-2 text-xs font-medium text-slate-400">
                                        {likelihoodLabels[rowIdx]}
                                    </div>

                                    {/* Grid cells */}
                                    {row.map((cell, colIdx) => {
                                        const likelihood = 5 - rowIdx;
                                        const impact = 5 - colIdx;
                                        const riskScore = likelihood * impact;
                                        let riskLevel = 'low';
                                        if (riskScore >= 20) riskLevel = 'critical';
                                        else if (riskScore >= 15) riskLevel = 'high';
                                        else if (riskScore >= 8) riskLevel = 'medium';

                                        return (
                                            <div
                                                key={colIdx}
                                                className={`w-20 h-16 ${getColor(cell.count)} border border-slate-700 rounded-lg flex flex-col items-center justify-center transition-all hover:scale-105 cursor-pointer group relative`}
                                            >
                                                <span className="text-2xl font-bold text-white">{cell.count}</span>
                                                <span className="text-xs text-slate-300 opacity-70">
                                                    {cell.count === 1 ? 'threat' : 'threats'}
                                                </span>

                                                {/* Detailed Tooltip on hover */}
                                                {cell.count > 0 && (
                                                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block bg-slate-950 border border-slate-700 rounded-lg p-3 text-xs z-50 w-64 max-h-96 overflow-y-auto shadow-2xl">
                                                        <div className="text-white font-bold mb-2 border-b border-slate-700 pb-2">
                                                            <div>Likelihood: {likelihoodLabels[rowIdx]}</div>
                                                            <div>Impact: {impactLabels[colIdx]}</div>
                                                            <div className={`text-${riskLevel === 'critical' ? 'red' : riskLevel === 'high' ? 'orange' : riskLevel === 'medium' ? 'yellow' : 'blue'}-400 capitalize`}>
                                                                Risk Score: {riskScore} ({riskLevel})
                                                            </div>
                                                        </div>

                                                        <div className="space-y-2 mt-2">
                                                            {cell.threats.map((threat, idx) => (
                                                                <div key={idx} className="border-b border-slate-800 pb-2 last:border-0">
                                                                    <div className="text-blue-400 font-semibold">{threat.assetName}</div>
                                                                    <div className="text-slate-400 text-xs capitalize">Type: {threat.assetType}</div>
                                                                    <div className="text-white mt-1">{threat.threatName}</div>
                                                                    <div className="text-slate-500 text-xs">
                                                                        L:{threat.likelihood} × I:{threat.impact} = Score:{threat.riskScore}
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            ))}

                            {/* X-axis label */}
                            <div className="text-center text-sm font-bold text-slate-400 mt-2">
                                ← Impact (Catastrophic to Negligible)
                            </div>
                        </div>
                    </div>

                    {/* Legend */}
                    <div className="mt-6 flex items-center justify-center gap-4 text-xs">
                        <span className="text-slate-400 font-medium">Threat Count:</span>
                        <div className="flex items-center gap-2">
                            <div className="w-4 h-4 bg-slate-800 border border-slate-700 rounded"></div>
                            <span className="text-slate-400">0</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-4 h-4 bg-blue-500/30 border border-slate-700 rounded"></div>
                            <span className="text-slate-400">1-2</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-4 h-4 bg-yellow-500/50 border border-slate-700 rounded"></div>
                            <span className="text-slate-400">3-5</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-4 h-4 bg-orange-500/70 border border-slate-700 rounded"></div>
                            <span className="text-slate-400">6-10</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-4 h-4 bg-red-500/90 border border-slate-700 rounded"></div>
                            <span className="text-slate-400">10+</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RiskMatrix;
