import { RoomCard } from "../RoomCard";
import deluxeRoom from "@assets/stock_images/luxury_hotel_deluxe__15dbdcd6.jpg";

export default function RoomCardExample() {
  const room = {
    id: 1,
    roomNumber: "101",
    type: "Deluxe",
    pricePerNight: 250,
    maxGuests: 2,
    beds: 1,
    size: 350,
    image: deluxeRoom
  };

  const handleBook = (room) => {
    console.log("Booking room:", room);
  };

  return <RoomCard room={room} onBook={handleBook} />;
}
