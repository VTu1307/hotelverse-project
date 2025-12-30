import { randomUUID } from "crypto";
import { pool } from "./db.js"; // ⚠️ Quan trọng: Thêm đuôi .js

// --- (Đã xóa các Interface vì JS không cần) ---

// --- IMPLEMENT MYSQL ---
export class MySQLStorage {
  
  // User & Auth
  async getUser(id) {
    const [rows] = await pool.query("SELECT * FROM users WHERE id = ?", [id]);
    return rows[0];
  }

  async getUserByUsername(username) {
    const [rows] = await pool.query("SELECT * FROM users WHERE username = ?", [username]);
    return rows[0];
  }

  async createUser(insertUser) {
    const newId = randomUUID();
    const user = { id: newId, ...insertUser, role: insertUser.role || 'customer' };
    await pool.query(
      "INSERT INTO users (id, username, email, password, role) VALUES (?, ?, ?, ?, ?)", 
      [user.id, user.username, user.email, user.password, user.role]
    );
    return user;
  }

  // Khách hàng & Phòng
  async getRooms() {
    const [rows] = await pool.query("SELECT * FROM rooms WHERE is_active = 1");
    return rows;
  }

  async getRoomById(roomId) {
    const [rows] = await pool.query("SELECT * FROM rooms WHERE id = ? AND is_active = 1", [roomId]);
    return rows[0];
  }

  async createBooking(booking) {
    const [result] = await pool.query(
      "INSERT INTO bookings (user_id, room_id, check_in_date, check_out_date, total_price) VALUES (?, ?, ?, ?, ?)", 
      [booking.user_id, booking.room_id, booking.check_in_date, booking.check_out_date, booking.total_price]
    );
    return { id: result.insertId };
  }

  async getMyBookings(userId) {
    const [rows] = await pool.query(
      `SELECT b.*, r.room_number, r.type, r.image_url 
       FROM bookings AS b 
       JOIN rooms AS r ON b.room_id = r.id 
       WHERE b.user_id = ? 
       ORDER BY b.check_in_date DESC`, 
      [userId]
    );
    return rows;
  }

  async isRoomAvailable(roomId, checkInDate, checkOutDate) {
    const [rows] = await pool.query(
      `SELECT COUNT(*) AS count FROM bookings 
       WHERE room_id = ? AND (? < check_out_date AND ? > check_in_date)`, 
      [roomId, checkInDate, checkOutDate]
    );
    return rows[0].count === 0;
  }

  // Admin Core
  async getAllBookings() {
    const [rows] = await pool.query(
      `SELECT b.*, r.room_number, u.username AS guest_name, u.email AS guest_email
       FROM bookings AS b 
       JOIN rooms AS r ON b.room_id = r.id 
       JOIN users AS u ON b.user_id = u.id 
       ORDER BY b.check_in_date DESC`
    );
    return rows;
  }

  async updateBookingStatus(bookingId, status) {
    const [result] = await pool.query("UPDATE bookings SET status = ? WHERE id = ?", [status, bookingId]);
    return result.affectedRows > 0;
  }

  async addRoom(room) {
    const [result] = await pool.query(
      "INSERT INTO rooms (room_number, type, price_per_night, image_url, guests, beds, size_sqft) VALUES (?, ?, ?, ?, ?, ?, ?)", 
      [room.room_number, room.type, room.price_per_night, room.image_url, room.guests, room.beds, room.size_sqft]
    );
    const newRoomId = result.insertId;
    
    // Tạo thiết bị mặc định
    await pool.query(
      `INSERT INTO smart_devices (room_id, device_type, status, value) 
       VALUES (?, 'light', 0, 0), (?, 'ac', 0, 22), (?, 'tv', 0, 0), (?, 'curtain', 0, 0), (?, 'vacuum', 0, 0)`, 
      [newRoomId, newRoomId, newRoomId, newRoomId, newRoomId]
    );
    return { id: newRoomId };
  }

  async updateRoom(roomId, room) {
    try {
      // Build dynamic UPDATE to support partial updates
      const fields = [];
      const values = [];
      
      if (room.room_number !== undefined) { 
        fields.push('room_number = ?'); 
        values.push(room.room_number); 
      }
      if (room.number !== undefined && !room.room_number) { 
        fields.push('room_number = ?'); 
        values.push(room.number); 
      }
      if (room.type !== undefined) { 
        fields.push('type = ?'); 
        values.push(room.type); 
      }
      if (room.price_per_night !== undefined) { 
        fields.push('price_per_night = ?'); 
        values.push(room.price_per_night); 
      }
      if (room.price !== undefined && !room.price_per_night) { 
        fields.push('price_per_night = ?'); 
        values.push(room.price); 
      }
      if (room.image_url !== undefined) { 
        fields.push('image_url = ?'); 
        values.push(room.image_url); 
      }
      if (room.guests !== undefined) { 
        fields.push('guests = ?'); 
        values.push(room.guests); 
      }
      if (room.beds !== undefined) { 
        fields.push('beds = ?'); 
        values.push(room.beds); 
      }
      if (room.size_sqft !== undefined) { 
        fields.push('size_sqft = ?'); 
        values.push(room.size_sqft); 
      }
      
      if (fields.length === 0) {
        console.log(`📝 Update room ${roomId}: no fields to update`);
        return true;
      }
      
      values.push(roomId);
      const query = `UPDATE rooms SET ${fields.join(', ')} WHERE id = ?`;
      
      console.log(`📝 Update query: ${query}`);
      console.log(`📝 Values: ${JSON.stringify(values)}`);
      
      const [result] = await pool.query(query, values);
      console.log(`✅ Room ${roomId} updated successfully. Affected rows: ${result.affectedRows}`);
      return result.affectedRows > 0;
    } catch (error) {
      console.error(`❌ Update room error: ${error.message}`);
      console.error(`Stack: ${error.stack}`);
      throw error;
    }
  }


