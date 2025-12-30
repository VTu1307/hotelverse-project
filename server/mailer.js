import nodemailer from 'nodemailer';

// Cấu hình "người vận chuyển" email sử dụng dịch vụ Gmail
export const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER, // Lấy email từ file .env
    pass: process.env.EMAIL_PASS, // Lấy mật khẩu ứng dụng từ file .env
  },
});

console.log('✅ Mailer configured');    