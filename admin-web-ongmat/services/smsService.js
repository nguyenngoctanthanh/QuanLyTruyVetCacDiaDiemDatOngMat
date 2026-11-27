const axios = require('axios');

function isPlaceholder(value) {
  if (typeof value !== 'string') return true;
  const trimmed = value.trim();
  return !trimmed || /^(YOUR_|CHANGE_THIS|DEMO|EXAMPLE|PLACEHOLDER)/i.test(trimmed);
}

const SPEEDSMS_AUTH_TOKEN = process.env.SPEEDSMS_AUTH_TOKEN || process.env.SPEEDSMS_API_KEY || '';
const SPEEDSMS_SENDER = process.env.SPEEDSMS_SENDER || '';

/**
 * Gửi SMS OTP đến số điện thoại thật
 * @param {string} phone - Số điện thoại người nhận (vd: 0912345678)
 * @param {string} otpCode - Mã OTP 6 chữ số
 * @param {string} actionType - 'DANG_KY' hoặc 'KY_HOP_DONG'
 */
async function sendSmsOtp(phone, otpCode, actionType) {
  if (!phone || !otpCode) {
    throw new Error('Thiếu số điện thoại hoặc mã OTP để gửi SMS.');
  }

  let formattedPhone = String(phone).trim().replace(/\s+/g, '');
  if (formattedPhone.startsWith('0')) {
    formattedPhone = '84' + formattedPhone.substring(1);
  }

  const actionText = actionType === 'KY_HOP_DONG' ? 'ky hop dong' : 'dang ky tai khoan';
  const content = `[OngMat] Ma OTP xac thuc ${actionText} cua ban la: ${otpCode}. Ma co hieu luc trong 3 phut.`;

  if (isPlaceholder(SPEEDSMS_AUTH_TOKEN)) {
    return {
      success: true,
      mode: 'demo',
      message: 'SpeedSMS chưa được cấu hình; hệ thống đang chạy ở chế độ demo và chỉ trả về mã OTP mẫu.',
      to: formattedPhone,
      content,
      sender: SPEEDSMS_SENDER || 'ONGMAT',
      otpCode
    };
  }

  try {
    const response = await axios.post(
      'https://api.speedsms.vn/index.php/sms/send',
      {
        to: [formattedPhone],
        content: content,
        sms_type: 2,
        sender: SPEEDSMS_SENDER || ''
      },
      {
        headers: {
          'Authorization': `Basic ${Buffer.from(`${SPEEDSMS_AUTH_TOKEN}:x`).toString('base64')}`,
          'Content-Type': 'application/json'
        }
      }
    );
    return { success: true, mode: 'live', data: response.data };
  } catch (error) {
    console.error('Loi gui tin nhan SMS OTP:', error.response?.data || error.message);
    throw new Error('Không thể gửi tin nhắn OTP qua SMS.');
  }
}

module.exports = { sendSmsOtp };