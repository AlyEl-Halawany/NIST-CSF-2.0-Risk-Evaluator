// Asset Export Functionality
import { calculateAssetRisk, getRiskLevelConfig } from './riskCalculation';

/**
 * Generate asset risk assessment report data
 * @param {array} assets - Array of asset objects
 * @param {object} user - User object
 * @returns {object} Report data
 */
export const generateAssetReport = (assets, user) => {
    const timestamp = new Date().toISOString();

    // Calculate summary statistics
    const riskDistribution = { critical: 0, high: 0, medium: 0, low: 0 };
    const topRisks = [];

    assets.forEach(asset => {
        const assetRisk = calculateAssetRisk(asset.threats || []);
        riskDistribution.critical += assetRisk.distribution.critical;
        riskDistribution.high += assetRisk.distribution.high;
        riskDistribution.medium += assetRisk.distribution.medium;
        riskDistribution.low += assetRisk.distribution.low;

        // Collect top risks
        if (asset.threats) {
            asset.threats.forEach(threat => {
                topRisks.push({
                    asset: asset.name,
                    assetType: asset.type,
                    threat: threat.name,
                    riskScore: threat.riskScore,
                    riskLevel: threat.riskLevel
                });
            });
        }
    });

    // Sort and get top 10 risks
    topRisks.sort((a, b) => b.riskScore - a.riskScore);
    const top10Risks = topRisks.slice(0, 10);

    return {
        metadata: {
            generatedAt: timestamp,
            generatedBy: user?.email || 'Unknown',
            reportType: 'Asset Risk Assessment',
            totalAssets: assets.length
        },
        summary: {
            totalAssets: assets.length,
            totalThreats: topRisks.length,
            riskDistribution,
            topRisks: top10Risks
        },
        assets: assets.map(asset => ({
            id: asset.id,
            name: asset.name,
            type: asset.type,
            criticality: asset.criticality,
            owner: asset.owner,
            department: asset.department,
            location: asset.location,
            businessValue: asset.businessValue,
            description: asset.description,
            threats: (asset.threats || []).map(threat => ({
                name: threat.name,
                category: threat.category,
                likelihood: threat.likelihood,
                impact: threat.impact,
                riskScore: threat.riskScore,
                riskLevel: threat.riskLevel,
                existingControls: threat.existingControls || [],
                recommendedActions: threat.recommendedActions || []
            })),
            overallRisk: calculateAssetRisk(asset.threats || [])
        }))
    };
};

/**
 * Export report as JSON
 * @param {object} reportData - Report data object
 * @param {string} filename - Output filename
 */
