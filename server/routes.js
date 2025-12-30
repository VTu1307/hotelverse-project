import { storage } from "./storage.js";
import { protect } from "./authMiddleware.js";
import { adminProtect } from "./adminMiddleware.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { transporter } from "./mailer.js";

// Bộ nhớ tạm lưu mã xác thực (User chưa lưu vào DB chính thức)
const pendingUsers = new Map();

export async function registerRoutes(app) {
  console.log("🔄 Đang đăng ký các API Routes...");

  // --- API ĐĂNG KÝ (Gửi mã xác thực) ---
  app.post("/api/register", async (req, res) => {
    try {
      const { username, email, password } = req.body;
      
      // 1. Validate input
      if (!username || !email || !password) {
        return res.status(400).json({ message: "Thiếu thông tin đăng ký." });
      }

      // 2. Kiểm tra Username đã tồn tại chưa
      // (Lưu ý: Không check trùng email nữa, vì 1 email có thể tạo nhiều tài khoản)
      const existingUser = await storage.getUserByUsername(username); 
      if (existingUser) {
        return res.status(409).json({ message: "Tên đăng nhập này đã được sử dụng. Vui lòng chọn tên khác." });
      }
      
      // 3. Tạo mã xác thực & Hash password
      const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
      
      // 4. Lưu vào bộ nhớ tạm
      // Key là email: Điều này có nghĩa tại 1 thời điểm, 1 email chỉ đang verify cho 1 tài khoản.
      // Nếu user spam nút đăng ký, mã cũ sẽ bị đè bởi mã mới.
      pendingUsers.set(email, { 
        username, 
        email, 
        password: hashedPassword, 
        verificationCode, 
        role: "customer" 
      });
      
      console.log(`📧 Đang gửi mã ${verificationCode} đến ${email} cho user ${username}...`);

      // 5. Gửi Email
      try {
        await transporter.sendMail({
          from: `"Smart Hotel Support" <${process.env.EMAIL_USER}>`, 
          to: email, 
          subject: `Mã xác thực đăng ký: ${verificationCode}`,
          html: `
            <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #ddd; border-radius: 5px; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #2563eb; text-align: center;">Xác thực tài khoản Smart Hotel</h2>
              <p>Xin chào <strong>${username}</strong>,</p>
              <p>Cảm ơn bạn đã đăng ký tài khoản. Mã xác thực của bạn là:</p>
              <div style="background-color: #f3f4f6; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 5px; border-radius: 5px; margin: 20px 0;">
                ${verificationCode}
              </div>
              <p style="color: #666; font-size: 14px;">Mã này sẽ hết hạn sau 10 phút.</p>
              <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
              <p style="color: #888; font-size: 12px; text-align: center;">Đây là email tự động, vui lòng không trả lời.</p>
            </div>
          `,
        });
        console.log("✅ Đã gửi mail thành công!");
      } catch (mailError) {
        console.error("❌ Lỗi gửi mail:", mailError);
        // Nếu gửi mail lỗi, phải xóa user tạm để tránh dữ liệu rác
        pendingUsers.delete(email);
        return res.status(500).json({ message: "Không thể gửi email xác thực. Vui lòng kiểm tra lại địa chỉ email." });
      }

      // 6. Xóa mã sau 10 phút (Cleanup)
      setTimeout(() => { 
        if (pendingUsers.has(email)) { 
          // Chỉ xóa nếu mã vẫn khớp (tránh xóa nhầm mã mới của lần đăng ký sau)
          const stored = pendingUsers.get(email);
          if (stored && stored.verificationCode === verificationCode) {
             pendingUsers.delete(email); 
          }
        } 
      }, 10 * 60 * 1000);

      // Trả về thành công
      res.status(200).json({ message: "Đã gửi mã xác thực qua email." });

    } catch (error) { 
      console.error("❌ Register Error (Server):", error); 
      if (!res.headersSent) {
        res.status(500).json({ message: "Lỗi server: " + error.message });
      }
    }
  });

  // --- API XÁC THỰC (Nhập mã -> Tạo user thật) ---
  app.post("/api/verify", async (req, res) => {
    try {
      const { email, verificationCode } = req.body;
      
      console.log(`🔍 Đang xác thực: ${email} - Mã: ${verificationCode}`);

      // 1. Kiểm tra có mã trong bộ nhớ tạm không
      if (!pendingUsers.has(email)) {
        return res.status(400).json({ message: "Mã xác thực đã hết hạn hoặc email không đúng. Vui lòng đăng ký lại." });
      }

      const pendingUser = pendingUsers.get(email);
      
      // 2. So sánh mã
      // Chuyển về String để so sánh an toàn
      if (String(pendingUser.verificationCode).trim() !== String(verificationCode).trim()) {
        return res.status(400).json({ message: "Mã xác thực không chính xác." });
      }

      // 3. Tạo user vào Database thật
      try {
        // Kiểm tra lại username lần cuối trước khi insert (để chắc chắn không bị race condition)
        const checkUser = await storage.getUserByUsername(pendingUser.username);
        if (checkUser) {
           return res.status(409).json({ message: "Tài khoản đã tồn tại (có thể bạn đã bấm xác thực 2 lần)." });
        }

        await storage.createUser({ 
          username: pendingUser.username, 
          email: pendingUser.email, 
          password: pendingUser.password, 
          role: pendingUser.role 
        });
        
        // 4. Xóa khỏi bộ nhớ tạm sau khi thành công
        pendingUsers.delete(email);
        
        console.log(`✅ User ${pendingUser.username} đã được tạo thành công!`);
        return res.status(201).json({ message: "Tạo tài khoản thành công!" });

      } catch (dbError) {
        console.error("❌ DB Create User Error:", dbError);
        // Xử lý lỗi trùng lặp từ DB (chỉ có thể là trùng username vì email đã bỏ unique)
        if (dbError.code === 'ER_DUP_ENTRY' || dbError.errno === 1062) {
          return res.status(409).json({ message: "Username này đã tồn tại." });
        }
        throw dbError; // Ném lỗi để catch ngoài bắt
      }

    } catch (error) {
      console.error("❌ Verify Error (Server):", error);
      if (!res.headersSent) {
        res.status(500).json({ message: "Lỗi server khi tạo tài khoản." });
      }
    }
  });

  // --- API LOGIN ---
  app.post("/api/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      
      // Tìm user theo username (duy nhất)
      const user = await storage.getUserByUsername(username);
      
      if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ message: "Sai tài khoản hoặc mật khẩu." });
      }

      // Tạo token
      const token = jwt.sign(
        { id: user.id, username: user.username, role: user.role }, 
        process.env.JWT_SECRET || "secret", 
        { expiresIn: '24h' }
      );
      
      res.json({ message: "Đăng nhập thành công", token, role: user.role });
    } catch (error) { 
      console.error("❌ Login Error:", error);
      res.status(500).json({ message: "Lỗi server." }); 
    }
  });

  // --- CÁC API KHÁC (GIỮ NGUYÊN) ---

  // Lấy danh sách phòng (Public)
  app.get("/api/rooms", async (req, res) => {
    try {
      const rooms = await storage.getRooms(); 
      res.json(rooms);
    } catch (error) { res.status(500).json({ message: "Lỗi lấy phòng." }); }
  });

  // --- API KHÁCH HÀNG (PROTECTED) ---
  app.post("/api/bookings", protect, async (req, res) => {
    try {
      const userId = req.user.id;
      const { roomId, checkInDate, checkOutDate } = req.body;
      
      if (!roomId || !checkInDate || !checkOutDate) return res.status(400).json({ message: "Thiếu thông tin đặt phòng." });

      const isAvailable = await storage.isRoomAvailable(Number(roomId), checkInDate, checkOutDate);
      if (!isAvailable) return res.status(409).json({ message: "Phòng đã kín lịch." });

      const room = await storage.getRoomById(Number(roomId));
      if (!room) return res.status(404).json({ message: "Không thấy phòng." });

      const days = Math.ceil((new Date(checkOutDate).getTime() - new Date(checkInDate).getTime()) / (86400000));
      if (days <= 0) return res.status(400).json({ message: "Ngày check-out không hợp lệ." });

      const newBooking = await storage.createBooking({
        user_id: userId,
        room_id: Number(roomId),
        check_in_date: checkInDate,
        check_out_date: checkOutDate,
        total_price: days * room.price_per_night
      });

      res.status(201).json({ message: "Đặt thành công!", bookingId: newBooking.id });
    } catch (error) { res.status(500).json({ message: "Lỗi đặt phòng." }); }
  });

  app.get("/api/my-bookings", protect, async (req, res) => {
    try {
      const bookings = await storage.getMyBookings(req.user.id);
      res.json(bookings);
    } catch (error) { res.status(500).json({ message: "Lỗi lấy lịch sử." }); }
  });

  // --- API ADMIN (ADMIN PROTECTED) ---
  
  // Dashboard
  app.get("/api/admin/dashboard", adminProtect, async (req, res) => {
    try {
      const stats = await storage.getDashboardStatistics();
      res.json(stats);
    } catch (error) {
      console.error("Dashboard Error:", error);
      res.status(500).json({ message: "Lỗi Dashboard." });
    }
  });

  // Quản lý phòng
  app.post("/api/admin/rooms", adminProtect, async (req, res) => {
    try {
      const newRoom = await storage.addRoom(req.body);
      res.status(201).json({ message: "Thêm phòng OK", roomId: newRoom.id });
    } catch (error) { res.status(500).json({ message: "Lỗi thêm phòng." }); }
  });

  app.put("/api/admin/rooms/:id", adminProtect, async (req, res) => {
    try {
      console.log(`[PUT /api/admin/rooms/:id] ID: ${req.params.id}, Body:`, req.body);
      const success = await storage.updateRoom(Number(req.params.id), req.body);
      success ? res.json({ message: "Cập nhật OK" }) : res.status(404).json({ message: "Không tìm thấy phòng." });
    } catch (error) { 
      console.error(`[PUT Error] ${error.message}`);
      res.status(500).json({ message: "Lỗi cập nhật.", error: error.message }); 
    }
  });

  app.delete("/api/admin/rooms/:id", adminProtect, async (req, res) => {
    try {
      const success = await storage.deleteRoom(Number(req.params.id));
      success ? res.json({ message: "Xóa OK" }) : res.status(404).json({ message: "Không tìm thấy phòng." });
    } catch (error) {
      if (error.code === 'ER_ROW_IS_REFERENCED_2') return res.status(400).json({ message: "Phòng đang có khách đặt, không thể xóa." });
      res.status(500).json({ message: "Lỗi xóa phòng." });
    }
  });

  // Quản lý Booking
  app.get("/api/admin/bookings", adminProtect, async (req, res) => {
    try {
      const bookings = await storage.getAllBookings();
      res.json(bookings);
    } catch (error) { res.status(500).json({ message: "Lỗi lấy booking." }); }
  });

  app.put("/api/admin/bookings/:id/status", adminProtect, async (req, res) => {
    try {
      const bookingId = Number(req.params.id);
      const newStatus = req.body.status;
      console.log(`[PUT /api/admin/bookings/:id/status] ID: ${bookingId}, New Status: ${newStatus}`);
      const success = await storage.updateBookingStatus(bookingId, newStatus);
      if (success) {
        console.log(`✅ Booking ${bookingId} updated to ${newStatus}`);
        res.json({ message: "Cập nhật trạng thái OK" });
      } else {
        console.log(`❌ Booking ${bookingId} not found`);
        res.status(404).json({ message: "Không tìm thấy booking." });
      }
    } catch (error) { 
      console.error(`❌ Error updating booking status:`, error.message);
      res.status(500).json({ message: "Lỗi cập nhật status.", error: error.message }); 
    }
  });

  // Quản lý Chi phí (Expenses)
  app.get("/api/admin/expenses", adminProtect, async (req, res) => {
    try {
      const expenses = await storage.getExpenses();
      res.json(expenses);
    } catch (error) {
      res.status(500).json({ message: "Lỗi lấy danh sách chi phí" });
    }
  });

  app.post("/api/admin/expenses", adminProtect, async (req, res) => {
    try {
      const { category, amount, date, description } = req.body;
      const newExpense = await storage.addExpense({ category, amount, date, description });
      res.status(201).json(newExpense);
    } catch (error) {
      res.status(500).json({ message: "Lỗi thêm chi phí" });
    }
  });

  app.delete("/api/admin/expenses/:id", adminProtect, async (req, res) => {
    try {
      const success = await storage.deleteExpense(Number(req.params.id));
      if (success) res.json({ message: "Đã xóa thành công" });
      else res.status(404).json({ message: "Không tìm thấy chi phí" });
    } catch (error) {
      res.status(500).json({ message: "Lỗi xóa chi phí" });
    }
  });

  // --- GỬI EMAIL ĐẾN KHÁCH HÀNG ---
  app.post("/api/admin/send-guest-email", adminProtect, async (req, res) => {
    try {
      const { recipientEmail, guestName, subject, body } = req.body;
      
      if (!recipientEmail || !subject || !body) {
        return res.status(400).json({ message: "Thiếu thông tin email" });
      }

      const mailOptions = {
        from: process.env.EMAIL_USER || 'admin@hotelverse.com',
        to: recipientEmail,
        subject: subject,
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f5f5f5;">
            <div style="background-color: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
              <h2 style="color: #333; margin-top: 0;">Xin chào ${guestName},</h2>
              <div style="color: #555; line-height: 1.6; white-space: pre-wrap;">
${body}
              </div>
              <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;" />
              <p style="color: #999; font-size: 12px; margin: 0;">
                Đây là email tự động từ Smart Hotel - Luxury Accommodation<br/>
                Vui lòng không trả lời email này.
              </p>
            </div>
          </div>
        `,
      };

      await transporter.sendMail(mailOptions);
      
      console.log(`✅ Email sent to ${recipientEmail} for guest ${guestName}`);
      res.json({ message: "Email gửi thành công!" });
    } catch (error) {
      console.error("Email send error:", error);
      res.status(500).json({ message: "Lỗi gửi email: " + error.message });
    }
  });

  // API Test kết nối
  app.get("/api/test", (req, res) => {
    res.json({ message: "Backend OK!" });
  });

  console.log("✅ Đã đăng ký xong các Routes!");
}