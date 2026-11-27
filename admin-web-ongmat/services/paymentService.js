const crypto = require('crypto');

function isPlaceholder(value) {
  if (typeof value !== 'string') return true;
  const normalized = value.trim();
  return !normalized || /^(YOUR_|CHANGE_THIS|DEMO|EXAMPLE|PLACEHOLDER)/i.test(normalized);
}

function getBaseUrl() {
  return process.env.PUBLIC_BASE_URL || process.env.APP_BASE_URL || 'http://localhost:3000';
}

function getGatewayState(gatewayName) {
  if (gatewayName === 'vnpay') {
    return {
      configured: !isPlaceholder(process.env.VNPAY_TMN_CODE) && !isPlaceholder(process.env.VNPAY_HASH_SECRET),
      tmnCode: process.env.VNPAY_TMN_CODE || 'DEMO_TMN_CODE',
      hashSecret: process.env.VNPAY_HASH_SECRET || 'DEMO_HASH_SECRET',
      apiUrl: process.env.VNPAY_API_URL || 'https://sandbox.vnpayment.vn/merchant_webapi/api/transaction'
    };
  }

  return {
    configured: !isPlaceholder(process.env.MOMO_PARTNER_CODE) && !isPlaceholder(process.env.MOMO_SECRET_KEY),
    partnerCode: process.env.MOMO_PARTNER_CODE || 'DEMO_PARTNER_CODE',
    accessKey: process.env.MOMO_ACCESS_KEY || 'DEMO_ACCESS_KEY',
    secretKey: process.env.MOMO_SECRET_KEY || 'DEMO_SECRET_KEY',
    apiUrl: process.env.MOMO_API_URL || 'https://test-payment.momo.vn/v2/gateway/api/create'
  };
}

function buildVnPaySecureHash(params, hashSecret) {
  const entries = Object.entries(params)
    .filter(([_, value]) => value !== undefined && value !== null && value !== '')
    .sort(([a], [b]) => a.localeCompare(b));

  const queryString = entries.map(([key, value]) => `${key}=${String(value)}`).join('&');
  return crypto.createHmac('sha512', hashSecret).update(queryString).digest('hex');
}

function buildMomoSignature({ partnerCode, accessKey, requestId, amount, orderId, orderInfo, redirectUrl, ipnUrl, extraData, requestType, secretKey }) {
  const raw = [
    `accessKey=${accessKey}`,
    `amount=${amount}`,
    `extraData=${extraData || ''}`,
    `ipnUrl=${ipnUrl || ''}`,
    `orderId=${orderId}`,
    `orderInfo=${orderInfo}`,
    `partnerCode=${partnerCode}`,
    `redirectUrl=${redirectUrl}`,
    `requestId=${requestId}`,
    `requestType=${requestType}`
  ].join('&');

  return crypto.createHmac('sha256', secretKey).update(raw).digest('hex');
}

