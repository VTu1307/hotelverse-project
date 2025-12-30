import { protect } from "./authMiddleware.js";

// Sử dụng lại protect để xác thực token trước, sau đó kiểm tra quyền admin
export const adminProtect = (req, res, next) => {
  // Gọi hàm protect như một middleware
  protect(req, res, () => {
    // protect đã gán user vào req.user nếu token hợp lệ
    // Bây giờ chỉ cần kiểm tra role
    if (req.user && req.user.role === "admin") {
      next(); // Cho phép đi tiếp nếu là admin
    } else {
      res.status(403).json({ message: "Không có quyền truy cập, yêu cầu vai trò Admin." });
    }
  });
};