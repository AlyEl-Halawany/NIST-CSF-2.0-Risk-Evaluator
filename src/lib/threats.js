// Threat Library - Pre-defined threats for asset risk assessment

export const THREAT_LIBRARY = {
    cyber: [
        {
            id: 'malware',
            name: 'Malware/Ransomware',
            description: 'Malicious software designed to damage, disrupt, or gain unauthorized access',
            defaultLikelihood: 3,
            defaultImpact: 4,
            category: 'cyber'
        },
        {
            id: 'phishing',
            name: 'Phishing Attack',
            description: 'Fraudulent attempts to obtain sensitive information',
            defaultLikelihood: 4,
            defaultImpact: 3,
            category: 'cyber'
        },
        {
            id: 'ddos',
            name: 'DDoS Attack',
            description: 'Distributed Denial of Service attack',
            defaultLikelihood: 2,
            defaultImpact: 3,
            category: 'cyber'
        },
        {
            id: 'sql_injection',
            name: 'SQL Injection',
            description: 'Code injection technique to attack data-driven applications',
            defaultLikelihood: 2,
            defaultImpact: 4,
            category: 'cyber'
        },
        {
            id: 'data_breach',
            name: 'Data Breach',
            description: 'Unauthorized access to confidential data',
            defaultLikelihood: 3,
            defaultImpact: 5,
            category: 'cyber'
        },
        {
            id: 'insider_threat',
            name: 'Insider Threat',
            description: 'Malicious or negligent actions by authorized users',
            defaultLikelihood: 2,
            defaultImpact: 4,
            category: 'cyber'
        },
        {
            id: 'zero_day',
            name: 'Zero-Day Exploit',
            description: 'Attack exploiting unknown vulnerabilities',
            defaultLikelihood: 1,
            defaultImpact: 5,
            category: 'cyber'
        }
    ],
    physical: [
        {
            id: 'theft',
            name: 'Physical Theft',
            description: 'Unauthorized removal of physical assets',
            defaultLikelihood: 2,
            defaultImpact: 3,
            category: 'physical'
        },
        {
            id: 'fire',
            name: 'Fire/Flood',
            description: 'Physical damage from fire or water',
            defaultLikelihood: 1,
            defaultImpact: 5,
            category: 'physical'
        },
        {
            id: 'power_outage',
            name: 'Power Outage',
            description: 'Loss of electrical power',
            defaultLikelihood: 3,
            defaultImpact: 3,
            category: 'physical'
        },
        {
            id: 'natural_disaster',
            name: 'Natural Disaster',
            description: 'Earthquake, hurricane, tornado, etc.',
            defaultLikelihood: 1,
            defaultImpact: 5,
            category: 'physical'
        },
        {
            id: 'unauthorized_access',
            name: 'Unauthorized Physical Access',
            description: 'Unauthorized entry to facilities',
            defaultLikelihood: 2,
            defaultImpact: 3,
            category: 'physical'
        }
    ],
    human: [
        {
            id: 'misconfiguration',
            name: 'Misconfiguration',
            description: 'Incorrect system or security settings',
            defaultLikelihood: 3,
            defaultImpact: 3,
            category: 'human'
        },
        {
            id: 'accidental_deletion',
            name: 'Accidental Deletion',
            description: 'Unintentional removal of data or systems',
            defaultLikelihood: 3,
            defaultImpact: 3,
            category: 'human'
        },
        {
            id: 'social_engineering',
            name: 'Social Engineering',
            description: 'Psychological manipulation to divulge information',
            defaultLikelihood: 3,
            defaultImpact: 4,
            category: 'human'
        },
        {
            id: 'weak_passwords',
            name: 'Weak Password Practices',
            description: 'Use of easily guessable or reused passwords',
            defaultLikelihood: 4,
            defaultImpact: 3,
            category: 'human'
        }
    ],
    system: [
        {
            id: 'hardware_failure',
            name: 'Hardware Failure',
            description: 'Physical component malfunction',
            defaultLikelihood: 2,
            defaultImpact: 3,
            category: 'system'
        },
        {
            id: 'software_bug',
            name: 'Software Bug',
            description: 'Programming errors causing system issues',
            defaultLikelihood: 3,
            defaultImpact: 2,
            category: 'system'
        },
        {
            id: 'network_failure',
            name: 'Network Failure',
            description: 'Loss of network connectivity',
            defaultLikelihood: 2,
            defaultImpact: 3,
            category: 'system'
        },
        {
            id: 'capacity_overload',
            name: 'Capacity Overload',
            description: 'System resources exceeded',
            defaultLikelihood: 2,
            defaultImpact: 3,
            category: 'system'
        }
    ]
};

// Get all threats as a flat array
export const getAllThreats = () => {
    return Object.values(THREAT_LIBRARY).flat();
};

// Get threats by category
export const getThreatsByCategory = (category) => {
    return THREAT_LIBRARY[category] || [];
};

// Get threat by ID
export const getThreatById = (id) => {
    return getAllThreats().find(t => t.id === id);
};

// Asset types
export const ASSET_TYPES = [
    { value: 'hardware', label: 'Hardware', icon: '🖥️' },
    { value: 'software', label: 'Software', icon: '💿' },
    { value: 'data', label: 'Data', icon: '📊' },
    { value: 'service', label: 'Service', icon: '☁️' },
    { value: 'people', label: 'People', icon: '👥' }
];

// Criticality levels
export const CRITICALITY_LEVELS = [
    { value: 'critical', label: 'Critical', color: 'red', description: 'Mission-critical asset' },
    { value: 'high', label: 'High', color: 'orange', description: 'Important for operations' },
    { value: 'medium', label: 'Medium', color: 'yellow', description: 'Moderate importance' },
    { value: 'low', label: 'Low', color: 'blue', description: 'Low importance' }
];

// Likelihood scale
export const LIKELIHOOD_SCALE = [
    { value: 1, label: 'Rare', description: '< 5% chance', color: '#10b981' },
    { value: 2, label: 'Unlikely', description: '5-25% chance', color: '#84cc16' },
    { value: 3, label: 'Possible', description: '25-50% chance', color: '#eab308' },
    { value: 4, label: 'Likely', description: '50-75% chance', color: '#f97316' },
    { value: 5, label: 'Almost Certain', description: '> 75% chance', color: '#ef4444' }
];

// Impact scale
export const IMPACT_SCALE = [
    { value: 1, label: 'Negligible', description: 'Minimal impact', color: '#10b981' },
    { value: 2, label: 'Minor', description: 'Limited impact', color: '#84cc16' },
    { value: 3, label: 'Moderate', description: 'Significant impact', color: '#eab308' },
    { value: 4, label: 'Major', description: 'Severe impact', color: '#f97316' },
    { value: 5, label: 'Catastrophic', description: 'Critical impact', color: '#ef4444' }
];
