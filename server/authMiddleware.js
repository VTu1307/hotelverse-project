import jwt from 'jsonwebtoken';

export const protect = (req, res, next) => {
  console.log(`--- ĐANG CHẠY authMiddleware.js ---`);

  const authHeader = req.headers.authorization;
  
  // Kiểm tra xem header Authorization có tồn tại và bắt đầu bằng "Bearer " không
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Không được phép, vui lòng đăng nhập." });
  }

  try {
    // Lấy token từ header (phần sau chữ "Bearer ")
    const token = authHeader.split(" ")[1];
    
    // Giải mã token
    // process.env.JWT_SECRET có thể undefined, nên cần fallback hoặc đảm bảo nó tồn tại
    const secret = process.env.JWT_SECRET || "secret"; 
    const decoded = jwt.verify(token, secret);

    // Gán thông tin user đã giải mã vào request để các middleware sau sử dụng
    req.user = decoded;
    
    next();
  } catch (error) {
    console.error("Lỗi xác thực token:", error.message);
    return res.status(401).json({ message: "Không được phép, token không hợp lệ." });
  }
};