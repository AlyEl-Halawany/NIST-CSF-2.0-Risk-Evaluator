const XLSX = require('xlsx');
const file = 'NIST CSF 2.0 Data Potential Risk  Problem Statement.xlsx'; // Double space
try {
    const workbook = XLSX.readFile(file);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const data = XLSX.utils.sheet_to_json(sheet, { header: 1 });
    console.log('Headers:', data[0]);
    console.log('First Row:', data[1]);
} catch (e) { console.error(e); }
