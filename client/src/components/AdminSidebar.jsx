import { Link, useLocation } from "wouter";
import { LayoutDashboard, Hotel, Calendar, Lightbulb, Settings, LogOut, Home, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import logo from "@/assets/logo.jpg";

export function AdminSidebar() {
  const [location, setLocation] = useLocation();

  const handleLogout = () => {
    localStorage.removeItem("token");
    setLocation("/login");
  };

  const menuItems = [
    { path: "/admin", label: "Dashboard", icon: LayoutDashboard, description: "Bảng điều khiển" },
    { path: "/admin/rooms", label: "Phòng", icon: Hotel, description: "Quản lý phòng" },
    { path: "/admin/bookings", label: "Đặt Phòng", icon: Calendar, description: "Quản lý đơn" },
    { path: "/admin/devices", label: "Thiết bị", icon: Lightbulb, description: "IoT Control" },
  ];

  return (
    <div className="w-72 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-800 h-screen sticky top-0 flex flex-col border-r border-slate-700/50 shadow-2xl">
      {/* Logo Section */}
      <div className="p-6 border-b border-slate-700/50">
        <div className="flex items-center gap-3 mb-2">
          <img src={logo} alt="Hotel Logo" className="w-12 h-12 rounded-lg object-cover shadow-lg border border-slate-600" />
          <div>
            <h2 className="text-lg font-bold text-white">Admin Panel</h2>
            <p className="text-xs text-slate-400">HotelVerse Pro</p>
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {menuItems.map((item) => {
          const isActive = location.startsWith(item.path) && (item.path !== "/admin" || location === "/admin");
          const Icon = item.icon;
          
          return (
            <Link key={item.path} href={item.path}>
              <div
                className={`relative group px-4 py-3 rounded-lg transition-all duration-300 cursor-pointer ${
                  isActive
                    ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg"
                    : "text-slate-300 hover:text-white hover:bg-slate-800/50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-medium text-sm">{item.label}</p>
                    <p className={`text-xs ${isActive ? "text-blue-100" : "text-slate-500"}`}>
                      {item.description}
                    </p>
                  </div>
                  {isActive && (
                    <ChevronRight className="w-4 h-4 flex-shrink-0" />
                  )}
                </div>
                {!isActive && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-blue-500 to-purple-600 rounded-r opacity-0 group-hover:opacity-100 transition-opacity" />
                )}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Bottom Actions */}
      <div className="p-4 border-t border-slate-700/50 space-y-2">
        <Link href="/">
          <div className="px-4 py-3 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/50 transition-all duration-300 flex items-center gap-3 cursor-pointer">
            <Home className="w-5 h-5" />
            <div>
              <p className="font-medium text-sm">Về trang chủ</p>
              <p className="text-xs text-slate-500">Xem giao diện người dùng</p>
            </div>
          </div>
        </Link>
        
        <button
          onClick={handleLogout}
          className="w-full px-4 py-3 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all duration-300 flex items-center gap-3 border border-red-500/20 hover:border-red-500/40"
        >
          <LogOut className="w-5 h-5" />
          <div className="text-left">
            <p className="font-medium text-sm">Đăng xuất</p>
            <p className="text-xs text-red-400/70">Thoát khỏi tài khoản</p>
          </div>
        </button>
      </div>
    </div>
  );
}