const XLSX = require('xlsx');
const fs = require('fs');

const files = ['NIST CSF 2.0 Data.xlsx', 'The Business Profile Setup.xlsx'];

files.forEach(file => {
    try {
        if (fs.existsSync(file)) {
            console.log(`\n--- Inspecting ${file} ---`);
            const workbook = XLSX.readFile(file);
            console.log('Sheets:', workbook.SheetNames);
            workbook.SheetNames.forEach(name => {
                const sheet = workbook.Sheets[name];
                const data = XLSX.utils.sheet_to_json(sheet, { header: 1 });
                console.log(`\nSheet: ${name}`);
                if (data.length > 0) {
                    console.log('Headers:', data[0]);
                    console.log('First Row:', data[1]);
                } else {
                    console.log('Empty Sheet');
                }
            });
        } else {
            console.log(`File not found: ${file}`);
        }
    } catch (error) {
        console.error(`Error reading ${file}:`, error.message);
    }
});
