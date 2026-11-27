function generateYieldAnalytics(rows = []) {
  const normalized = Array.isArray(rows) ? rows : [];

  if (!normalized.length) {
    return {
      totalYield: 0,
      avgYield: 0,
      topRegion: 'Chưa có dữ liệu',
      byRegion: {}
    };
  }

  const byRegion = {};
  for (const item of normalized) {
    const region = item.region || 'Khác';
    const yieldValue = Number(item.yield) || 0;
    byRegion[region] = (byRegion[region] || 0) + yieldValue;
  }

  const topRegion = Object.entries(byRegion).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Khác';
  const totalYield = Object.values(byRegion).reduce((acc, value) => acc + value, 0);

  return {
    totalYield,
    avgYield: Number((totalYield / normalized.length).toFixed(2)),
    topRegion,
    byRegion
  };
}

module.exports = {
  generateYieldAnalytics
};
