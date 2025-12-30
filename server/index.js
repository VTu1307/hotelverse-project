import 'dotenv/config';
import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { registerRoutes } from "./routes.js"; // Lưu ý: JS thuần bắt buộc phải có đuôi .js khi import file local
import { storage } from "./storage.js";       // Lưu ý: Thêm đuôi .js

// --- CẤU HÌNH XỬ LÝ LỖI TOÀN CỤC (DEBUG) ---
process.on("uncaughtException", (err) => {
  console.error("🔥 [uncaughtException] LỖI KHÔNG BẮT ĐƯỢC:", err);
});

process.on("unhandledRejection", (reason) => {
  console.error("💥 [unhandledRejection] PROMISE BỊ TỪ CHỐI:", reason);
});

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Middleware log request API để dễ debug
app.use((req, res, next) => {
  if (req.path.startsWith('/api')) {
    const start = Date.now();
    res.on("finish", () => {
      const duration = Date.now() - start;
      console.log(`${req.method} ${req.path} ${res.statusCode} in ${duration}ms`);
    });
  }
  next();
});

(async () => {
  // 1️⃣ Tạo HTTP Server thủ công (Bắt buộc để dùng Socket.IO)
  const server = createServer(app);

  // 2️⃣ Đăng ký các Routes API (Quan trọng: Phải await)
  await registerRoutes(app);

  // 3️⃣ Cấu hình Socket.IO
  const io = new Server(server, {
    cors: {
      origin: "*", // Hoặc "http://localhost:5173" để bảo mật hơn
      methods: ["GET", "POST"],
      credentials: true
    },
  });

  // 4️⃣ Middleware xác thực Socket.IO bằng JWT
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error("Xác thực thất bại: Không tìm thấy token."));
    }
    try {
      const secret = process.env.JWT_SECRET || "secret"; // Fallback secret nếu chưa cấu hình env
      const user = jwt.verify(token, secret);
      
      // Trong JS, ta có thể gán trực tiếp thuộc tính mới vào object mà không cần ép kiểu "as any"
      socket.user = user;
      next();
    } catch (err) {
      return next(new Error("Xác thực thất bại: Token không hợp lệ hoặc đã hết hạn."));
    }
  });

  // 5️⃣ Xử lý sự kiện Socket.IO
  io.on("connection", (socket) => {
    const user = socket.user;
    console.log(`🔌 User kết nối: ${user.username} (${socket.id})`);

    // --- Xử lý Join Room (Khách hàng) ---
    socket.on("joinRoom", async (roomId) => {
      try {
        // Kiểm tra xem khách có đặt phòng này và đang trong thời gian lưu trú không
        const hasActiveBooking = await storage.checkActiveBooking(user.id, roomId);
        
        if (!hasActiveBooking && user.role !== 'admin') {
          socket.emit("authError", { message: "Bạn không có quyền điều khiển phòng này." });
          return;
        }

        socket.join(String(roomId));
        console.log(`✅ ${user.username} đã vào phòng ${roomId}`);

        // Gửi trạng thái thiết bị hiện tại cho user
        const devices = await storage.getDeviceStatus(roomId);
        socket.emit("initialDeviceStatus", devices);

      } catch (error) {
        console.error("❌ Lỗi joinRoom:", error);
        socket.emit("error", { message: "Lỗi server khi tham gia phòng." });
      }
    });

    // --- Xử lý Join Admin Channel (Quản trị viên) ---
    socket.on("joinAdminChannel", async () => {
      if (user.role !== "admin") {
        socket.emit("authError", { message: "Quyền truy cập bị từ chối." });
        return;
      }

      socket.join("admin_channel");
      console.log(`👑 Admin ${user.username} đang theo dõi toàn bộ hệ thống.`);

      try {
        const allDevices = await storage.getAllDevices();
        socket.emit("fullDeviceStatus", allDevices);
      } catch (error) {
        console.error("❌ Lỗi lấy danh sách thiết bị admin:", error);
      }
    });

    // --- Xử lý Điều khiển thiết bị ---
    socket.on("controlDevice", async (data) => {
      try {
        // Kiểm tra quyền một lần nữa trước khi thực thi
        const hasActiveBooking = await storage.checkActiveBooking(user.id, data.roomId);
        if (!hasActiveBooking && user.role !== "admin") {
          socket.emit("authError", { message: "Không có quyền điều khiển." });
          return;
        }

        // Cập nhật Database
        await storage.updateDeviceStatus(data.deviceId, data.newStatus, data.newValue);
        
        const updateData = { 
          deviceId: data.deviceId, 
          newStatus: data.newStatus, 
          newValue: data.newValue,
          roomId: data.roomId
        };

        // Phát sự kiện cho Room (Khách hàng thấy) và Admin Channel (Admin thấy)
        io.to(String(data.roomId)).emit("deviceStatusUpdated", updateData);
        io.to("admin_channel").emit("deviceStatusUpdated", updateData);

      } catch (error) {
        console.error("❌ Lỗi controlDevice:", error);
      }
    });

    socket.on("disconnect", () => {
      console.log(`👋 User ngắt kết nối: ${user.username}`);
    });
  });

  // 6️⃣ Xử lý lỗi Global của Express (Đặt cuối cùng)
  // Xóa bỏ các kiểu : any, : Request, : Response, : NextFunction
  app.use((err, _req, res, _next) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Lỗi máy chủ nội bộ";
    console.error("❌ Server Error:", err);
    res.status(status).json({ message });
  });

  // 7️⃣ Khởi động Server
  const PORT = parseInt(process.env.PORT || "8080", 10);
  server.listen(PORT, "0.0.0.0", () => {
    console.log(`✅ API Server & Socket đang chạy tại: http://127.0.0.1:${PORT}`);
  });
})();