import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/ThemeProvider";

// --- Import tất cả các trang ---
import Home from "@/pages/Home";
import Login from "@/pages/Login";
import Register from "@/pages/Register";

// ✅ ĐÃ SỬA: Bỏ comment dòng này để import trang Verify
import VerifyPage from "@/pages/VerifyPage";

import Rooms from "@/pages/Rooms";
import MyBookings from "@/pages/MyBookings";
import RoomControl from "@/pages/RoomControl";
import AdminOverview from "@/pages/AdminOverview";
import AdminDashboard from "@/pages/AdminDashboard";
import AdminRooms from "@/pages/AdminRooms";
import AdminBookings from "@/pages/AdminBookings";
import AdminDevices from "@/pages/AdminDevices";
import NotFound from "@/pages/not-found";

import AdminProtectedRoute from "./auth/AdminProtectedRoute";

function Router() {
  return (
    <Switch>
      {/* --- Các Route công khai --- */}
      <Route path="/" component={Home} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      
      {/* ✅ ĐÃ SỬA: Mở khóa Route /verify để người dùng truy cập được */}
      <Route path="/verify" component={VerifyPage} />
      
      <Route path="/rooms" component={Rooms} />

      {/* --- Các Route của Khách hàng --- */}
      <Route path="/my-bookings" component={MyBookings} />
      <Route path="/room-control/:roomId" component={RoomControl} />

      {/* --- Các Route của Admin --- */}
      <Route path="/admin">
        <Redirect to="/admin/dashboard" />
      </Route>

      <Route path="/admin/dashboard">
        <AdminProtectedRoute>
          <AdminDashboard />
        </AdminProtectedRoute>
      </Route>

      <Route path="/admin/rooms">
        <AdminProtectedRoute>
          <AdminRooms />
        </AdminProtectedRoute>
      </Route>

      <Route path="/admin/bookings">
        <AdminProtectedRoute>
          <AdminBookings />
        </AdminProtectedRoute>
      </Route>

      <Route path="/admin/devices">
        <AdminProtectedRoute>
          <AdminDevices />
        </AdminProtectedRoute>
      </Route>
      
      {/* --- Route dự phòng cho 404 --- */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="system" storageKey="vite-ui-theme">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;