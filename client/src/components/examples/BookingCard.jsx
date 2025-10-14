import { BookingCard } from "../BookingCard";

export default function BookingCardExample() {
  const booking = {
    id: 1,
    roomNumber: "205",
    status: "checked-in",
    checkIn: "2025-10-15",
    checkOut: "2025-10-18",
    roomType: "Deluxe Suite",
    totalPrice: 750
  };

  const handleControl = (booking) => {
    console.log("Control room:", booking);
  };

  return (
    <div className="p-4 max-w-sm">
      <BookingCard booking={booking} onControl={handleControl} />
    </div>
  );
}
