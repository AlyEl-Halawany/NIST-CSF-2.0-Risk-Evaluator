import * as XLSX from 'xlsx';

export const loadNistData = async () => {
    try {
        // Fetch both files in parallel
        const [responseMain, responseEnrich] = await Promise.all([
            fetch('/data.xlsx'),
            fetch('/enrichment.xlsx')
        ]);

        const bufferMain = await responseMain.arrayBuffer();
        const bufferEnrich = await responseEnrich.arrayBuffer();

        const workbook = XLSX.read(bufferMain);
        const workbookEnrich = XLSX.read(bufferEnrich);

        // Parse Enrichment Data
        const enrichSheet = workbookEnrich.Sheets[workbookEnrich.SheetNames[0]];
        const enrichDataRows = XLSX.utils.sheet_to_json(enrichSheet);
        const enrichMap = {};
        enrichDataRows.forEach(row => {
            if (row['Sub_ID']) {
                const cleanId = String(row['Sub_ID']).trim();
                enrichMap[cleanId] = {
                    statement: row['Potential Risk / Problem Statement'],
                    steps: [
                        row['Remediation_Action.1'],
                        row['Remediation_Action.2'],
                        row['Remediation_Action.3']
                    ].filter(Boolean)
                };
            }
        });

        // Parse 'The Business Profile Setup' sheet
        const profileSheetName = workbook.SheetNames.find(name => name.includes('Profile'));
        const profileSheet = workbook.Sheets[profileSheetName];
        const profileQuestions = XLSX.utils.sheet_to_json(profileSheet);

        // Parse 'NIST CSF 2.0 Data' sheet
        const nistSheetName = workbook.SheetNames.find(name => name.includes('NIST'));
        const nistSheet = workbook.Sheets[nistSheetName];
        const nistData = XLSX.utils.sheet_to_json(nistSheet);

        return {
            profileQuestions: profileQuestions.map((q, index) => ({
                id: index + 1,
                question: q['The Question'],
                multiplier: q['Multiplier'] || 1,
                domain: q['Asset Domain Affected'],
            })),
            nistData: nistData.map(row => {
                const subId = String(row['Sub_ID']).trim();
                const enrichment = enrichMap[subId] || {};

                // Use enrichment remediation if available, else fallback to original
                let remediation = row['Remediation_Action'];
                if (enrichment.steps && enrichment.steps.length > 0) {
                    remediation = enrichment.steps.join('\n');
                }

                return {
                    subId: subId,
                    function: row['Function'],
                    domain: row['Asset_Domain'],
                    weight: row['Weight'] || 1,
                    isQuick: row['Quick'] === true || row['Quick'] === 'TRUE',
                    question: row['Assessment_Question'],
                    guidance: row['Guidance_Tooltip'],
                    remediation: remediation,
                    riskStatement: enrichment.statement || `Gap detected in ${row['Asset_Domain']} Controls` // Fallback or Enhancement
                };
            })
        };
    } catch (error) {
        console.error("Failed to load NIST data:", error);
        return { profileQuestions: [], nistData: [] };
    }
};

export const calculateProfileScores = (answers, questions) => {
    // Initialize domains with default multiplier of 1
    const domainMultipliers = {};

    // First, identify all unique domains
    questions.forEach(q => {
        if (q.domain) {
            domainMultipliers[q.domain] = 1;
        }
    });

    // answers is a map of questionId -> boolean (true for Yes, false for No)
    Object.keys(answers).forEach(qId => {
        const isYes = answers[qId];
        if (isYes) {
            const question = questions.find(q => q.id === parseInt(qId));
            if (question && question.domain) {
                // "if more than one is answered then take the highest"
                const current = domainMultipliers[question.domain] || 1;
                if (question.multiplier > current) {
                    domainMultipliers[question.domain] = question.multiplier;
                }
            }
        }
    });

    return domainMultipliers;
};
