import { Navbar } from "@/components/Navbar";
import { BookingCard } from "@/components/BookingCard";
import { useLocation } from "wouter";

export default function MyBookings() {
  const [, setLocation] = useLocation();

  // TODO: remove mock functionality
  const bookings = [
    {
      id: 1,
      roomNumber: "205",
      status: "checked-in",
      checkIn: "2025-10-15",
      checkOut: "2025-10-18",
      roomType: "Deluxe Suite",
      totalPrice: 750
    },
    {
      id: 2,
      roomNumber: "102",
      status: "confirmed",
      checkIn: "2025-10-25",
      checkOut: "2025-10-27",
      roomType: "Deluxe",
      totalPrice: 500
    },
    {
      id: 3,
      roomNumber: "301",
      status: "pending",
      checkIn: "2025-11-05",
      checkOut: "2025-11-08",
      roomType: "Standard",
      totalPrice: 450
    },
    {
      id: 4,
      roomNumber: "206",
      status: "checked-out",
      checkIn: "2025-10-01",
      checkOut: "2025-10-03",
      roomType: "Suite",
      totalPrice: 900
    }
  ];

  const handleControlRoom = (booking) => {
    console.log("Navigate to room control for booking:", booking.id);
    setLocation(`/room-control/${booking.id}`);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-4xl font-serif font-bold mb-8">My Bookings</h1>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {bookings.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              onControl={handleControlRoom}
            />
          ))}
        </div>

        {bookings.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No bookings found</p>
          </div>
        )}
      </div>
    </div>
  );
}
