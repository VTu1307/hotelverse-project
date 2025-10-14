import { Navbar } from "@/components/Navbar";
import { RoomCard } from "@/components/RoomCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Calendar, Search } from "lucide-react";
import { useState } from "react";
import deluxeRoom from "@assets/stock_images/luxury_hotel_deluxe__15dbdcd6.jpg";
import suiteRoom from "@assets/stock_images/luxury_hotel_suite_s_15f6cc70.jpg";
import standardRoom from "@assets/stock_images/luxury_hotel_standar_a1af0f29.jpg";

export default function Rooms() {
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");

  // TODO: remove mock functionality
  const rooms = [
    {
      id: 1,
      roomNumber: "101",
      type: "Deluxe",
      pricePerNight: 250,
      maxGuests: 2,
      beds: 1,
      size: 350,
      image: deluxeRoom
    },
    {
      id: 2,
      roomNumber: "102",
      type: "Deluxe",
      pricePerNight: 250,
      maxGuests: 2,
      beds: 1,
      size: 350,
      image: deluxeRoom
    },
    {
      id: 3,
      roomNumber: "205",
      type: "Suite",
      pricePerNight: 450,
      maxGuests: 4,
      beds: 2,
      size: 600,
      image: suiteRoom
    },
    {
      id: 4,
      roomNumber: "206",
      type: "Suite",
      pricePerNight: 450,
      maxGuests: 4,
      beds: 2,
      size: 600,
      image: suiteRoom
    },
    {
      id: 5,
      roomNumber: "302",
      type: "Standard",
      pricePerNight: 150,
      maxGuests: 2,
      beds: 2,
      size: 250,
      image: standardRoom
    },
    {
      id: 6,
      roomNumber: "303",
      type: "Standard",
      pricePerNight: 150,
      maxGuests: 2,
      beds: 2,
      size: 250,
      image: standardRoom
    }
  ];

  const handleBook = (room) => {
    console.log("Booking room:", room, { checkIn, checkOut });
    alert(`Booking ${room.type} Room ${room.roomNumber}`);
  };

  const handleSearch = () => {
    console.log("Searching with dates:", { checkIn, checkOut });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-4xl font-serif font-bold mb-8">Available Rooms</h1>

        {/* Search Filters */}
        <div className="bg-card border rounded-lg p-6 mb-8">
          <div className="grid md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Check-in Date</label>
              <div className="relative">
                <Input
                  type="date"
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  data-testid="input-filter-check-in"
                />
                <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Check-out Date</label>
              <div className="relative">
                <Input
                  type="date"
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  data-testid="input-filter-check-out"
                />
                <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              </div>
            </div>
            <div className="flex items-end">
              <Button className="w-full" onClick={handleSearch} data-testid="button-filter-search">
                <Search className="h-4 w-4 mr-2" />
                Search
              </Button>
            </div>
          </div>
        </div>

        {/* Rooms Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {rooms.map((room) => (
            <RoomCard key={room.id} room={room} onBook={handleBook} />
          ))}
        </div>
      </div>
    </div>
  );
}
