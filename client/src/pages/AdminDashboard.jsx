import { AdminSidebar } from "@/components/AdminSidebar";
import { StatCard } from "@/components/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, Users, BedDouble, TrendingUp, TrendingDown, CreditCard, Receipt } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function AdminDashboard() {
  // TODO: remove mock functionality
  const stats = [
    {
      title: "Tổng Doanh Thu",
      value: "$48,250",
      icon: DollarSign,
      trend: "up",
      trendValue: "+12% so với tháng trước"
    },
    {
      title: "Tỷ Lệ Lấp Đầy",
      value: "87%",
      icon: BedDouble,
      trend: "up",
      trendValue: "+5% so với tuần trước"
    },
    {
      title: "Khách Đang Lưu Trú",
      value: "42",
      icon: Users,
      trend: "up",
      trendValue: "+8 hôm nay"
    },
    {
      title: "Tăng Trưởng",
      value: "+18%",
      icon: TrendingUp,
      trend: "up",
      trendValue: "so với quý trước"
    }
  ];

  const recentBookings = [
    { id: 1, guest: "Nguyễn Văn A", room: "205", checkIn: "15 Thg 10", status: "checked-in" },
    { id: 2, guest: "Trần Thị B", room: "102", checkIn: "16 Thg 10", status: "confirmed" },
    { id: 3, guest: "Lê Văn C", room: "301", checkIn: "17 Thg 10", status: "pending" }
  ];

  // Revenue breakdown
  const revenueBreakdown = [
    { category: "Tiền phòng", amount: 35800, percentage: 74 },
    { category: "Dịch vụ ăn uống", amount: 8200, percentage: 17 },
    { category: "Spa & Giải trí", amount: 3150, percentage: 7 },
    { category: "Khác", amount: 1100, percentage: 2 }
  ];

  // Expense breakdown
  const expenseBreakdown = [
    { category: "Nhân sự", amount: 15200, percentage: 45, trend: "up" },
    { category: "Bảo trì & Vệ sinh", amount: 6800, percentage: 20, trend: "down" },
    { category: "Điện nước", amount: 5400, percentage: 16, trend: "up" },
    { category: "Thực phẩm & Đồ uống", amount: 4200, percentage: 12, trend: "up" },
    { category: "Marketing", amount: 2400, percentage: 7, trend: "down" }
  ];

  // Monthly comparison
  const monthlyComparison = [
    { month: "Tháng 7", revenue: 42100, expense: 28500 },
    { month: "Tháng 8", revenue: 45300, expense: 30200 },
    { month: "Tháng 9", revenue: 43800, expense: 29800 },
    { month: "Tháng 10", revenue: 48250, expense: 34000 }
  ];

  const currentProfit = 48250 - 34000;
  const profitMargin = ((currentProfit / 48250) * 100).toFixed(1);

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
          {/* Stats Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat) => (
              <StatCard key={stat.title} {...stat} />
            ))}
          </div>

          {/* Financial Overview */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Revenue Breakdown */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Chi Tiết Doanh Thu</CardTitle>
                  <DollarSign className="h-5 w-5 text-chart-3" />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {revenueBreakdown.map((item, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">{item.category}</span>
                      <span className="font-semibold">${item.amount.toLocaleString()}</span>
                    </div>
                    <div className="relative h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="absolute h-full bg-chart-3 rounded-full"
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
                <div className="pt-4 border-t">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">Tổng Doanh Thu</span>
                    <span className="text-2xl font-bold text-chart-3">$48,250</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Expense Breakdown */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Chi Tiết Chi Phí</CardTitle>
                  <Receipt className="h-5 w-5 text-chart-4" />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {expenseBreakdown.map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-3 rounded-lg border">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-medium">{item.category}</span>
                        {item.trend === "up" ? (
                          <TrendingUp className="h-3 w-3 text-destructive" />
                        ) : (
                          <TrendingDown className="h-3 w-3 text-chart-3" />
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground">{item.percentage}% của tổng chi phí</div>
                    </div>
                    <span className="font-semibold">${item.amount.toLocaleString()}</span>
                  </div>
                ))}
                <div className="pt-4 border-t">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">Tổng Chi Phí</span>
                    <span className="text-2xl font-bold text-chart-4">$34,000</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Profit Analysis */}
          <div className="grid md:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Lợi Nhuận Tháng Này</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-chart-3">${currentProfit.toLocaleString()}</div>
                <div className="flex items-center gap-1 text-sm text-chart-3 mt-1">
                  <TrendingUp className="h-3 w-3" />
                  <span>+15% so với tháng trước</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Tỷ Suất Lợi Nhuận</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary">{profitMargin}%</div>
                <div className="flex items-center gap-1 text-sm text-chart-3 mt-1">
                  <TrendingUp className="h-3 w-3" />
                  <span>+2.3% so với tháng trước</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Thu Nhập Trung Bình/Phòng</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary">$1,608</div>
                <div className="flex items-center gap-1 text-sm text-chart-3 mt-1">
                  <TrendingUp className="h-3 w-3" />
                  <span>+8% so với tháng trước</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Monthly Comparison */}
          <Card>
            <CardHeader>
              <CardTitle>So Sánh Theo Tháng</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {monthlyComparison.map((item, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{item.month}</span>
                      <div className="flex gap-6">
                        <span className="text-sm text-chart-3">Doanh thu: ${item.revenue.toLocaleString()}</span>
                        <span className="text-sm text-chart-4">Chi phí: ${item.expense.toLocaleString()}</span>
                        <span className="text-sm font-semibold">Lãi: ${(item.revenue - item.expense).toLocaleString()}</span>
                      </div>
                    </div>
                    <div className="relative h-3 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="absolute h-full bg-chart-3 rounded-full"
                        style={{ width: `${(item.revenue / 50000) * 100}%` }}
                      />
                      <div 
                        className="absolute h-full bg-chart-4/60 rounded-full"
                        style={{ width: `${(item.expense / 50000) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Bookings */}
          <Card>
            <CardHeader>
              <CardTitle>Đặt Phòng Gần Đây</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentBookings.map((booking) => (
                  <div
                    key={booking.id}
                    className="flex items-center justify-between p-4 rounded-lg border hover-elevate"
                    data-testid={`booking-item-${booking.id}`}
                  >
                    <div>
                      <p className="font-medium">{booking.guest}</p>
                      <p className="text-sm text-muted-foreground">Phòng {booking.room}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">{booking.checkIn}</p>
                      <p className="text-sm text-muted-foreground capitalize">{booking.status}</p>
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
