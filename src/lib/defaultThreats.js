// Auto-generate default threats for assets based on type and criticality
import { getAllThreats } from './threats';
import { calculateRiskScore, classifyRisk, generateRecommendedActions } from './riskCalculation';

/**
 * Generate default threats for an asset based on its type and criticality
 * @param {object} asset - Asset object
 * @returns {array} Array of threat objects
 */
export const generateDefaultThreats = (asset) => {
    const allThreats = getAllThreats();
    const threats = [];

    // Get relevant threats based on asset type
    const threatMapping = {
        hardware: ['malware', 'hardware_failure', 'power_outage', 'theft'],
        software: ['malware', 'sql_injection', 'software_bug', 'zero_day'],
        data: ['data_breach', 'accidental_deletion', 'ransomware', 'insider_threat'],
        service: ['ddos', 'network_failure', 'capacity_overload', 'misconfiguration'],
        people: ['social_engineering', 'insider_threat', 'weak_passwords', 'phishing']
    };

    const relevantThreatIds = threatMapping[asset.type] || threatMapping.hardware;

    // Select top 2-3 threats based on criticality
    const numThreats = asset.criticality === 'critical' ? 3 : asset.criticality === 'high' ? 2 : 1;

    relevantThreatIds.slice(0, numThreats).forEach(threatId => {
        const threat = allThreats.find(t => t.id === threatId);
        if (threat) {
            // Adjust default likelihood/impact based on asset criticality
            let likelihood = threat.defaultLikelihood;
            let impact = threat.defaultImpact;

            if (asset.criticality === 'critical') {
                impact = Math.min(5, impact + 1); // Increase impact for critical assets
            } else if (asset.criticality === 'low') {
                impact = Math.max(1, impact - 1); // Decrease impact for low criticality
            }

            const riskScore = calculateRiskScore(likelihood, impact);
            const riskLevel = classifyRisk(riskScore, asset.criticality);
            const recommendedActions = generateRecommendedActions(threat, riskLevel);

            threats.push({
                id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                threatId: threat.id,
                name: threat.name,
                category: threat.category,
                description: threat.description,
                likelihood,
                impact,
                riskScore,
                riskLevel,
                existingControls: [],
                recommendedActions
            });
        }
    });

    return threats;
};
