import { AdminSidebar } from "@/components/AdminSidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, Users, BedDouble, TrendingUp, Receipt, Percent, ShieldAlert } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useQuery, useMutation } from "@tanstack/react-query";
import { format, parseISO } from "date-fns"; // ✅ Thêm thư viện format ngày tháng và parseISO
import { useState } from "react";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, Area, PieChart, Pie, Cell, Legend as ReLegend } from "recharts";
import { apiRequest, queryClient } from "@/lib/queryClient";

// Component StatCard nhỏ gọn
const StatCard = ({ title, value, icon, trendValue, trend }) => {
  const trendColor = trend === 'up' ? 'text-green-500' : 'text-red-500';
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className={`text-xs ${trendColor}`}>{trendValue}</p>
      </CardContent>
    </Card>
  );
};

const COLORS = ['#3b82f6', '#22c55e', '#eab308', '#f97316', '#ef4444', '#8b5cf6'];

// --- Helper: build revenue series for last 8 months from bookings ---
function buildRevenueSeries(bookings = []) {
  const now = new Date();
  const months = [];
  for (let i = 7; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({ key: `${d.getFullYear()}-${d.getMonth() + 1}`, label: format(d, "MMM"), revenue: 0 });
  }

  bookings.forEach((b) => {
    const date = b.check_in_date ? parseISO(b.check_in_date) : (b.created_at ? parseISO(b.created_at) : null);
    if (!date) return;
    const monthKey = `${date.getFullYear()}-${date.getMonth() + 1}`;
    const found = months.find((m) => m.key === monthKey);
    if (found) found.revenue += Number(b.total_price || 0);
  });

  return months.map((m) => ({ name: m.label, revenue: m.revenue }));
}

