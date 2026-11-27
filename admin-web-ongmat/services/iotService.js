function buildIotAlert({ hiveWeight = 0, temperature = 0, humidity = 0, rainfall = 0 }) {
  const warnings = [];

  if (Number(temperature) >= 35) {
    warnings.push('nhiệt độ cao, có nguy cơ dịch bệnh');
  }

  if (Number(humidity) >= 80) {
    warnings.push('độ ẩm cao, tăng nguy cơ bệnh nấm');
  }

  if (Number(rainfall) >= 150) {
    warnings.push('ngập lụt');
  }

  if (Number(hiveWeight) < 500) {
    warnings.push('khối lượng thùng thấp, cần kiểm tra sức khỏe đàn');
  }

  const level = warnings.length ? 'warning' : 'normal';
  const message = warnings.length
    ? `Cảnh báo: ${warnings.join('; ')}. Hãy kiểm tra đàn ong, vùng trồng và lưới tưới tiêu ngay.`
    : 'Mức độ ổn định, không có cảnh báo nào trong thời gian gần đây.';

  return {
    level,
    message,
    telemetry: {
      hiveWeight: Number(hiveWeight) || 0,
      temperature: Number(temperature) || 0,
      humidity: Number(humidity) || 0,
      rainfall: Number(rainfall) || 0
    },
    createdAt: new Date().toISOString()
  };
}

module.exports = {
  buildIotAlert
};
