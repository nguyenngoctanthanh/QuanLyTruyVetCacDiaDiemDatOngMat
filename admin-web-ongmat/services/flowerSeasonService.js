const flowerSeasonCatalog = [
  {
    locationName: 'Đồng bằng sông Cửu Long',
    region: 'Đồng bằng',
    beeSpecies: 'Apis cerana',
    flower: 'hoa lúa',
    suitableMonths: [2, 3, 4, 5],
    reason: 'Thời điểm nở tập trung, thích hợp cho đàn ong di cư quanh vùng trồng lúa.'
  },
  {
    locationName: 'Mộc Châu',
    region: 'Tây Bắc',
    beeSpecies: 'Apis dorsata',
    flower: 'hoa cải',
    suitableMonths: [10, 11, 12],
    reason: 'Mùa hoa cải phát triển mạnh, giúp mật thu hoạch ổn định.'
  },
  {
    locationName: 'Lâm Đồng',
    region: 'Nam Trung Bộ',
    beeSpecies: 'Apis cerana',
    flower: 'hoa cà phê',
    suitableMonths: [1, 2, 3],
    reason: 'Độ ẩm và điều kiện khí hậu phù hợp với hoa cà phê nở rộ.'
  }
];

function recommendFlowerLocations({ beeSpecies = 'Apis cerana', flower = 'hoa lúa', month = new Date().getMonth() + 1 }) {
  const normalizedBee = String(beeSpecies || '').trim().toLowerCase();
  const normalizedFlower = String(flower || '').trim().toLowerCase();

  return flowerSeasonCatalog
    .filter((item) => {
      const matchesBee = !normalizedBee || item.beeSpecies.toLowerCase().includes(normalizedBee) || normalizedBee.includes(item.beeSpecies.toLowerCase());
      const matchesFlower = !normalizedFlower || item.flower.toLowerCase().includes(normalizedFlower) || normalizedFlower.includes(item.flower.toLowerCase());
      const isSeasonal = item.suitableMonths.includes(Number(month));
      return (matchesBee || matchesFlower) && isSeasonal;
    })
    .map((item) => ({
      locationName: item.locationName,
      region: item.region,
      beeSpecies: item.beeSpecies,
      flower: item.flower,
      month,
      suitability: 90 + Math.round(Math.random() * 9),
      reason: item.reason
    }))
    .slice(0, 5);
}

module.exports = {
  recommendFlowerLocations,
  flowerSeasonCatalog
};
