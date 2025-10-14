import { AdminSidebar } from "@/components/AdminSidebar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function AdminBookings() {
  // TODO: remove mock functionality
  const bookings = [
    {
      id: 1,
      guest: "John Doe",
      room: "205",
      checkIn: "2025-10-15",
      checkOut: "2025-10-18",
      status: "checked-in",
      total: 750
    },
    {
      id: 2,
      guest: "Jane Smith",
      room: "102",
      checkIn: "2025-10-25",
      checkOut: "2025-10-27",
      status: "confirmed",
      total: 500
    },
    {
      id: 3,
      guest: "Bob Johnson",
      room: "301",
      checkIn: "2025-11-05",
      checkOut: "2025-11-08",
      status: "pending",
      total: 450
    }
  ];

  const handleUpdateStatus = (booking, newStatus) => {
    console.log("Update booking status:", booking.id, newStatus);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "checked-in":
        return "bg-chart-3 text-white";
      case "confirmed":
        return "bg-chart-1 text-white";
      case "pending":
        return "bg-chart-4 text-white";
      default:
        return "bg-secondary text-secondary-foreground";
    }
  };

  return (
    <div className="flex min-h-screen bg-background">
      <AdminSidebar />

      <div className="flex-1 overflow-auto">
        <header className="border-b bg-background sticky top-0 z-10">
          <div className="flex items-center justify-between p-6">
            <h1 className="text-3xl font-serif font-bold">Booking Management</h1>
            <ThemeToggle />
          </div>
        </header>

        <main className="p-6">
          <div className="space-y-4">
            {bookings.map((booking) => (
              <Card key={booking.id} className="hover-elevate" data-testid={`admin-booking-${booking.id}`}>
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <h3 className="text-lg font-semibold">{booking.guest}</h3>
                        <Badge className={getStatusColor(booking.status)}>
                          {booking.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Room {booking.room} • {booking.checkIn} - {booking.checkOut}
                      </p>
                      <p className="text-sm font-medium">${booking.total}</p>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleUpdateStatus(booking, "confirmed")}
                        data-testid={`button-confirm-${booking.id}`}
                      >
                        Confirm
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleUpdateStatus(booking, "checked-in")}
                        data-testid={`button-checkin-${booking.id}`}
                      >
                        Check In
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleUpdateStatus(booking, "checked-out")}
                        data-testid={`button-checkout-${booking.id}`}
                      >
                        Check Out
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
