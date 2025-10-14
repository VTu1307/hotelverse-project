import { HeroSection } from "@/components/HeroSection";
import { Navbar } from "@/components/Navbar";
import { RoomCard } from "@/components/RoomCard";
import { Sparkles, Shield, Wifi } from "lucide-react";
import { useLocation } from "wouter";
import deluxeRoom from "@assets/stock_images/luxury_hotel_deluxe__15dbdcd6.jpg";
import suiteRoom from "@assets/stock_images/luxury_hotel_suite_s_15f6cc70.jpg";
import standardRoom from "@assets/stock_images/luxury_hotel_standar_a1af0f29.jpg";

export default function Home() {
  const [, setLocation] = useLocation();

  // TODO: remove mock functionality
  const featuredRooms = [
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
      roomNumber: "205",
      type: "Suite",
      pricePerNight: 450,
      maxGuests: 4,
      beds: 2,
      size: 600,
      image: suiteRoom
    },
    {
      id: 3,
      roomNumber: "302",
      type: "Standard",
      pricePerNight: 150,
      maxGuests: 2,
      beds: 2,
      size: 250,
      image: standardRoom
    }
  ];

  const handleBook = (room) => {
    console.log("Navigating to rooms page for:", room);
    setLocation("/rooms");
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HeroSection />

      {/* Features Section */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-serif font-bold text-center mb-12">
            Smart Hotel Experience
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Sparkles className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Smart Room Control</h3>
              <p className="text-muted-foreground">
                Control lights, AC, and more from your device during your stay
              </p>
            </div>
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Secure Booking</h3>
              <p className="text-muted-foreground">
                Your reservations are protected with industry-standard security
              </p>
            </div>
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Wifi className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Real-time Updates</h3>
              <p className="text-muted-foreground">
                Instant device status updates across all your connected devices
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Rooms */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-serif font-bold text-center mb-12">
            Featured Rooms
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredRooms.map((room) => (
              <RoomCard key={room.id} room={room} onBook={handleBook} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