export const exportAsJSON = (reportData, filename = 'asset-risk-report.json') => {
    const dataStr = JSON.stringify(reportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
};

/**
 * Export report as CSV
 * @param {object} reportData - Report data object
 * @param {string} filename - Output filename
 */
export const exportAsCSV = (reportData, filename = 'asset-risk-report.csv') => {
    const rows = [];

    // Header
    rows.push([
        'Asset Name',
        'Type',
        'Criticality',
        'Owner',
        'Department',
        'Threat Name',
        'Threat Category',
        'Likelihood',
        'Impact',
        'Risk Score',
        'Risk Level'
    ]);

    // Data rows
    reportData.assets.forEach(asset => {
        if (asset.threats && asset.threats.length > 0) {
            asset.threats.forEach(threat => {
                rows.push([
                    asset.name,
                    asset.type,
                    asset.criticality,
                    asset.owner || '',
                    asset.department || '',
                    threat.name,
                    threat.category || '',
                    threat.likelihood,
                    threat.impact,
                    threat.riskScore,
                    threat.riskLevel
                ]);
            });
        } else {
            // Asset with no threats
            rows.push([
                asset.name,
                asset.type,
                asset.criticality,
                asset.owner || '',
                asset.department || '',
                'No threats identified',
                '',
                '',
                '',
                '',
                ''
            ]);
        }
    });

    // Convert to CSV string
    const csvContent = rows.map(row =>
        row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')
    ).join('\n');

    // Download
    const dataBlob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
};

/**
 * Export report as formatted text (for PDF generation or display)
 * @param {object} reportData - Report data object
 * @returns {string} Formatted text report
 */
export const generateTextReport = (reportData) => {
    let report = '';

    // Header
    report += '═══════════════════════════════════════════════════════\n';
    report += '           ASSET RISK ASSESSMENT REPORT\n';
    report += '═══════════════════════════════════════════════════════\n\n';

    // Metadata
    report += `Generated: ${new Date(reportData.metadata.generatedAt).toLocaleString()}\n`;
    report += `Generated By: ${reportData.metadata.generatedBy}\n`;
    report += `Total Assets: ${reportData.metadata.totalAssets}\n\n`;

    // Executive Summary
    report += '───────────────────────────────────────────────────────\n';
    report += 'EXECUTIVE SUMMARY\n';
    report += '───────────────────────────────────────────────────────\n\n';

    const { riskDistribution } = reportData.summary;
    report += `Total Threats Identified: ${reportData.summary.totalThreats}\n\n`;
    report += 'Risk Distribution:\n';
    report += `  • Critical: ${riskDistribution.critical}\n`;
    report += `  • High:     ${riskDistribution.high}\n`;
    report += `  • Medium:   ${riskDistribution.medium}\n`;
    report += `  • Low:      ${riskDistribution.low}\n\n`;

    // Top Risks
    if (reportData.summary.topRisks.length > 0) {
        report += 'Top 10 Risks:\n';
        reportData.summary.topRisks.forEach((risk, idx) => {
            report += `  ${idx + 1}. ${risk.asset} - ${risk.threat} (Score: ${risk.riskScore}, Level: ${risk.riskLevel.toUpperCase()})\n`;
        });
        report += '\n';
    }

    // Detailed Asset Information
    report += '───────────────────────────────────────────────────────\n';
    report += 'DETAILED ASSET RISK ASSESSMENT\n';
    report += '───────────────────────────────────────────────────────\n\n';

    reportData.assets.forEach((asset, idx) => {
        report += `${idx + 1}. ${asset.name}\n`;
        report += `   Type: ${asset.type} | Criticality: ${asset.criticality}\n`;
        if (asset.owner) report += `   Owner: ${asset.owner}\n`;
        if (asset.department) report += `   Department: ${asset.department}\n`;
        if (asset.description) report += `   Description: ${asset.description}\n`;

        report += `\n   Overall Risk: ${asset.overallRisk.overallRiskLevel.toUpperCase()}\n`;
        report += `   Total Threats: ${asset.overallRisk.totalThreats}\n\n`;

        if (asset.threats && asset.threats.length > 0) {
            report += '   Identified Threats:\n';
            asset.threats.forEach((threat, tidx) => {
                report += `   ${tidx + 1}) ${threat.name}\n`;
                report += `      Likelihood: ${threat.likelihood}/5 | Impact: ${threat.impact}/5\n`;
                report += `      Risk Score: ${threat.riskScore} (${threat.riskLevel.toUpperCase()})\n`;

                if (threat.existingControls && threat.existingControls.length > 0) {
                    report += `      Existing Controls: ${threat.existingControls.join(', ')}\n`;
                }

                if (threat.recommendedActions && threat.recommendedActions.length > 0) {
                    report += '      Recommended Actions:\n';
                    threat.recommendedActions.forEach(action => {
                        report += `        - ${action}\n`;
                    });
                }
                report += '\n';
            });
        } else {
            report += '   No threats identified for this asset.\n\n';
        }

        report += '\n';
    });

    // Footer
    report += '═══════════════════════════════════════════════════════\n';
    report += '                    END OF REPORT\n';
    report += '═══════════════════════════════════════════════════════\n';

    return report;
};

/**
 * Download text report
 * @param {object} reportData - Report data object
 * @param {string} filename - Output filename
 */
export const exportAsText = (reportData, filename = 'asset-risk-report.txt') => {
    const textReport = generateTextReport(reportData);
    const dataBlob = new Blob([textReport], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
};
