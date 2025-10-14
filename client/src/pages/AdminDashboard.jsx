import { AdminSidebar } from "@/components/AdminSidebar";
import { StatCard } from "@/components/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, Users, BedDouble, TrendingUp } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function AdminDashboard() {
  // TODO: remove mock functionality
  const stats = [
    {
      title: "Total Revenue",
      value: "$48,250",
      icon: DollarSign,
      trend: "up",
      trendValue: "+12% from last month"
    },
    {
      title: "Occupancy Rate",
      value: "87%",
      icon: BedDouble,
      trend: "up",
      trendValue: "+5% from last week"
    },
    {
      title: "Active Guests",
      value: "42",
      icon: Users,
      trend: "up",
      trendValue: "+8 today"
    },
    {
      title: "Growth",
      value: "+18%",
      icon: TrendingUp,
      trend: "up",
      trendValue: "vs last quarter"
    }
  ];

  const recentBookings = [
    { id: 1, guest: "John Doe", room: "205", checkIn: "Oct 15", status: "checked-in" },
    { id: 2, guest: "Jane Smith", room: "102", checkIn: "Oct 16", status: "confirmed" },
    { id: 3, guest: "Bob Johnson", room: "301", checkIn: "Oct 17", status: "pending" }
  ];

  return (
    <div className="flex min-h-screen bg-background">
      <AdminSidebar />

      <div className="flex-1 overflow-auto">
        <header className="border-b bg-background sticky top-0 z-10">
          <div className="flex items-center justify-between p-6">
            <h1 className="text-3xl font-serif font-bold">Dashboard</h1>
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

          {/* Recent Bookings */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Bookings</CardTitle>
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
                      <p className="text-sm text-muted-foreground">Room {booking.room}</p>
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
