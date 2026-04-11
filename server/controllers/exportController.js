const pool = require('../config/database');
const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');

const generateExcel = async (req, res) => {
    try {
        const {
            visit_year,
            area,
            city,
            branch,
            company_name,
            company_type,
            industrial_visit,
            scope,
            company_status
        } = req.body;

        // Build query with filters
        let query = 'SELECT company_id, company_name, company_type, city, area, branch, package, bond, hr_name, hr_contact, hr_email, skills, remarks, visit_year, DATE(visit_date) as visit_date, industrial_visit, scope, company_website, company_status, status_color, created_at, updated_at FROM master_companies WHERE 1=1';
        const params = [];

        // Apply filters
        if (visit_year) {
            query += ' AND visit_year = ?';
            params.push(visit_year);
        }
        if (area) {
            query += ' AND area = ?';
            params.push(area);
        }
        if (city) {
            query += ' AND city = ?';
            params.push(city);
        }
        if (branch) {
            query += ' AND branch LIKE ?';
            params.push(`%${branch}%`);
        }
        if (company_name) {
            query += ' AND company_name LIKE ?';
            params.push(`%${company_name}%`);
        }
        if (company_type) {
            query += ' AND company_type = ?';
            params.push(company_type);
        }
        if (industrial_visit) {
            query += ' AND industrial_visit = ?';
            params.push(industrial_visit);
        }
        if (scope) {
            query += ' AND scope = ?';
            params.push(scope);
        }
        if (company_status) {
            query += ' AND company_status = ?';
            params.push(company_status);
        }

        query += ' ORDER BY company_name ASC';

        const [companies] = await pool.query(query, params);

        // Create Excel workbook
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Companies Report');

        // Title
        worksheet.mergeCells('A1:M1');
        worksheet.getCell('A1').value = 'Training & Placement Company Report';
        worksheet.getCell('A1').font = { size: 20, bold: true };
        worksheet.getCell('A1').alignment = { horizontal: 'center' };

        // Subtitle
        const hasFilters = [
            visit_year,
            area,
            city,
            branch,
            company_name,
            company_type,
            industrial_visit,
            scope,
            company_status
        ].some(value => value);
        const subtitle = hasFilters ? 'Filtered Company Report' : 'Complete Master Data';
        worksheet.mergeCells('A2:M2');
        worksheet.getCell('A2').value = subtitle;
        worksheet.getCell('A2').font = { size: 14, bold: true };
        worksheet.getCell('A2').alignment = { horizontal: 'center' };

        // Report date
        worksheet.mergeCells('A3:M3');
        worksheet.getCell('A3').value = `Generated on: ${new Date().toLocaleString()}`;
        worksheet.getCell('A3').font = { size: 10 };
        worksheet.getCell('A3').alignment = { horizontal: 'right' };

        // Table headers
        const headers = [
            'Company Name', 'Company Type', 'City', 'Area', 'Branch', 'Package', 'Bond',
            'HR Name', 'HR Contact', 'HR Email', 'Visit Year', 'Scope', 'Company Status'
        ];

        worksheet.addRow([]);
        const headerRow = worksheet.addRow(headers);
        headerRow.font = { bold: true };
        headerRow.alignment = { horizontal: 'center' };

        // Add data rows
        companies.forEach(company => {
            worksheet.addRow([
                company.company_name || '',
                company.company_type || '',
                company.city || '',
                company.area || '',
                company.branch || '',
                company.package ? parseFloat(company.package) : '',
                company.bond || '',
                company.hr_name || '',
                company.hr_contact || '',
                company.hr_email || '',
                company.visit_year ? parseInt(company.visit_year) : '',
                company.scope || '',
                company.company_status || ''
            ]);
        });

        // Set column widths
        worksheet.columns = [
            { width: 25 }, // Company Name
            { width: 15 }, // Company Type
            { width: 15 }, // City
            { width: 15 }, // Area
            { width: 15 }, // Branch
            { width: 10 }, // Package
            { width: 10 }, // Bond
            { width: 20 }, // HR Name
            { width: 15 }, // HR Contact
            { width: 25 }, // HR Email
            { width: 10 }, // Visit Year
            { width: 15 }, // Scope
            { width: 15 }  // Company Status
        ];

        // Send Excel file
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename="companies_report.xlsx"');

        await workbook.xlsx.write(res);
        res.end();
    } catch (error) {
        console.error('Error generating Excel:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

const generatePdf = async (req, res) => {
    try {
        const {
            visit_year,
            area,
            city,
            branch,
            company_name,
            company_type,
            industrial_visit,
            scope,
            company_status
        } = req.body;

        // Build query with filters
        let query = 'SELECT company_id, company_name, company_type, city, area, branch, package, bond, hr_name, hr_contact, hr_email, skills, remarks, visit_year, DATE(visit_date) as visit_date, industrial_visit, scope, company_website, company_status, status_color, created_at, updated_at FROM master_companies WHERE 1=1';
        const params = [];

        // Apply filters
        if (visit_year) {
            query += ' AND visit_year = ?';
            params.push(visit_year);
        }
        if (area) {
            query += ' AND area = ?';
            params.push(area);
        }
        if (city) {
            query += ' AND city = ?';
            params.push(city);
        }
        if (branch) {
            query += ' AND branch LIKE ?';
            params.push(`%${branch}%`);
        }
        if (company_name) {
            query += ' AND company_name LIKE ?';
            params.push(`%${company_name}%`);
        }
        if (company_type) {
            query += ' AND company_type = ?';
            params.push(company_type);
        }
        if (industrial_visit) {
            query += ' AND industrial_visit = ?';
            params.push(industrial_visit);
        }
        if (scope) {
            query += ' AND scope = ?';
            params.push(scope);
        }
        if (company_status) {
            query += ' AND company_status = ?';
            params.push(company_status);
        }

        query += ' ORDER BY company_name ASC';

        const [companies] = await pool.query(query, params);

        // Create PDF document
        const doc = new PDFDocument({ size: 'A4', layout: 'landscape' });
        const buffers = [];

        doc.on('data', buffers.push.bind(buffers));
        doc.on('end', () => {
            const pdfData = Buffer.concat(buffers);
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', 'attachment; filename="companies_report.pdf"');
            res.send(pdfData);
        });

        // Title
        doc.fontSize(20).text('Training & Placement Company Report', { align: 'center' });
        doc.moveDown();

        // Subtitle
        const hasFilters = [
            visit_year,
            area,
            city,
            branch,
            company_name,
            company_type,
            industrial_visit,
            scope,
            company_status
        ].some(value => value);
        const subtitle = hasFilters ? 'Filtered Company Report' : 'Complete Master Data';
        doc.fontSize(14).text(subtitle, { align: 'center' });
        doc.moveDown();

        // Report date
        doc.fontSize(10).text(`Generated on: ${new Date().toLocaleString()}`, { align: 'right' });
        doc.moveDown();

        // Table headers
        const headers = [
            'Company Name', 'Type', 'City', 'Area', 'Branch', 'Package', 'Bond',
            'HR Name', 'HR Contact', 'HR Email', 'Visit Year', 'Scope', 'Status'
        ];

        const columnWidths = [80, 50, 50, 50, 50, 50, 40, 70, 60, 80, 50, 50, 60];
        const leftMargin = 50;
        const rowHeight = 18;
        let yPosition = doc.y + 20;

        // Helper function to draw a complete row with borders
        const drawRowWithBorders = (rowData, yPos, isHeader = false) => {
            const fontSize = isHeader ? 10 : 8;
            const font = isHeader ? 'Helvetica-Bold' : 'Helvetica';
            
            doc.fontSize(fontSize).font(font);
            
            // Draw horizontal line at top of row
            const lineEndX = leftMargin + columnWidths.reduce((sum, width) => sum + width, 0);
            doc.moveTo(leftMargin, yPos).lineTo(lineEndX, yPos).stroke();
            
            // Draw each cell with vertical borders
            rowData.forEach((data, colIndex) => {
                const x = columnWidths.slice(0, colIndex).reduce((sum, width) => sum + width, leftMargin);
                const width = columnWidths[colIndex];
                
                // Draw vertical line for left border of cell
                doc.moveTo(x, yPos).lineTo(x, yPos + rowHeight).stroke();
                
                // Draw text
                doc.text(data, x + 2, yPos + 3, { 
                    width: width - 4, 
                    align: isHeader ? 'center' : 'left'
                });
                
                // Draw vertical line for right border of last column
                if (colIndex === rowData.length - 1) {
                    doc.moveTo(x + width, yPos).lineTo(x + width, yPos + rowHeight).stroke();
                }
            });
            
            // Draw horizontal line at bottom of row
            doc.moveTo(leftMargin, yPos + rowHeight).lineTo(lineEndX, yPos + rowHeight).stroke();
            
            return yPos + rowHeight;
        };

        // Draw header row with borders
        yPosition = drawRowWithBorders(headers, yPosition, true);
        yPosition += 10;

        // Add data rows
        companies.forEach((company, rowIndex) => {
            const rowData = [
                company.company_name || '',
                company.company_type || '',
                company.city || '',
                company.area || '',
                company.branch || '',
                company.package ? company.package.toString() : '',
                company.bond || '',
                company.hr_name || '',
                company.hr_contact || '',
                company.hr_email || '',
                company.visit_year ? company.visit_year.toString() : '',
                company.scope || '',
                company.company_status || ''
            ];

            // Check if we need a new page
            if (yPosition + rowHeight > 550) {
                doc.addPage();
                yPosition = 50;

                // Redraw headers on new page
                yPosition = drawRowWithBorders(headers, yPosition, true);
                yPosition += 10;
            }

            yPosition = drawRowWithBorders(rowData, yPosition, false);
            yPosition += 5;
        });

        // Footer
        doc.fontSize(8).text('Generated by Training & Placement Management System', 0, 570, { width: 842, align: 'center' });

        doc.end();
    } catch (error) {
        console.error('Error generating PDF:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

module.exports = {
    generateExcel,
    generatePdf
};