// --- Component: Revenue Line Chart ---
const RevenueLineChart = ({ bookings, stats }) => {
  const data = stats?.monthlyRevenue || buildRevenueSeries(bookings);

  return (
    <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 rounded-xl p-6 border border-slate-700/50 shadow-lg">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-xl font-bold text-white">📊 Biểu đồ Doanh Thu</h3>
          <p className="text-gray-200 text-sm mt-1">Xu hướng doanh thu trong các tháng gần đây</p>
        </div>
        <div className="text-gray-100 text-sm font-medium">Tổng: <span className="font-bold text-white text-base">${(stats?.totalRevenue || 0).toLocaleString()}</span></div>
      </div>

      <div style={{ width: '100%', height: 260 }}>
        <ResponsiveContainer>
          <LineChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.6}/>
                <stop offset="95%" stopColor="#10b981" stopOpacity={0.05}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#2d3748" />
            <XAxis dataKey="name" stroke="#cbd5e0" />
            <YAxis stroke="#cbd5e0" />
            <Tooltip formatter={(val) => `$${Number(val).toLocaleString()}`} contentStyle={{backgroundColor: '#2d3748', border: '2px solid #4299e1', borderRadius: '6px', color: '#e2e8f0'}} />
            <Area type="monotone" dataKey="revenue" stroke="#10b981" fill="url(#colorRev)" />
            <Line type="monotone" dataKey="revenue" stroke="#059669" strokeWidth={3} dot={{ r: 4, fill: '#10b981' }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

// --- Helper: Get the most recent active booking for a room ---
// (helper already declared above)

// --- Helper: Determine room status based on REAL-TIME data (today's date) ---
function getRoomStatus(roomNum, bookings = []) {
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Start of today

  // Find bookings for this room
  const roomBookings = bookings.filter(b => Number(b.room_number) === roomNum);
  if (roomBookings.length === 0) return { state: 'free', maintenance: false, booking: null };

  const sorted = roomBookings.sort((a, b) => new Date(b.check_in_date) - new Date(a.check_in_date));

  for (const booking of sorted) {
    const checkInDate = new Date(booking.check_in_date);
    const checkOutDate = new Date(booking.check_out_date);
    checkInDate.setHours(0, 0, 0, 0);
    checkOutDate.setHours(0, 0, 0, 0);

    // If today is inside this booking window
    if (today >= checkInDate && today < checkOutDate) {
      const isMaintenance = booking.status === 'maintenance';
      if (booking.status === 'checked-in') return { state: 'occupied', maintenance: isMaintenance, booking };
      if (booking.status === 'confirmed') return { state: 'booked', maintenance: isMaintenance, booking };
      if (booking.status === 'maintenance') return { state: 'booked', maintenance: true, booking };
    }
  }

  return { state: 'free', maintenance: false, booking: null };
}

// --- Helper: Get the most recent active booking for a room ---
function getActiveBookingForRoom(roomNum, bookings = []) {
  const activeBookings = bookings.filter(b => Number(b.room_number) === roomNum && (b.status === 'confirmed' || b.status === 'checked-in'));
  if (activeBookings.length === 0) return null;
  // Sort by check_in_date descending to get the most recent
  return activeBookings.sort((a, b) => new Date(b.check_in_date) - new Date(a.check_in_date))[0];
}

// --- Component: Room Grid (block diagram) ---
const RoomGrid = ({ rooms = [], bookings = [], onMarkMaintenance, onCheckIn, onRelease, onUpdateRoom, onUpdateBookingStatus }) => {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [editValues, setEditValues] = useState({});

  const roomList = rooms.length > 0 ? rooms : [];

  const openRoomModal = (room) => {
    setSelected(room);
    setEditValues({
      number: room.room_number || room.number || room.id,
      status: room.status || 'free',
      name: room.type || '',
      price: room.price_per_night || room.price || ''
    });
    setOpen(true);
  };

  return (
    <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 rounded-xl p-6 border border-slate-700/50 shadow-lg">
      <div className="mb-4">
        <h3 className="text-xl font-bold text-white">🏨 Sơ Đồ Phòng</h3>
        <p className="text-gray-200 text-sm">Trạng thái phòng: trống / đã đặt / bảo trì</p>
      </div>

      <div className="grid grid-cols-6 gap-3">
        {roomList.length === 0 ? (
          <div className="col-span-6 text-center text-slate-400">Chưa có dữ liệu phòng. Vui lòng thêm phòng trong hệ thống.</div>
        ) : roomList.map((r) => {
          const roomNum = Number(r.room_number || r.number || r.id);
          
          // Determine status based on REAL-TIME booking data (today's date)
          const statusObj = getRoomStatus(roomNum, bookings);
          const state = statusObj?.state || 'free';
          const maintenance = !!statusObj?.maintenance;
          const booking = statusObj?.booking || getActiveBookingForRoom(roomNum, bookings);

          // Map visual colors: free = green, booked/occupied = blue, maintenance badge shown separately
          const bg = state === 'free'
            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
            : state === 'maintenance'
              ? 'bg-orange-500/10 border-orange-500/20 text-orange-300'
              : 'bg-blue-500/10 border-blue-500/20 text-blue-300';

          return (
            <button key={r.id || roomNum} onClick={() => openRoomModal({ ...r, number: roomNum, room_number: roomNum, status: state, booking, maintenance })} className={`p-3 rounded-md border ${bg} flex flex-col items-center justify-center cursor-pointer hover:scale-105 transition-transform`} title={`Phòng ${roomNum} — ${state}`}>
              <div className="text-sm font-semibold">P{roomNum}</div>
              <div className="text-xs mt-1 capitalize">{state.replace('-', ' ')}</div>
              {maintenance && (
                <span className="mt-1 text-[10px] px-2 py-0.5 bg-orange-600 text-white rounded-full">Maintenance</span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex items-center gap-4 text-sm font-medium">
        <div className="flex items-center gap-2"><div className="w-3 h-3 rounded bg-emerald-400"/> <span className="text-gray-100">Trống</span></div>
        <div className="flex items-center gap-2"><div className="w-3 h-3 rounded bg-blue-400"/> <span className="text-gray-100">Đã đặt</span></div>
        <div className="flex items-center gap-2"><div className="w-3 h-3 rounded bg-orange-400"/> <span className="text-gray-100">Bảo trì</span></div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Chi tiết phòng {selected?.number}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 mt-2">
            <p className="text-sm">Trạng thái: <strong className="capitalize">{selected?.status}</strong></p>
            {selected?.booking ? (
              <div>
                <p className="text-sm">Khách: <strong>{selected.booking.guest_name}</strong></p>
                <p className="text-sm">Check-in: <strong>{selected.booking.check_in_date ? format(new Date(selected.booking.check_in_date), 'dd/MM/yyyy') : '-'}</strong></p>
                <p className="text-sm">Tổng: <strong>${Number(selected.booking.total_price || 0).toLocaleString()}</strong></p>
                
                {/* Booking Status Dropdown */}
                <div className="mt-3 p-3 bg-slate-700/50 rounded border border-slate-600">
                  <label className="text-xs text-slate-400 block mb-2">Cập nhật trạng thái booking</label>
                  <div className="flex gap-2">
                    <select
                      value={selected.booking.status || 'confirmed'}
                      onChange={(e) => {
                        const newStatus = e.target.value;
                        if (onUpdateBookingStatus) {
                          onUpdateBookingStatus(selected.booking.id, newStatus);
                        }
                      }}
                      className="flex-1 rounded border border-slate-600 px-2 py-1 bg-slate-800 text-white text-sm"
                    >
                      <option value="confirmed">Confirmed</option>
                      <option value="checked-in">Checked-in</option>
                      <option value="completed">Completed</option>
                      <option value="maintenance">Maintenance</option>
                    </select>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">Hiện tại: <strong>{selected.booking.status}</strong></p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-400">Hiện không có đặt phòng cho phòng này.</p>
            )}

            <div className="grid grid-cols-2 gap-2 mt-2">
              <div>
                <label className="text-xs text-slate-400">Số phòng</label>
                <input type="number" value={editValues.number || ''} onChange={(e) => setEditValues({...editValues, number: e.target.value})} className="w-full rounded border px-2 py-1 bg-background text-sm" />
              </div>
              <div>
                <label className="text-xs text-slate-400">Giá/đêm ($)</label>
                <input type="number" value={editValues.price || ''} onChange={(e) => setEditValues({...editValues, price: e.target.value})} className="w-full rounded border px-2 py-1 bg-background text-sm" />
              </div>
              <div className="col-span-2">
                <label className="text-xs text-slate-400">Loại phòng</label>
                <input type="text" value={editValues.name || ''} onChange={(e) => setEditValues({...editValues, name: e.target.value})} className="w-full rounded border px-2 py-1 bg-background text-sm" />
              </div>
            </div>
          </div>
          <DialogFooter>
            <div className="w-full flex justify-between items-center">
              <div className="flex gap-2">
                <button
                  onClick={() => { if (onMarkMaintenance && selected) onMarkMaintenance(selected); setOpen(false); }}
                  className="px-3 py-2 bg-orange-500 text-white rounded hover:brightness-90"
                >
                  Đánh dấu bảo trì
                </button>
                <button
                  onClick={() => { if (onCheckIn && selected) onCheckIn(selected); setOpen(false); }}
                  className="px-3 py-2 bg-green-600 text-white rounded hover:brightness-90"
                >
                  Check-in
                </button>
                <button
                  onClick={() => { if (onRelease && selected) onRelease(selected); setOpen(false); }}
                  className="px-3 py-2 bg-slate-600 text-white rounded hover:brightness-90"
                >
                  Giải phóng
                </button>
                <button
                  onClick={async () => {
                    if (onUpdateRoom && selected) {
                      const payload = {
                        id: selected.id,
                        room_number: Number(editValues.number) || selected.room_number || selected.number,
                        price_per_night: Number(editValues.price) || selected.price_per_night || selected.price,
                        type: editValues.name || selected.type || 'Standard'
                      };
                      try {
                        await onUpdateRoom(payload);
                      } catch (e) {
                        console.error('Update error:', e);
                      }
                    }
                    setOpen(false);
                  }}
                  className="px-3 py-2 bg-blue-600 text-white rounded hover:brightness-90"
                >
                  Lưu thay đổi
                </button>
              </div>
              <div>
                <button onClick={() => setOpen(false)} className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded">Đóng</button>
              </div>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default function AdminDashboard() {
  // 1. LẤY THỐNG KÊ CHUNG (Real Data)
  const { data: stats, isLoading: loadingStats, isError, error } = useQuery({
    queryKey: ["/api/admin/dashboard"],
  });

  // 2. LẤY DANH SÁCH ĐẶT PHÒNG (Real Data - Mới thêm vào)
  const { data: allBookings = [], isLoading: loadingBookings } = useQuery({
    queryKey: ["/api/admin/bookings"],
  });

  // 3. LẤY DANH SÁCH PHÒNG (API nếu có) - dùng endpoint public `/api/rooms`
  const { data: rooms = [], isLoading: loadingRooms } = useQuery({
    queryKey: ["/api/rooms"],
  });

  // 4. LẤY CHI PHÍ (nếu backend có)
  const { data: expenses = [], isLoading: loadingExpenses } = useQuery({
    queryKey: ["/api/admin/expenses"],
  });

  // Local UI state for manual refresh
  const [refreshing, setRefreshing] = useState(false);

  // --- Mutations for room actions (optimistic updates) ---
  const markMaintenanceMutation = useMutation({
    mutationFn: async (room) => {
      const booking = getActiveBookingForRoom(Number(room.number), allBookings);
      if (booking) {
        return apiRequest("PUT", `/api/admin/bookings/${booking.id}/status`, { status: "maintenance" });
      }
      throw new Error("No active booking found for this room");
    },
    onMutate: async (room) => {
      await queryClient.cancelQueries(["/api/admin/bookings"]);
      const prevBookings = queryClient.getQueryData(["/api/admin/bookings"]);
      const booking = getActiveBookingForRoom(Number(room.number), allBookings);
      if (prevBookings && booking) {
        const updated = prevBookings.map(b => (b.id === booking.id ? { ...b, status: 'maintenance' } : b));
        queryClient.setQueryData(["/api/admin/bookings"], updated);
      }
      return { prevBookings };
    },
    onError: (err, variables, context) => {
      console.error('Mark maintenance error:', err);
      if (context?.prevBookings) queryClient.setQueryData(["/api/admin/bookings"], context.prevBookings);
    },
    onSettled: () => {
      queryClient.invalidateQueries(["/api/admin/bookings"]);
    }
  });

  const checkInMutation = useMutation({
    mutationFn: async (room) => {
      const booking = getActiveBookingForRoom(Number(room.number), allBookings);
      if (booking) {
        return apiRequest("PUT", `/api/admin/bookings/${booking.id}/status`, { status: "checked-in" });
      }
      throw new Error("No active booking found for this room to check in");
    },
    onMutate: async (room) => {
      await queryClient.cancelQueries(["/api/admin/bookings"]);
      const prevBookings = queryClient.getQueryData(["/api/admin/bookings"]);
      const booking = getActiveBookingForRoom(Number(room.number), allBookings);
      if (prevBookings && booking) {
        const updated = prevBookings.map(b => (b.id === booking.id ? { ...b, status: 'checked-in' } : b));
        queryClient.setQueryData(["/api/admin/bookings"], updated);
      }
      return { prevBookings };
    },
    onError: (err, variables, context) => {
      console.error('Check-in error:', err);
      if (context?.prevBookings) queryClient.setQueryData(["/api/admin/bookings"], context.prevBookings);
    },
    onSettled: () => {
      queryClient.invalidateQueries(["/api/admin/bookings"]);
    }
  });

  const releaseMutation = useMutation({
    mutationFn: async (room) => {
      // Find the booking for this room that is already checked-in to complete it
      const booking = allBookings.find(b => Number(b.room_number) === Number(room.number) && b.status === 'checked-in');
      if (booking) {
        return apiRequest("PUT", `/api/admin/bookings/${booking.id}/status`, { status: "completed" });
      }
      throw new Error("No checked-in booking found for this room to release");
    },
    onMutate: async (room) => {
      await queryClient.cancelQueries(["/api/admin/bookings"]);
      const prevBookings = queryClient.getQueryData(["/api/admin/bookings"]);
      const booking = allBookings.find(b => Number(b.room_number) === Number(room.number) && b.status === 'checked-in');
      if (prevBookings && booking) {
        const updated = prevBookings.map(b => (b.id === booking.id ? { ...b, status: 'completed' } : b));
        queryClient.setQueryData(["/api/admin/bookings"], updated);
      }
      return { prevBookings };
    },
    onError: (err, variables, context) => {
      console.error('Release error:', err);
      if (context?.prevBookings) queryClient.setQueryData(["/api/admin/bookings"], context.prevBookings);
    },
    onSettled: () => {
      queryClient.invalidateQueries(["/api/admin/bookings"]);
    }
  });

  // Mutation to update booking status directly
  const updateBookingStatusMutation = useMutation({
    mutationFn: async ({ bookingId, status }) => {
      return apiRequest("PUT", `/api/admin/bookings/${bookingId}/status`, { status });
    },
    onMutate: async ({ bookingId, status }) => {
      await queryClient.cancelQueries(["/api/admin/bookings"]);
      const prevBookings = queryClient.getQueryData(["/api/admin/bookings"]);
      if (prevBookings) {
        const updated = prevBookings.map(b => (b.id === bookingId ? { ...b, status } : b));
        queryClient.setQueryData(["/api/admin/bookings"], updated);
      }
      return { prevBookings };
    },
    onError: (err, variables, context) => {
      console.error('Update booking status error:', err);
      if (context?.prevBookings) queryClient.setQueryData(["/api/admin/bookings"], context.prevBookings);
    },
    onSettled: () => {
      queryClient.invalidateQueries(["/api/admin/bookings"]);
    }
  });

  const handleMarkMaintenance = (room) => markMaintenanceMutation.mutate(room);
  const handleCheckIn = (room) => checkInMutation.mutate(room);
  const handleRelease = (room) => releaseMutation.mutate(room);
  const handleUpdateBookingStatus = (bookingId, status) => updateBookingStatusMutation.mutate({ bookingId, status });

  // General update mutation to save edited room details
  const updateRoomMutation = useMutation({
    mutationFn: async (room) => {
      return apiRequest("PUT", `/api/admin/rooms/${room.id}`, room);
    },
    onMutate: async (room) => {
      await queryClient.cancelQueries(["/api/rooms"]);
      const previous = queryClient.getQueryData(["/api/rooms"]);
      queryClient.setQueryData(["/api/rooms"], (old = []) => old.map(r => (r.id === room.id ? { ...r, ...room } : r)));
      return { previous };
    },
    onError: (err, variables, context) => {
      if (context?.previous) queryClient.setQueryData(["/api/rooms"], context.previous);
    },
    onSettled: () => {
      queryClient.invalidateQueries(["/api/rooms"]);
    }
  });

  const handleUpdateRoom = (room) => updateRoomMutation.mutate(room);

  // Lấy 5 đơn mới nhất (Giả sử API trả về đã sắp xếp, hoặc cắt 5 phần tử đầu)
  const recentBookings = allBookings.slice(0, 5);

  // Expense data (prefer backend expenses, fallback to mock)
  const mockExpenses = [
    { category: "Nhân sự", amount: 15200 },
    { category: "Bảo trì & Vệ sinh", amount: 6800 },
    { category: "Điện nước", amount: 5400 },
    { category: "Thực phẩm & Đồ uống", amount: 4200 },
    { category: "Marketing", amount: 2400 }
  ];

  const expenseData = (expenses && expenses.length > 0) ? expenses.map(e => ({ name: e.category || e.name, value: Number(e.amount) })) : mockExpenses.map(e => ({ name: e.category, value: e.amount }));
  const totalExpenses = expenseData.reduce((s, i) => s + Number(i.value || 0), 0);

  // Gộp trạng thái Loading (bao gồm rooms + expenses)
  const isLoading = loadingStats || loadingBookings || loadingRooms || loadingExpenses;

  // --- XỬ LÝ HIỂN THỊ ---
  if (isLoading) {
    return (
      <div className="flex min-h-screen bg-background">
        <AdminSidebar />
        <div className="flex-1 flex items-center justify-center">
           <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mr-2"></div>
           <span>Đang tải dữ liệu thực tế...</span>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex min-h-screen bg-background">
        <AdminSidebar />
        <main className="flex-1 p-8 text-center flex flex-col items-center justify-center">
          <ShieldAlert className="h-16 w-16 text-destructive mb-4" />
          <h1 className="text-2xl font-bold text-destructive">Lỗi tải dữ liệu</h1>
          <p className="text-muted-foreground mt-2">{error.message}</p>
        </main>
      </div>
    );
  }

  const profit = (stats?.totalRevenue || 0) - totalExpenses; 
  const profitMargin = stats?.totalRevenue > 0 ? ((profit / stats.totalRevenue) * 100).toFixed(1) : 0;

  return (
    <div className="flex min-h-screen bg-background">
      <AdminSidebar />

      <div className="flex-1 overflow-auto">
        <header className="border-b bg-background sticky top-0 z-10">
          <div className="flex items-center justify-between p-6">
            <h1 className="text-3xl font-serif font-bold">Bảng Điều Khiển</h1>
            <ThemeToggle />
          </div>
        </header>

        <main className="p-6 space-y-8">
          {/* --- Stats Grid (REAL DATA) --- */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard 
              title="Tổng Doanh Thu" 
              value={`$${stats.totalRevenue.toLocaleString()}`} 
              icon={<DollarSign className="h-4 w-4 text-muted-foreground" />} 
              trend="up" 
              trendValue="+12% (So với tháng trước)" 
            />
            <StatCard 
              title="Tỷ Lệ Lấp Đầy" 
              value={`${stats.occupancyRate}%`} 
              icon={<Percent className="h-4 w-4 text-muted-foreground" />} 
              trend="up" 
              trendValue="Công suất hiện tại" 
            />
            <StatCard 
              title="Khách Đang Lưu Trú" 
              value={stats.currentGuests} 
              icon={<Users className="h-4 w-4 text-muted-foreground" />} 
              trend="up" 
              trendValue="Khách hàng active" 
            />
            <StatCard 
              title="Tổng Đơn Đặt" 
              value={stats.totalBookings} 
              icon={<BedDouble className="h-4 w-4 text-muted-foreground" />} 
              trend="up" 
              trendValue="Tổng tích lũy" 
            />
          </div>

          {/* --- Financial Overview --- */}
          <div className="grid md:grid-cols-2 gap-6">
            <RevenueLineChart bookings={allBookings} stats={stats} />

            {/* Expense Breakdown (Vẫn giữ Mock vì chưa có API chi phí) */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Chi Tiết Chi Phí (Ước tính)</CardTitle>
                  <Receipt className="h-5 w-5 text-red-500" />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="h-60 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={expenseData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={2}>
                        {expenseData.map((entry, idx) => (
                          <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(val) => `$${Number(val).toLocaleString()}`} />
                      <ReLegend layout="horizontal" verticalAlign="bottom" align="center" />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="pt-4 border-t">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">Tổng Chi Phí</span>
                    <span className="text-2xl font-bold text-red-500">${totalExpenses.toLocaleString()}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* --- Profit Analysis --- */}
          <div className="grid md:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="pb-3"><CardTitle className="text-sm font-medium text-muted-foreground">Lợi Nhuận Ròng</CardTitle></CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-500">${profit.toLocaleString()}</div>
                <div className="flex items-center gap-1 text-sm text-green-500 mt-1"><TrendingUp className="h-3 w-3" /><span>(Dựa trên chi phí ước tính)</span></div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3"><CardTitle className="text-sm font-medium text-muted-foreground">Tỷ Suất Lợi Nhuận</CardTitle></CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary">{profitMargin}%</div>
                <div className="flex items-center gap-1 text-sm text-green-500 mt-1"><TrendingUp className="h-3 w-3" /><span>Tốt</span></div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3"><CardTitle className="text-sm font-medium text-muted-foreground">Thu Nhập TB/Phòng</CardTitle></CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary">$1,608</div>
                <div className="flex items-center gap-1 text-sm text-green-500 mt-1"><span>(Trung bình ngành)</span></div>
              </CardContent>
            </Card>
          </div>

          {/* --- Room Status Grid (block diagram) --- */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-semibold text-white">Sơ Đồ Phòng</h2>
              <p className="text-sm text-slate-400">Trạng thái phòng: trống / đã đặt / bảo trì</p>
            </div>
            <div>
              <button
                onClick={async () => {
                  try {
                    setRefreshing(true);
                    await queryClient.invalidateQueries(["/api/admin/bookings"]);
                    await queryClient.invalidateQueries(["/api/rooms"]);
                  } catch (e) {
                    console.error('Force refresh failed', e);
                  } finally {
                    setTimeout(() => setRefreshing(false), 600);
                  }
                }}
                className="px-3 py-1 bg-slate-700 hover:bg-slate-600 text-white rounded"
              >
                {refreshing ? 'Refreshing...' : 'Force Refresh'}
              </button>
            </div>
          </div>

          <div>
            <RoomGrid rooms={rooms} bookings={allBookings} onMarkMaintenance={handleMarkMaintenance} onCheckIn={handleCheckIn} onRelease={handleRelease} onUpdateRoom={handleUpdateRoom} onUpdateBookingStatus={handleUpdateBookingStatus} />
          </div>

          {/* --- RECENT BOOKINGS (REAL DATA 100%) --- */}
          <Card>
            <CardHeader>
              <CardTitle>Đặt Phòng Gần Đây</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentBookings.length === 0 ? (
                  <p className="text-center text-gray-500 py-4">Chưa có đơn đặt phòng nào.</p>
                ) : (
                  recentBookings.map((booking) => (
                    <div key={booking.id} className="flex items-center justify-between p-4 rounded-lg border hover:bg-slate-50 transition-colors">
                      <div>
                        {/* Hiển thị tên khách từ DB */}
                        <p className="font-medium">{booking.guest_name}</p> 
                        {/* Hiển thị số phòng từ DB */}
                        <p className="text-sm text-muted-foreground">Phòng {booking.room_number}</p>
                      </div>
                      <div className="text-right">
                        {/* Format ngày check-in từ DB */}
                        <p className="text-sm font-medium">
                          {format(new Date(booking.check_in_date), 'dd/MM/yyyy')}
                        </p>
                        {/* Hiển thị trạng thái từ DB */}
                        <p className={`text-sm capitalize font-medium ${
                          booking.status === 'checked-in' ? 'text-green-600' : 
                          booking.status === 'confirmed' ? 'text-blue-600' : 'text-gray-600'
                        }`}>
                          {booking.status}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}