  async deleteRoom(roomId) {
    const [result] = await pool.query("UPDATE rooms SET is_active = 0 WHERE id = ?", [roomId]);
    return result.affectedRows > 0;
  }

  // Thiết bị IoT
  async getAllDevices() {
    const [rows] = await pool.query(
      `SELECT d.*, r.room_number 
       FROM smart_devices AS d 
       JOIN rooms AS r ON d.room_id = r.id 
       WHERE r.is_active = 1 
       ORDER BY r.room_number, d.id`
    );
    return rows;
  }

  async getDeviceStatus(roomId) {
    const [rows] = await pool.query("SELECT * FROM smart_devices WHERE room_id = ?", [roomId]);
    return rows;
  }

  async updateDeviceStatus(deviceId, newStatus, newValue) {
    let query; 
    let params;
    
    // Trong JS, kiểm tra undefined thay vì optional param
    if (newValue !== undefined) {
      query = "UPDATE smart_devices SET status = ?, value = ? WHERE id = ?";
      params = [newStatus, newValue, deviceId];
    } else {
      query = "UPDATE smart_devices SET status = ? WHERE id = ?";
      params = [newStatus, deviceId];
    }
    const [result] = await pool.query(query, params);
    return result.affectedRows > 0;
  }

  async checkActiveBooking(userId, roomId) {
    const [rows] = await pool.query(
      `SELECT COUNT(*) AS count FROM bookings 
       WHERE user_id = ? AND room_id = ? AND status = 'checked-in' 
       AND CURDATE() BETWEEN check_in_date AND check_out_date`, 
      [userId, roomId]
    );
    return rows[0].count > 0;
  }

  // --- ✅ CÁC HÀM MỚI CHO CHI PHÍ (EXPENSES) ---
  
  async getExpenses() {
    const [rows] = await pool.query("SELECT * FROM expenses ORDER BY date DESC");
    return rows;
  }

  async addExpense(expense) {
    const [result] = await pool.query(
      "INSERT INTO expenses (category, amount, date, description) VALUES (?, ?, ?, ?)", 
      [expense.category, expense.amount, expense.date, expense.description || '']
    );
    return { id: result.insertId, ...expense };
  }

  async deleteExpense(id) {
    const [result] = await pool.query("DELETE FROM expenses WHERE id = ?", [id]);
    return result.affectedRows > 0;
  }

  // ✅ CẬP NHẬT DASHBOARD
  async getDashboardStatistics() {
    // 1. Doanh thu
    const [revenueRows] = await pool.query("SELECT SUM(total_price) AS totalRevenue FROM bookings WHERE status IN ('checked-in', 'checked-out', 'confirmed')");
    const totalRevenue = parseFloat(revenueRows[0].totalRevenue || 0);

    // 2. Chi phí
    const [expenseRows] = await pool.query("SELECT SUM(amount) AS totalExpenses FROM expenses");
    const totalExpenses = parseFloat(expenseRows[0].totalExpenses || 0);

    // 3. Các chỉ số khác
    const [bookingsRows] = await pool.query("SELECT COUNT(*) AS totalBookings FROM bookings WHERE status IN ('confirmed', 'checked-in')");
    const totalBookings = bookingsRows[0].totalBookings || 0;
    
    const [guestsRows] = await pool.query("SELECT COUNT(DISTINCT user_id) AS currentGuests FROM bookings WHERE status = 'checked-in' AND CURDATE() BETWEEN check_in_date AND check_out_date");
    const currentGuests = guestsRows[0].currentGuests || 0;
    
    const [occupiedRows] = await pool.query("SELECT COUNT(DISTINCT room_id) AS occupiedRooms FROM bookings WHERE status = 'checked-in' AND CURDATE() BETWEEN check_in_date AND check_out_date");
    const [totalRoomsRows] = await pool.query("SELECT COUNT(*) AS totalRooms FROM rooms WHERE is_active = 1");
    
    const occupancyRate = (totalRoomsRows[0].totalRooms > 0) ? (occupiedRows[0].occupiedRooms / totalRoomsRows[0].totalRooms) * 100 : 0;

    return {
      totalRevenue,
      totalExpenses,
      netProfit: totalRevenue - totalExpenses,
      totalBookings,
      currentGuests,
      occupancyRate: Math.round(occupancyRate),
    };
  }
}

export const storage = new MySQLStorage();