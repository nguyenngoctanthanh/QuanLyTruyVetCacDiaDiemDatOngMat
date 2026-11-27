const { sendSmsOtp } = require('./smsService');

function normalizeChannels(channel) {
  if (Array.isArray(channel)) {
    return channel.map((item) => String(item).trim().toLowerCase()).filter(Boolean);
  }

  if (typeof channel === 'string') {
    return channel.split(',').map((item) => item.trim().toLowerCase()).filter(Boolean);
  }

  return ['all'];
}

async function sendMultiChannelNotification({ phone, email, otp, channel = 'all', message = 'Thông báo từ OngMat' }) {
  const requestedChannels = normalizeChannels(channel);
  const shouldSendSms = requestedChannels.includes('sms') || requestedChannels.includes('all');
  const shouldSendEmail = requestedChannels.includes('email') || requestedChannels.includes('all');
  const shouldSendPush = requestedChannels.includes('push') || requestedChannels.includes('all');
  const results = [];

  if (shouldSendSms && phone) {
    try {
      await sendSmsOtp(phone, otp, 'Ký hợp đồng');
      results.push({ channel: 'sms', status: 'sent' });
    } catch (error) {
      results.push({ channel: 'sms', status: 'failed', error: error.message });
    }
  }

  if (shouldSendEmail && email) {
    results.push({ channel: 'email', status: 'queued', message: `OTP ${otp} đã được đăng ký gửi đến ${email}` });
  }

  if (shouldSendPush) {
    results.push({ channel: 'push', status: 'queued', message });
  }

  return {
    success: results.some((item) => item.status === 'sent' || item.status === 'queued'),
    results,
    otp
  };
}

module.exports = {
  sendMultiChannelNotification
};
