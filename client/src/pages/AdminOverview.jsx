import { useState, useMemo } from "react";
import { AdminSidebar } from "@/components/AdminSidebar";
import { Navbar } from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button"; // ✅ Thêm Button
import { Input } from "@/components/ui/input";   // ✅ Thêm Input
import { Label } from "@/components/ui/label";   // ✅ Thêm Label
import { 
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger 
} from "@/components/ui/dialog"; // ✅ Thêm Dialog
import { DollarSign, Users, BedDouble, TrendingUp, Percent, Activity, Wallet, PiggyBank, Plus } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query"; // ✅ Thêm useMutation
import { apiRequest, queryClient } from "@/lib/queryClient"; // ✅ Import API helper
import { format, parseISO, getMonth } from "date-fns";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  PieChart, Pie, Cell
} from 'recharts';

const COLORS = ['#3b82f6', '#22c55e', '#eab308', '#f97316', '#ef4444', '#8b5cf6'];

// --- XỬ LÝ DỮ LIỆU ---
const processRevenueData = (bookings) => {
  const currentYear = new Date().getFullYear();
  const monthlyData = Array.from({ length: 12 }, (_, i) => ({
    name: `Tháng ${i + 1}`,
    revenue: 0,
    bookings: 0,
  }));

  bookings.forEach((booking) => {
    if (['confirmed', 'checked-in', 'checked-out'].includes(booking.status)) {
      const date = parseISO(booking.check_in_date);
      if (date.getFullYear() === currentYear) {
        const monthIndex = getMonth(date);
        monthlyData[monthIndex].revenue += Number(booking.total_price);
        monthlyData[monthIndex].bookings += 1;
      }
    }
  });

  const currentMonthIndex = new Date().getMonth();
  return monthlyData.slice(0, currentMonthIndex + 1); 
};

const processExpenseData = (expenses) => {
  if (!expenses || expenses.length === 0) return [];
  const categoryMap = {};
  expenses.forEach((item) => {
    const amount = Number(item.amount);
    if (categoryMap[item.category]) {
      categoryMap[item.category] += amount;
    } else {
      categoryMap[item.category] = amount;
    }
  });
  return Object.keys(categoryMap).map((key) => ({
    name: key,
    value: categoryMap[key]
  }));
};

// Component StatCard
const StatCard = ({ title, value, icon, subtext, colorClass }) => (
  <Card className="hover:shadow-lg transition-all border-l-4" style={{ borderLeftColor: colorClass }}>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
      <div className={`p-2 rounded-full bg-opacity-10 ${colorClass.replace('border-', 'bg-').replace('500', '100')}`}>
        {icon}
      </div>
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold">{value}</div>
      <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
        <TrendingUp className="h-3 w-3 text-green-500" /> {subtext}
      </p>
    </CardContent>
  </Card>
);

