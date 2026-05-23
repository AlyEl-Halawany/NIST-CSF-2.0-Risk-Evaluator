// Asset Analysis Webhook Integration

/**
 * Convert assets to CSV format
 * @param {Array} assets - Array of asset objects
 * @returns {string} CSV formatted string
 */
export const assetsToCSV = (assets) => {
    const headers = ['Asset Name', 'Type', 'Description', 'Owner', 'Department', 'Location', 'Criticality', 'Business Value'];
    const rows = [headers.join(',')];

    assets.forEach(asset => {
        const row = [
            `"${asset.name || ''}"`,
            asset.type || '',
            `"${asset.description || ''}"`,
            asset.owner || '',
            asset.department || '',
            `"${asset.location || ''}"`,
            asset.criticality || '',
            asset.businessValue || ''
        ];
        rows.push(row.join(','));
    });

    return rows.join('\n');
};

/**
 * Send assets to analysis webhook
 * @param {Array} assets - Array of asset objects
 * @returns {Promise<Object>} Analysis response
 */
export const analyzeAssets = async (assets) => {
    const webhookUrl = 'http://localhost:5678/webhook-test/276a2471-19ed-4033-b20f-c08b759e5697';

    try {
        const csvData = assetsToCSV(assets);

        const response = await fetch(webhookUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'text/csv',
            },
            body: csvData
        });

        if (!response.ok) {
            throw new Error(`Webhook request failed: ${response.status} ${response.statusText}`);
        }

        const result = await response.json();

        // Validate response structure
        if (!result.summary) {
            throw new Error('Invalid response: missing summary');
        }

        if (!result.vulnerabilities || !Array.isArray(result.vulnerabilities)) {
            throw new Error('Invalid response: missing or invalid vulnerabilities array');
        }

        return result;
    } catch (error) {
        console.error('Asset analysis failed:', error);
        throw error;
    }
};

/**
 * Process webhook response and map vulnerabilities to threats
 * @param {Object} response - Webhook response
 * @param {Array} assets - Original assets array
 * @returns {Object} Processed data with threats mapped to assets
 */
export const processAnalysisResponse = (response, assets) => {
    const { summary, vulnerabilities } = response;

    // Map vulnerabilities to assets
    const assetThreatsMap = {};

    vulnerabilities.forEach(vuln => {
        const assetName = vuln.assetName || vuln.asset_name || vuln.asset;

        if (!assetName) {
            console.warn('Vulnerability missing asset name:', vuln);
            return;
        }

        // Find matching asset
        const matchingAsset = assets.find(a =>
            a.name.toLowerCase() === assetName.toLowerCase() ||
            a.name.toLowerCase().includes(assetName.toLowerCase()) ||
            assetName.toLowerCase().includes(a.name.toLowerCase())
        );

        if (!matchingAsset) {
            console.warn(`No matching asset found for: ${assetName}`);
            return;
        }

        if (!assetThreatsMap[matchingAsset.id]) {
            assetThreatsMap[matchingAsset.id] = [];
        }

        // Convert vulnerability to threat format
        const threat = {
            name: vuln.vulnerability || vuln.name || vuln.threat || 'Unknown Vulnerability',
            description: vuln.description || vuln.details || '',
            category: vuln.category || 'cyber',
            likelihood: parseInt(vuln.likelihood) || 3,
            impact: parseInt(vuln.impact) || 3,
            existingControls: vuln.controls || vuln.mitigations || '',
            source: 'AI Analysis'
        };

        // Calculate risk score and level
        threat.riskScore = threat.likelihood * threat.impact;

        if (threat.riskScore >= 20) threat.riskLevel = 'critical';
        else if (threat.riskScore >= 15) threat.riskLevel = 'high';
        else if (threat.riskScore >= 8) threat.riskLevel = 'medium';
        else threat.riskLevel = 'low';

        // Generate recommended actions
        threat.recommendedActions = generateRecommendedActions(threat);

        assetThreatsMap[matchingAsset.id].push(threat);
    });

    return {
        summary,
        assetThreatsMap,
        totalVulnerabilities: vulnerabilities.length
    };
};

/**
 * Generate recommended actions for a threat
 * @param {Object} threat - Threat object
 * @returns {Array} Array of recommended actions
 */
const generateRecommendedActions = (threat) => {
    const actions = [];

    if (threat.riskLevel === 'critical') {
        actions.push('Immediate remediation required');
        actions.push('Escalate to security team');
        actions.push('Implement emergency patches');
    } else if (threat.riskLevel === 'high') {
        actions.push('Prioritize remediation within 30 days');
        actions.push('Apply security patches');
        actions.push('Review and strengthen controls');
    } else if (threat.riskLevel === 'medium') {
        actions.push('Schedule remediation within 90 days');
        actions.push('Monitor for exploitation attempts');
        actions.push('Review security configurations');
    } else {
        actions.push('Monitor and review during next cycle');
        actions.push('Document in risk register');
    }

    return actions;
};
