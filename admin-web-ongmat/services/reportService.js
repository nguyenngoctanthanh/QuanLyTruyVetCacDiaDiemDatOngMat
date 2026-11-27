function buildProductionReport({ month = '2026-11', totalYield = 0, contractCount = 0, region = 'Tất cả' }) {
  const excelRows = [
    ['Loại báo cáo', 'Sản lượng theo vùng'],
    ['Tháng', month],
    ['Vùng', region],
    ['Tổng sản lượng', Number(totalYield) || 0],
    ['Số hợp đồng', Number(contractCount) || 0]
  ];

  const pdfContent = `
    <html>
      <body>
        <h1>BÁO CÁO SẢN LƯỢNG</h1>
        <p>Tháng: ${month}</p>
        <p>Vùng: ${region}</p>
        <p>Tổng sản lượng: ${Number(totalYield) || 0} kg</p>
        <p>Số hợp đồng: ${Number(contractCount) || 0}</p>
      </body>
    </html>
  `;

  return {
    type: 'production',
    month,
    region,
    totalYield: Number(totalYield) || 0,
    contractCount: Number(contractCount) || 0,
    excelRows,
    pdfContent
  };
}

module.exports = {
  buildProductionReport
};
