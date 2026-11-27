const express = require('express');
const router = express.Router();

const { createVnPayPayment, createMoMoPayment } = require('../services/paymentService');
const { calculateReputationScore, createComplaint } = require('../services/reputationService');
const { recommendFlowerLocations } = require('../services/flowerSeasonService');
const { buildProductionReport } = require('../services/reportService');
const { generateYieldAnalytics } = require('../services/analyticsService');
const { buildIotAlert } = require('../services/iotService');
const { sendMultiChannelNotification } = require('../services/notificationService');

router.get('/health', (req, res) => {
  res.json({ success: true, message: 'Advanced feature service is available.' });
});

router.post('/payments/vnpay', (req, res) => {
  const payload = createVnPayPayment(req.body || {});
  res.json({ success: true, data: payload });
});

router.post('/payments/momo', (req, res) => {
  const payload = createMoMoPayment(req.body || {});
  res.json({ success: true, data: payload });
});

router.get('/reputation/:userId', (req, res) => {
  const score = calculateReputationScore({
    completedContracts: Number(req.query.completedContracts || 0),
    disputeCount: Number(req.query.disputeCount || 0),
    reviewScore: Number(req.query.reviewScore || 0)
  });

  res.json({ success: true, data: { userId: req.params.userId, score } });
});

router.post('/complaints', (req, res) => {
  const complaint = createComplaint(req.body || {});
  res.json({ success: true, data: complaint });
});

router.get('/flower-recommendations', (req, res) => {
  const suggestions = recommendFlowerLocations({
    beeSpecies: req.query.beeSpecies,
    flower: req.query.flower,
    month: Number(req.query.month || new Date().getMonth() + 1)
  });

  res.json({ success: true, data: suggestions });
});

router.get('/reports/production', (req, res) => {
  const report = buildProductionReport({
    month: req.query.month || '2026-11',
    totalYield: req.query.totalYield || 0,
    contractCount: req.query.contractCount || 0,
    region: req.query.region || 'Tất cả'
  });

  res.json({ success: true, data: report });
});

router.get('/analytics/yield', (req, res) => {
  const rows = Array.isArray(req.query.data) ? JSON.parse(req.query.data) : [
    { region: 'Đồng Tháp', yield: 1200 },
    { region: 'Tiền Giang', yield: 950 },
    { region: 'Đồng Tháp', yield: 1450 }
  ];

  res.json({ success: true, data: generateYieldAnalytics(rows) });
});

router.post('/iot/alerts', (req, res) => {
  const alert = buildIotAlert(req.body || {});
  res.json({ success: true, data: alert });
});

router.post('/notifications/multichannel', async (req, res) => {
  try {
    const result = await sendMultiChannelNotification(req.body || {});
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
