// Asset Import Functionality

/**
 * Parse CSV file and convert to asset objects
 * @param {File} file - CSV file to parse
 * @returns {Promise<Array>} Array of asset objects
 */
export const parseAssetCSV = (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = (e) => {
            try {
                const text = e.target.result;
                const lines = text.split('\n').filter(line => line.trim());

                if (lines.length < 2) {
                    reject(new Error('CSV file is empty or invalid'));
                    return;
                }

                // Parse header
                const headers = lines[0].split(',').map(h => h.trim());

                // Validate required headers
                const requiredHeaders = ['Asset Name', 'Type'];
                const missingHeaders = requiredHeaders.filter(h => !headers.includes(h));
                if (missingHeaders.length > 0) {
                    reject(new Error(`Missing required columns: ${missingHeaders.join(', ')}`));
                    return;
                }

                // Parse data rows
                const assets = [];
                for (let i = 1; i < lines.length; i++) {
                    const values = parseCSVLine(lines[i]);

                    if (values.length !== headers.length) {
                        console.warn(`Row ${i + 1} has incorrect number of columns, skipping`);
                        continue;
                    }

                    const asset = {};
                    headers.forEach((header, index) => {
                        asset[header] = values[index];
                    });

                    // Map CSV columns to asset object structure
                    const mappedAsset = {
                        name: asset['Asset Name'] || '',
                        type: (asset['Type'] || 'hardware').toLowerCase(),
                        description: asset['Description'] || '',
                        owner: asset['Owner'] || '',
                        department: asset['Department'] || '',
                        location: asset['Location'] || '',
                        criticality: (asset['Criticality'] || 'medium').toLowerCase(),
                        businessValue: parseInt(asset['Business Value']) || 3,
                        threats: []
                    };

                    // Validate asset type
                    const validTypes = ['hardware', 'software', 'data', 'service', 'people'];
                    if (!validTypes.includes(mappedAsset.type)) {
                        mappedAsset.type = 'hardware';
                    }

                    // Validate criticality
                    const validCriticality = ['critical', 'high', 'medium', 'low'];
                    if (!validCriticality.includes(mappedAsset.criticality)) {
                        mappedAsset.criticality = 'medium';
                    }

                    // Validate business value
                    if (mappedAsset.businessValue < 1 || mappedAsset.businessValue > 5) {
                        mappedAsset.businessValue = 3;
                    }

                    if (mappedAsset.name) {
                        assets.push(mappedAsset);
                    }
                }

                resolve(assets);
            } catch (error) {
                reject(new Error(`Failed to parse CSV: ${error.message}`));
            }
        };

        reader.onerror = () => {
            reject(new Error('Failed to read file'));
        };

        reader.readAsText(file);
    });
};

/**
 * Parse a single CSV line, handling quoted values
 * @param {string} line - CSV line to parse
 * @returns {Array<string>} Array of values
 */
const parseCSVLine = (line) => {
    const values = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
        const char = line[i];

        if (char === '"') {
            if (inQuotes && line[i + 1] === '"') {
                // Escaped quote
                current += '"';
                i++;
            } else {
                // Toggle quote state
                inQuotes = !inQuotes;
            }
        } else if (char === ',' && !inQuotes) {
            // End of value
            values.push(current.trim());
            current = '';
        } else {
            current += char;
        }
    }

    // Add last value
    values.push(current.trim());

    return values;
};

/**
 * Validate imported assets
 * @param {Array} assets - Array of asset objects
 * @returns {Object} Validation result with valid assets and errors
 */
export const validateImportedAssets = (assets) => {
    const valid = [];
    const errors = [];

    assets.forEach((asset, index) => {
        const rowNum = index + 2; // +2 because of header and 0-index

        if (!asset.name || asset.name.trim() === '') {
            errors.push(`Row ${rowNum}: Asset name is required`);
            return;
        }

        if (asset.name.length > 100) {
            errors.push(`Row ${rowNum}: Asset name too long (max 100 characters)`);
            return;
        }

        valid.push(asset);
    });

    return { valid, errors };
};

/**
 * Download CSV template
 */
export const downloadCSVTemplate = () => {
    const template = `Asset Name,Type,Description,Owner,Department,Location,Criticality,Business Value
Example Server,hardware,Production web server,John Doe,IT,Data Center A,critical,5
Example Database,data,Customer database,Jane Smith,Data Team,Cloud,high,4
Example Software,software,CRM system,Bob Johnson,Sales,SaaS,medium,3`;

    const blob = new Blob([template], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'assets-template.csv';
    link.click();
    URL.revokeObjectURL(url);
};
