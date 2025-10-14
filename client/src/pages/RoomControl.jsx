import { Navbar } from "@/components/Navbar";
import { DeviceControl } from "@/components/DeviceControl";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin } from "lucide-react";
import { useRoute } from "wouter";
import { useState } from "react";

export default function RoomControl() {
  const [, params] = useRoute("/room-control/:bookingId");

  // TODO: remove mock functionality
  const [devices, setDevices] = useState([
    { id: 1, deviceType: "light", status: "on", brightness: 80 },
    { id: 2, deviceType: "ac", status: "on", temperature: 22 },
    { id: 3, deviceType: "tv", status: "on" },
    { id: 4, deviceType: "curtain", status: "on", position: 60 },
    { id: 5, deviceType: "vacuum", status: "off" }
  ]);

  const booking = {
    id: params?.bookingId,
    roomNumber: "205",
    roomType: "Deluxe Suite"
  };

  const handleToggle = (deviceId, status) => {
    setDevices(prev =>
      prev.map(d => d.id === deviceId ? { ...d, status } : d)
    );
    console.log(`Device ${deviceId} toggled to ${status}`);
  };

  const handleValueChange = (deviceId, field, value) => {
    setDevices(prev =>
      prev.map(d => d.id === deviceId ? { ...d, [field]: value } : d)
    );
    console.log(`Device ${deviceId} ${field} changed to ${value}`);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-serif font-bold mb-4">Điều Khiển Phòng</h1>
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Phòng {booking.roomNumber}</CardTitle>
                <Badge className="bg-chart-3 text-white">Đã Check In</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="h-4 w-4" />
                <span>{booking.roomType}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <h2 className="text-2xl font-semibold mb-6">Thiết Bị Thông Minh</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {devices.map((device) => (
            <DeviceControl
              key={device.id}
              device={device}
              onToggle={handleToggle}
              onValueChange={handleValueChange}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