export default function AdminOverview() {
  const { data: stats } = useQuery({ queryKey: ["/api/admin/dashboard"] });
  const { data: allBookings = [] } = useQuery({ queryKey: ["/api/admin/bookings"] });
  const { data: allExpenses = [], isLoading } = useQuery({ queryKey: ["/api/admin/expenses"] });

  const revenueChartData = useMemo(() => processRevenueData(allBookings), [allBookings]);
  const expensePieData = useMemo(() => processExpenseData(allExpenses), [allExpenses]);

  // --- ✅ LOGIC THÊM CHI PHÍ MỚI ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newExpense, setNewExpense] = useState({
    category: "Nhân sự",
    amount: "",
    date: new Date().toISOString().split('T')[0], // Mặc định hôm nay
    description: ""
  });

  const addExpenseMutation = useMutation({
    mutationFn: async (data) => {
      // Gọi API thêm chi phí (Backend sẽ lưu vào MySQL)
      await apiRequest("POST", "/api/admin/expenses", {
        ...data,
        amount: Number(data.amount)
      });
    },
    onSuccess: () => {
      // Refresh lại dữ liệu sau khi thêm thành công
      queryClient.invalidateQueries({ queryKey: ["/api/admin/expenses"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/dashboard"] }); // Cập nhật cả tổng chi phí
      setIsModalOpen(false);
      setNewExpense({ ...newExpense, amount: "", description: "" }); // Reset form
      alert("Đã thêm chi phí thành công!");
    },
    onError: (err) => alert(err.message)
  });

  const handleAddExpense = (e) => {
    e.preventDefault();
    if (!newExpense.amount || !newExpense.category) return;
    addExpenseMutation.mutate(newExpense);
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen bg-background">
        <AdminSidebar />
        <div className="flex-1 flex items-center justify-center h-screen">
           <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background">
      <AdminSidebar />

      <div className="flex-1 overflow-auto">
        <Navbar />

        <main className="p-8 space-y-8">
          <div className="flex justify-between items-end">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Tổng Quan Hệ Thống</h1>
              <p className="text-muted-foreground">Số liệu thực tế từ Database</p>
            </div>
            <div className="text-sm text-muted-foreground bg-secondary px-3 py-1 rounded-full">
              Cập nhật: {new Date().toLocaleTimeString()}
            </div>
          </div>

          {/* --- KHỐI THỐNG KÊ --- */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <StatCard title="Tổng Doanh Thu" value={`$${stats?.totalRevenue?.toLocaleString() || 0}`} icon={<DollarSign className="h-4 w-4 text-blue-500" />} subtext="Doanh thu phòng" colorClass="#3b82f6" />
            <StatCard title="Tổng Chi Phí" value={`$${stats?.totalExpenses?.toLocaleString() || 0}`} icon={<Wallet className="h-4 w-4 text-orange-500" />} subtext="Chi phí thực tế" colorClass="#f97316" />
            <StatCard title="Lợi Nhuận Ròng" value={`$${stats?.netProfit?.toLocaleString() || 0}`} icon={<PiggyBank className="h-4 w-4 text-green-500" />} subtext="Doanh thu - Chi phí" colorClass="#22c55e" />
            <StatCard title="Tổng Đơn Đặt" value={stats?.totalBookings || 0} icon={<BedDouble className="h-4 w-4 text-purple-500" />} subtext="Đơn hàng tích lũy" colorClass="#a855f7" />
          </div>

          {/* --- KHỐI BIỂU ĐỒ --- */}
          <div className="grid gap-4 md:grid-cols-7">
            {/* BIỂU ĐỒ CỘT: DOANH THU */}
            <Card className="col-span-4">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5 text-primary" /> Biểu Đồ Doanh Thu
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[350px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={revenueChartData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" vertical={false} />
                      <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                      <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} formatter={(value) => [`$${value.toLocaleString()}`, "Doanh thu"]} />
                      <Bar dataKey="revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* ✅ BIỂU ĐỒ TRÒN: CÓ NÚT THÊM CHI PHÍ */}
            <Card className="col-span-3">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle>Phân Bổ Chi Phí</CardTitle>
                
                {/* NÚT MỞ FORM POPUP */}
                <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm" variant="outline" className="h-8 gap-1">
                      <Plus className="h-3.5 w-3.5" /> <span className="sr-only sm:not-sr-only">Thêm Chi Phí</span>
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                      <DialogTitle>Thêm Chi Phí Mới</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleAddExpense} className="grid gap-4 py-4">
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label className="text-right">Loại chi phí</Label>
                        <select 
                          className="col-span-3 flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          value={newExpense.category}
                          onChange={(e) => setNewExpense({...newExpense, category: e.target.value})}
                        >
                          <option value="Nhân sự">Nhân sự</option>
                          <option value="Điện nước">Điện nước</option>
                          <option value="Bảo trì">Bảo trì</option>
                          <option value="Marketing">Marketing</option>
                          <option value="F&B">Thực phẩm & Đồ uống</option>
                          <option value="Khác">Khác</option>
                        </select>
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label className="text-right">Số tiền ($)</Label>
                        <Input 
                          type="number" 
                          className="col-span-3" 
                          value={newExpense.amount}
                          onChange={(e) => setNewExpense({...newExpense, amount: e.target.value})}
                          required 
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label className="text-right">Ngày chi</Label>
                        <Input 
                          type="date" 
                          className="col-span-3" 
                          value={newExpense.date}
                          onChange={(e) => setNewExpense({...newExpense, date: e.target.value})}
                          required 
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label className="text-right">Ghi chú</Label>
                        <Input 
                          className="col-span-3" 
                          placeholder="Chi tiết..."
                          value={newExpense.description}
                          onChange={(e) => setNewExpense({...newExpense, description: e.target.value})}
                        />
                      </div>
                      <DialogFooter>
                        <Button type="submit" disabled={addExpenseMutation.isPending}>
                          {addExpenseMutation.isPending ? "Đang lưu..." : "Lưu Chi Phí"}
                        </Button>
                      </DialogFooter>
                    </form>
                  </DialogContent>
                </Dialog>
              </CardHeader>

              <CardContent>
                {expensePieData.length > 0 ? (
                  <div className="h-[350px] w-full flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={expensePieData}
                          cx="50%" cy="50%"
                          innerRadius={70} outerRadius={100}
                          paddingAngle={3}
                          dataKey="value"
                        >
                          {expensePieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
                        <Legend layout="horizontal" verticalAlign="bottom" align="center" wrapperStyle={{ paddingTop: "20px" }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="h-[350px] w-full flex flex-col items-center justify-center text-muted-foreground">
                    <PiggyBank className="h-12 w-12 mb-2 opacity-20" />
                    <p>Chưa có dữ liệu chi phí</p>
                    <p className="text-xs">Nhấn nút "Thêm" để bắt đầu</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* --- DANH SÁCH GIAO DỊCH GẦN ĐÂY --- */}
          <Card>
            <CardHeader><CardTitle>Giao Dịch Gần Đây</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-4">
                {allBookings.slice(0, 5).map((booking) => (
                  <div key={booking.id} className="flex items-center justify-between border-b pb-4 last:border-0">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="font-bold text-primary">#{booking.id}</span>
                      </div>
                      <div>
                        <p className="font-medium">{booking.guest_name}</p>
                        <p className="text-sm text-muted-foreground">
                          Phòng {booking.room_number} • {format(new Date(booking.check_in_date), 'dd/MM/yyyy')}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-green-600">+${booking.total_price}</p>
                      <span className="text-xs text-muted-foreground uppercase">{booking.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}