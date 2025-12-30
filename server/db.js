import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

// Load biến môi trường từ file .env
dotenv.config();

// Cấu hình kết nối MySQL
// Lưu ý: Đảm bảo bạn đã tạo database 'smart_hotel_db' trong phpMyAdmin
export const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || '24smart_hotel_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Hàm kiểm tra kết nối (Optional - dùng để debug khi server khởi động)
export async function checkDbConnection() {
  try {
    const connection = await pool.getConnection();
    console.log("✅ [MySQL] Kết nối cơ sở dữ liệu thành công!");
    connection.release();
    return true;
  } catch (error) {
    console.error("❌ [MySQL] Lỗi kết nối:", error.message);
    return false;
  }
}