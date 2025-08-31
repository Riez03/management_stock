const puppeteer = require('puppeteer');
const ExcelJS = require('exceljs');

class ReportService {
  async generateStockReportPDF(products, filters = {}) {
    try {
      const browser = await puppeteer.launch();
      const page = await browser.newPage();
      
      const html = this.generateStockReportHTML(products, filters);
      await page.setContent(html);
      
      const pdf = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: {
          top: '20px',
          right: '20px',
          bottom: '20px',
          left: '20px'
        }
      });
      
      await browser.close();
      return pdf;
    } catch (error) {
      throw new Error(`PDF generation failed: ${error.message}`);
    }
  }

  async generateStockReportExcel(products) {
    try {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Stock Report');
      
      // Add headers
      worksheet.columns = [
        { header: 'ID', key: 'id', width: 10 },
        { header: 'Product Name', key: 'name', width: 30 },
        { header: 'Category', key: 'category', width: 20 },
        { header: 'Supplier', key: 'supplier', width: 25 },
        { header: 'Price', key: 'price', width: 15 },
        { header: 'Stock Quantity', key: 'stock_quantity', width: 15 },
        { header: 'Min Stock Level', key: 'min_stock_level', width: 15 }
      ];
      
      // Add data
      products.forEach(product => {
        worksheet.addRow({
          id: product.id,
          name: product.name,
          category: product.category?.name || 'N/A',
          supplier: product.supplier?.name || 'N/A',
          price: product.price,
          stock_quantity: product.stock_quantity,
          min_stock_level: product.min_stock_level
        });
      });
      
      // Style headers
      worksheet.getRow(1).font = { bold: true };
      worksheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE0E0E0' }
      };
      
      return await workbook.xlsx.writeBuffer();
    } catch (error) {
      throw new Error(`Excel generation failed: ${error.message}`);
    }
  }

  generateStockReportHTML(products, filters) {
    const currentDate = new Date().toLocaleDateString();
    
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Stock Report</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          .header { text-align: center; margin-bottom: 30px; }
          table { width: 100%; border-collapse: collapse; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          th { background-color: #f2f2f2; font-weight: bold; }
          .low-stock { background-color: #ffebee; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Stockify - Stock Report</h1>
          <p>Generated on: ${currentDate}</p>
        </div>
        
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Product Name</th>
              <th>Category</th>
              <th>Supplier</th>
              <th>Price</th>
              <th>Stock Quantity</th>
              <th>Min Stock Level</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${products.map(product => `
              <tr class="${product.stock_quantity < product.min_stock_level ? 'low-stock' : ''}">
                <td>${product.id}</td>
                <td>${product.name}</td>
                <td>${product.category?.name || 'N/A'}</td>
                <td>${product.supplier?.name || 'N/A'}</td>
                <td>$${product.price}</td>
                <td>${product.stock_quantity}</td>
                <td>${product.min_stock_level}</td>
                <td>${product.stock_quantity < product.min_stock_level ? 'Low Stock' : 'Normal'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </body>
      </html>
    `;
  }
}

module.exports = new ReportService();