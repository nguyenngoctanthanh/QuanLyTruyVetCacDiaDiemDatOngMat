const test = require('node:test');
const assert = require('node:assert/strict');

const { createVnPayPayment, createMoMoPayment } = require('../services/paymentService');
const { calculateReputationScore, createComplaint } = require('../services/reputationService');
const { recommendFlowerLocations } = require('../services/flowerSeasonService');
const { buildProductionReport } = require('../services/reportService');
const { generateYieldAnalytics } = require('../services/analyticsService');
const { buildIotAlert } = require('../services/iotService');
const { sendMultiChannelNotification } = require('../services/notificationService');

test('VNPay and MoMo payment payloads are generated with gateway metadata', () => {
  const vnpay = createVnPayPayment({ amount: 1500000, orderId: 'HD-001', description: 'Đặt cọc hợp đồng' });
  const momo = createMoMoPayment({ amount: 3000000, orderId: 'HD-002', description: 'Thanh toán tiền thuê' });

  assert.equal(vnpay.gateway, 'vnpay');
  assert.equal(vnpay.amount, 1500000);
  assert.equal(vnpay.status, 'pending');
  assert.equal(momo.gateway, 'momo');
  assert.equal(momo.amount, 3000000);
  assert.equal(momo.status, 'pending');
});

test('configured gateway credentials produce signed live payment requests', () => {
  process.env.VNPAY_TMN_CODE = 'TEST_TMN';
  process.env.VNPAY_HASH_SECRET = 'TEST_HASH_SECRET';
  process.env.MOMO_PARTNER_CODE = 'MOMO_TEST';
  process.env.MOMO_SECRET_KEY = 'MOMO_TEST_SECRET';

  const vnpay = createVnPayPayment({ amount: 1200000, orderId: 'HD-LIVE-1', description: 'Đặt cọc hợp đồng' });
  const momo = createMoMoPayment({ amount: 2000000, orderId: 'HD-LIVE-2', description: 'Thanh toán tiền thuê' });

  assert.equal(vnpay.mode, 'live');
  assert.match(vnpay.paymentUrl, /vnp_SecureHash/);
  assert.ok(typeof vnpay.config.secureHash === 'string');
  assert.equal(momo.mode, 'live');
  assert.ok(momo.config.signature);
  assert.ok(momo.requestId);
  assert.ok(momo.paymentUrl || momo.redirectUrl);

  delete process.env.VNPAY_TMN_CODE;
  delete process.env.VNPAY_HASH_SECRET;
  delete process.env.MOMO_PARTNER_CODE;
  delete process.env.MOMO_SECRET_KEY;
});

test('reputation score and complaint creation are consistent', () => {
  const score = calculateReputationScore({ completedContracts: 8, disputeCount: 1, reviewScore: 4.7 });
  const complaint = createComplaint({ userId: 'U-01', type: 'Tranh chấp', evidence: ['hợp đồng', 'đánh giá'] });

  assert.ok(score >= 0 && score <= 1000);
  assert.equal(complaint.userId, 'U-01');
  assert.equal(complaint.status, 'open');
  assert.equal(complaint.evidence.length, 2);
});

test('seasonal flower recommendation returns suitable location suggestions', () => {
  const suggestions = recommendFlowerLocations({ beeSpecies: 'Apis cerana', flower: 'hoa lúa', month: 3 });

  assert.ok(Array.isArray(suggestions));
  assert.ok(suggestions.length > 0);
  assert.ok(suggestions[0].locationName);
});

test('production report metadata is generated for PDF and Excel', () => {
  const report = buildProductionReport({ month: '2026-11', totalYield: 3200, contractCount: 5 });

  assert.equal(report.type, 'production');
  assert.ok(report.excelRows.length >= 2);
  assert.ok(report.pdfContent.includes('BÁO CÁO SẢN LƯỢNG'));
});

test('yield analytics create a valid summary', () => {
  const analytics = generateYieldAnalytics([
    { region: 'Đồng Tháp', yield: 1200 },
    { region: 'Tiền Giang', yield: 950 },
    { region: 'Đồng Tháp', yield: 1450 }
  ]);

  assert.equal(analytics.topRegion, 'Đồng Tháp');
  assert.ok(analytics.totalYield > 0);
});

test('IoT telemetry alert is built for risky threshold values', () => {
  const alert = buildIotAlert({ hiveWeight: 540, temperature: 36, humidity: 82, rainfall: 160 });

  assert.equal(alert.level, 'warning');
  assert.ok(alert.message.includes('ngập lụt') || alert.message.includes('dịch bệnh'));
});

test('multi-channel notifications accept comma-separated channels and return queued results', async () => {
  const result = await sendMultiChannelNotification({
    phone: '0987654321',
    email: 'demo@ongmat.vn',
    otp: '123456',
    channel: 'sms,email',
    message: 'Test production-like notification'
  });

  assert.equal(result.success, true);
  assert.ok(result.results.some((item) => item.channel === 'sms'));
  assert.ok(result.results.some((item) => item.channel === 'email'));
});
