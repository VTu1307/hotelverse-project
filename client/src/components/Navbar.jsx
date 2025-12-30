import { Link, useLocation } from "wouter";
import { Hotel, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "./ThemeToggle";
import logo from "@/assets/logo.jpg";

// --- BƯỚC 1: THÊM CÁC IMPORT CẦN THIẾT ---
import { useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";

export function Navbar() {
  const [location, setLocation] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // --- BƯỚC 2: THÊM STATE ĐỂ QUẢN LÝ TRẠNG THÁI ĐĂNG NHẬP VÀ VAI TRÒ ADMIN ---
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const decodedToken = jwtDecode(token);
        setIsLoggedIn(true); // Nếu có token, người dùng đã đăng nhập
        if (decodedToken.role === "admin") {
          setIsAdmin(true); // Kiểm tra vai trò admin
        }
      } catch (e) {
        console.error("Token không hợp lệ, đang xóa:", e);
        localStorage.removeItem("token"); // Xóa token hỏng nếu có
      }
    }
  }, [location]); // Chạy lại mỗi khi chuyển trang để cập nhật trạng thái

  // --- BƯỚC 3: TẠO HÀM ĐĂNG XUẤT ---
  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
    setIsAdmin(false);
    setMobileMenuOpen(false); // Đóng menu mobile nếu đang mở
    setLocation("/login"); // Chuyển về trang đăng nhập
  };

  const navItems = [
    { path: "/", label: "Home" },
    { path: "/rooms", label: "Rooms" },
  ];

  // Thêm "My Bookings" chỉ khi người dùng đã đăng nhập
  if (isLoggedIn) {
    navItems.push({ path: "/my-bookings", label: "My Bookings" });
  }

  // Thêm "Admin Panel" chỉ khi người dùng là admin
  if (isAdmin) {
    navItems.push({ path: "/admin", label: "Admin Panel" });
  }

  return (
    <nav className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/">
            <div className="flex items-center gap-3 cursor-pointer hover-elevate px-2 py-1 rounded-md transition-colors">
              <img src={logo} alt="Smart Hotel Logo" className="h-10 w-10 object-cover rounded-lg shadow-md border border-primary/20" />
              <span className="text-xl font-serif font-semibold hidden sm:inline">Smart Hotel</span>
            </div>
          </Link>

          {/* --- BƯỚC 4: CẬP NHẬT GIAO DIỆN DESKTOP --- */}
          <div className="hidden md:flex items-center gap-6">
            {navItems.map((item) => (
              <Link key={item.path} href={item.path}>
                <span className={`text-sm font-medium transition-colors hover:text-primary cursor-pointer ${
                  location === item.path ? (item.label === "Admin Panel" ? "text-primary font-bold" : "text-primary") : "text-foreground"
                }`}>
                  {item.label}
                </span>
              </Link>
            ))}
            
            {isLoggedIn ? (
              <Button variant="ghost" onClick={handleLogout}>Logout</Button>
            ) : (
              <Link href="/login">
                <Button variant="ghost">Login</Button>
              </Link>
            )}
            <ThemeToggle />
          </div>

          <div className="md:hidden flex items-center gap-2">
            <ThemeToggle />
            <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* --- BƯỚC 5: CẬP NHẬT GIAO DIỆN MOBILE --- */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 space-y-2">
            {navItems.map((item) => (
              <Link key={item.path} href={item.path}>
                <div className={`block px-3 py-2 rounded-md text-base font-medium cursor-pointer ${
                  location === item.path ? "bg-primary text-primary-foreground" : "hover-elevate"
                }`} onClick={() => setMobileMenuOpen(false)}>
                  {item.label}
                </div>
              </Link>
            ))}
            
            {isLoggedIn ? (
              <Button className="w-full" onClick={handleLogout}>Logout</Button>
            ) : (
              <Link href="/login">
                <Button className="w-full" onClick={() => setMobileMenuOpen(false)}>Login</Button>
              </Link>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}