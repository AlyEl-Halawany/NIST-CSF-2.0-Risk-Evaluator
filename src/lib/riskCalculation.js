// Risk Calculation Utilities

/**
 * Calculate risk score from likelihood and impact
 * @param {number} likelihood - 1-5
 * @param {number} impact - 1-5
 * @returns {number} Risk score (1-25)
 */
export const calculateRiskScore = (likelihood, impact) => {
    return likelihood * impact;
};

/**
 * Classify risk level based on score and asset criticality
 * @param {number} riskScore - 1-25
 * @param {string} assetCriticality - 'critical' | 'high' | 'medium' | 'low'
 * @returns {string} Risk level
 */
export const classifyRisk = (riskScore, assetCriticality = 'medium') => {
    // Base classification
    let level;
    if (riskScore >= 20) level = 'critical';
    else if (riskScore >= 15) level = 'high';
    else if (riskScore >= 8) level = 'medium';
    else level = 'low';

    // Adjust based on asset criticality
    if (assetCriticality === 'critical') {
        if (level === 'medium') level = 'high'; // Upgrade medium to high for critical assets
        if (level === 'low') level = 'medium'; // Upgrade low to medium for critical assets
    }

    return level;
};

/**
 * Get risk level configuration
 * @param {string} level - 'critical' | 'high' | 'medium' | 'low'
 * @returns {object} Risk level config
 */
export const getRiskLevelConfig = (level) => {
    const configs = {
        critical: {
            label: 'Critical',
            color: '#ef4444',
            bgColor: 'bg-red-500/10',
            borderColor: 'border-red-500/50',
            textColor: 'text-red-500',
            priority: 1,
            actionTimeframe: 'Immediate action required',
            description: 'Poses severe threat to operations'
        },
        high: {
            label: 'High',
            color: '#f97316',
            bgColor: 'bg-orange-500/10',
            borderColor: 'border-orange-500/50',
            textColor: 'text-orange-500',
            priority: 2,
            actionTimeframe: 'Action required within 30 days',
            description: 'Significant risk to operations'
        },
        medium: {
            label: 'Medium',
            color: '#eab308',
            bgColor: 'bg-yellow-500/10',
            borderColor: 'border-yellow-500/50',
            textColor: 'text-yellow-500',
            priority: 3,
            actionTimeframe: 'Action required within 90 days',
            description: 'Moderate risk to operations'
        },
        low: {
            label: 'Low',
            color: '#3b82f6',
            bgColor: 'bg-blue-500/10',
            borderColor: 'border-blue-500/50',
            textColor: 'text-blue-500',
            priority: 4,
            actionTimeframe: 'Monitor and review',
            description: 'Minimal risk to operations'
        }
    };

    return configs[level] || configs.low;
};

/**
 * Generate recommended actions based on threat and risk level
 * @param {object} threat - Threat object
 * @param {string} riskLevel - Risk level
 * @returns {array} Array of recommended actions
 */
export const generateRecommendedActions = (threat, riskLevel) => {
    const actions = [];

    // General actions based on risk level
    if (riskLevel === 'critical') {
        actions.push('Immediate risk mitigation required');
        actions.push('Escalate to senior management');
        actions.push('Implement emergency response plan');
    } else if (riskLevel === 'high') {
        actions.push('Prioritize risk mitigation');
        actions.push('Implement additional security controls');
        actions.push('Schedule security audit within 30 days');
    } else if (riskLevel === 'medium') {
        actions.push('Develop mitigation plan');
        actions.push('Review existing controls');
        actions.push('Monitor for changes');
    } else {
        actions.push('Continue monitoring');
        actions.push('Review during next assessment cycle');
    }

    // Category-specific actions
    if (threat.category === 'cyber') {
        actions.push('Review and update security policies');
        actions.push('Conduct security awareness training');
        actions.push('Implement multi-factor authentication');
    } else if (threat.category === 'physical') {
        actions.push('Review physical security controls');
        actions.push('Conduct facility security assessment');
        actions.push('Update emergency response procedures');
    } else if (threat.category === 'human') {
        actions.push('Provide targeted training');
        actions.push('Implement process improvements');
        actions.push('Enhance monitoring and oversight');
    } else if (threat.category === 'system') {
        actions.push('Review system architecture');
        actions.push('Implement redundancy measures');
        actions.push('Update disaster recovery plan');
    }

    return actions;
};

/**
 * Calculate aggregate risk for an asset
 * @param {array} threats - Array of threat objects
 * @returns {object} Aggregate risk summary
 */
export const calculateAssetRisk = (threats) => {
    if (!threats || threats.length === 0) {
        return {
            totalThreats: 0,
            averageRiskScore: 0,
            highestRiskScore: 0,
            overallRiskLevel: 'low',
            distribution: { critical: 0, high: 0, medium: 0, low: 0 }
        };
    }

    const distribution = { critical: 0, high: 0, medium: 0, low: 0 };
    let totalScore = 0;
    let highestScore = 0;

    threats.forEach(threat => {
        const score = threat.riskScore || 0;
        totalScore += score;
        highestScore = Math.max(highestScore, score);
        distribution[threat.riskLevel]++;
    });

    const averageScore = totalScore / threats.length;

    // Overall risk level is the highest individual risk level
    let overallLevel = 'low';
    if (distribution.critical > 0) overallLevel = 'critical';
    else if (distribution.high > 0) overallLevel = 'high';
    else if (distribution.medium > 0) overallLevel = 'medium';

    return {
        totalThreats: threats.length,
        averageRiskScore: Math.round(averageScore),
        highestRiskScore: highestScore,
        overallRiskLevel: overallLevel,
        distribution
    };
};

/**
 * Generate risk matrix data for heatmap
 * @param {array} assets - Array of asset objects
 * @returns {array} 5x5 matrix data
 */
export const generateRiskMatrix = (assets) => {
    const matrix = Array(5).fill(null).map(() => Array(5).fill(0));

    assets.forEach(asset => {
        if (asset.threats) {
            asset.threats.forEach(threat => {
                const l = (threat.likelihood || 1) - 1; // 0-4
                const i = (threat.impact || 1) - 1; // 0-4
                matrix[4 - l][i]++; // Flip likelihood axis (high at top)
            });
        }
    });

    return matrix;
};
