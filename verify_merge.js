const XLSX = require('xlsx');

const loadData = () => {
    try {
        const wbMain = XLSX.readFile('public/data.xlsx');
        const wbEnrich = XLSX.readFile('public/enrichment.xlsx');

        // Enrichment
        const enrichSheet = wbEnrich.Sheets[wbEnrich.SheetNames[0]];
        const enrichRows = XLSX.utils.sheet_to_json(enrichSheet);
        console.log('Enrich Rows Count:', enrichRows.length);
        console.log('Enrich First Row Keys:', Object.keys(enrichRows[0]));
        console.log('Enrich First Row Sample:', enrichRows[0]);

        const enrichMap = {};
        enrichRows.forEach(row => {
            if (row['Sub_ID']) {
                const id = row['Sub_ID'].toString().trim();
                enrichMap[id] = {
                    statement: row['Potential Risk / Problem Statement'],
                    steps: [
                        row['Remediation_Action.1'],
                        row['Remediation_Action.2'],
                        row['Remediation_Action.3']
                    ].filter(Boolean)
                };
            }
        });

        // Main
        const nistSheetName = wbMain.SheetNames.find(name => name.includes('NIST'));
        const nistSheet = wbMain.Sheets[nistSheetName];
        const nistData = XLSX.utils.sheet_to_json(nistSheet);

        console.log('Main Rows Count:', nistData.length);
        console.log('Main First Row Sub_ID:', nistData[0]['Sub_ID']);

        // Check Merge
        let matchCount = 0;
        let diffCount = 0;

        nistData.forEach(row => {
            const subId = row['Sub_ID'] ? row['Sub_ID'].toString().trim() : '';
            const enrichment = enrichMap[subId];

            if (enrichment) {
                matchCount++;
                if (matchCount === 1) {
                    console.log(`\nMATCH SAMPLE (${subId}):`);
                    console.log('Original Remediation:', row['Remediation_Action']?.substring(0, 50));
                    console.log('Enriched Statement:', enrichment.statement);
                    console.log('Enriched Steps:', enrichment.steps);
                }
            } else {
                diffCount++;
                if (diffCount === 1) {
                    console.log(`\nMISS SAMPLE (${subId}) - No enrichment found`);
                }
            }
        });

        console.log(`\nTotal Matches: ${matchCount}`);
        console.log(`Total Misses: ${diffCount}`);

    } catch (e) {
        console.error(e);
    }
};

loadData();
