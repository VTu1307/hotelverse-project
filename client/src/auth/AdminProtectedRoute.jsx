import { Redirect } from "wouter"; // <-- SỬA LỖI Ở ĐÂY
import { jwtDecode } from "jwt-decode";

const AdminProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("token");

  if (!token) {
    // Nếu không có token, chuyển hướng về trang login
    return <Redirect to="/login" />; // <-- SỬA LỖI Ở ĐÂY
  }

  try {
    const decodedToken = jwtDecode(token);
    
    // Kiểm tra xem token có vai trò là "admin" không
    if (decodedToken.role !== "admin") {
      alert("Truy cập bị từ chối: Bạn không phải quản trị viên.");
      return <Redirect to="/" />; // <-- SỬA LỖI Ở ĐÂY
    }

    // Nếu là admin, cho phép truy cập vào trang
    return children;

  } catch (error) {
    console.error("Token không hợp lệ:", error);
    // Nếu token bị lỗi, chuyển hướng về trang login
    return <Redirect to="/login" />; // <-- SỬA LỖI Ở ĐÂY
  }
};

export default AdminProtectedRoute;