function createVnPayPayment({ amount, orderId, description, currency = 'VND' }) {
  const state = getGatewayState('vnpay');
  const resolvedOrderId = orderId || `ORDER-${Date.now()}`;
  const resolvedAmount = Math.max(0, Number(amount) || 0);
  const createdAt = new Date();
  const createDate = createdAt.toISOString().replace(/[-:T.]/g, '').slice(0, 14);
  const expiryDate = new Date(createdAt.getTime() + 15 * 60 * 1000).toISOString().replace(/[-:T.]/g, '').slice(0, 14);

  const params = {
    vnp_Version: '2.1.0',
    vnp_Command: 'pay',
    vnp_TmnCode: state.tmnCode,
    vnp_Amount: String(Math.round(resolvedAmount * 100)),
    vnp_CurrCode: currency,
    vnp_TxnRef: resolvedOrderId,
    vnp_OrderInfo: description || 'Thanh toán trên OngMat',
    vnp_OrderType: 'other',
    vnp_Locale: 'vn',
    vnp_ReturnUrl: `${getBaseUrl()}/api/advanced/payments/vnpay/callback`,
    vnp_IpAddr: '127.0.0.1',
    vnp_CreateDate: createDate,
    vnp_ExpireDate: expiryDate
  };

  if (state.configured) {
    const secureHash = buildVnPaySecureHash(params, state.hashSecret);
    const paymentUrl = `${state.apiUrl}?${Object.entries(params)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => `${key}=${encodeURIComponent(String(value))}`)
      .join('&')}&vnp_SecureHash=${secureHash}`;

    return {
      gateway: 'vnpay',
      orderId: resolvedOrderId,
      amount: resolvedAmount,
      currency,
      description: params.vnp_OrderInfo,
      status: 'pending',
      paymentType: 'deposit',
      mode: 'live',
      config: {
        configured: true,
        tmnCode: state.tmnCode,
        apiUrl: state.apiUrl,
        secureHash
      },
      paymentUrl,
      redirectUrl: paymentUrl,
      createdAt: createdAt.toISOString()
    };
  }

  return {
    gateway: 'vnpay',
    orderId: resolvedOrderId,
    amount: resolvedAmount,
    currency,
    description: params.vnp_OrderInfo,
    status: 'pending',
    paymentType: 'deposit',
    mode: 'demo',
    config: {
      configured: false,
      tmnCode: state.tmnCode,
      apiUrl: state.apiUrl,
      secureHash: null
    },
    redirectUrl: `${getBaseUrl()}/api/advanced/payments/vnpay/demo?orderId=${encodeURIComponent(resolvedOrderId)}`,
    createdAt: createdAt.toISOString()
  };
}

function createMoMoPayment({ amount, orderId, description, currency = 'VND' }) {
  const state = getGatewayState('momo');
  const resolvedOrderId = orderId || `MOMO-${Date.now()}`;
  const resolvedAmount = Math.max(0, Number(amount) || 0);
  const requestId = `MOMO-${Date.now()}`;
  const redirectUrl = `${getBaseUrl()}/api/advanced/payments/momo/callback`;
  const ipnUrl = `${getBaseUrl()}/api/advanced/payments/momo/ipn`;

  if (state.configured) {
    const signature = buildMomoSignature({
      partnerCode: state.partnerCode,
      accessKey: state.accessKey,
      requestId,
      amount: String(Math.round(resolvedAmount)),
      orderId: resolvedOrderId,
      orderInfo: description || 'Thanh toán trên OngMat',
      redirectUrl,
      ipnUrl,
      extraData: '',
      requestType: 'captureWallet',
      secretKey: state.secretKey
    });

    const payload = {
      partnerCode: state.partnerCode,
      accessKey: state.accessKey,
      requestId,
      amount: String(Math.round(resolvedAmount)),
      orderId: resolvedOrderId,
      orderInfo: description || 'Thanh toán trên OngMat',
      redirectUrl,
      ipnUrl,
      extraData: '',
      requestType: 'captureWallet',
      signature,
      lang: 'vi'
    };

    return {
      gateway: 'momo',
      orderId: resolvedOrderId,
      requestId,
      amount: resolvedAmount,
      currency,
      description: payload.orderInfo,
      status: 'pending',
      paymentType: 'rent',
      mode: 'live',
      config: {
        configured: true,
        partnerCode: state.partnerCode,
        apiUrl: state.apiUrl,
        signature
      },
      paymentUrl: `${state.apiUrl}?${new URLSearchParams(payload).toString()}`,
      redirectUrl: payload.redirectUrl,
      payload,
      createdAt: new Date().toISOString()
    };
  }

  return {
    gateway: 'momo',
    orderId: resolvedOrderId,
    requestId,
    amount: resolvedAmount,
    currency,
    description: description || 'Thanh toán trên OngMat',
    status: 'pending',
    paymentType: 'rent',
    mode: 'demo',
    config: {
      configured: false,
      partnerCode: state.partnerCode,
      apiUrl: state.apiUrl,
      signature: null
    },
    redirectUrl: `${getBaseUrl()}/api/advanced/payments/momo/demo?orderId=${encodeURIComponent(resolvedOrderId)}`,
    createdAt: new Date().toISOString()
  };
}

module.exports = {
  createVnPayPayment,
  createMoMoPayment
};
