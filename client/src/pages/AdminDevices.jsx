import { AdminSidebar } from "@/components/AdminSidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Lightbulb, Wind } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useState } from "react";

export default function AdminDevices() {
  // TODO: remove mock functionality
  const [rooms, setRooms] = useState([
    {
      id: 1,
      roomNumber: "101",
      devices: [
        { id: 1, type: "light", status: "on" },
        { id: 2, type: "ac", status: "on" }
      ]
    },
    {
      id: 2,
      roomNumber: "205",
      devices: [
        { id: 3, type: "light", status: "on" },
        { id: 4, type: "ac", status: "off" }
      ]
    },
    {
      id: 3,
      roomNumber: "302",
      devices: [
        { id: 5, type: "light", status: "off" },
        { id: 6, type: "ac", status: "off" }
      ]
    }
  ]);

  const handleToggleDevice = (roomId, deviceId) => {
    setRooms(prevRooms =>
      prevRooms.map(room =>
        room.id === roomId
          ? {
              ...room,
              devices: room.devices.map(device =>
                device.id === deviceId
                  ? { ...device, status: device.status === "on" ? "off" : "on" }
                  : device
              )
            }
          : room
      )
    );
    console.log("Toggle device:", { roomId, deviceId });
  };

  const getDeviceIcon = (type, status) => {
    const isOn = status === "on";
    if (type === "light") {
      return <Lightbulb className={`h-5 w-5 ${isOn ? "text-yellow-500" : "text-muted-foreground"}`} />;
    }
    return <Wind className={`h-5 w-5 ${isOn ? "text-blue-500" : "text-muted-foreground"}`} />;
  };

  return (
    <div className="flex min-h-screen bg-background">
      <AdminSidebar />

      <div className="flex-1 overflow-auto">
        <header className="border-b bg-background sticky top-0 z-10">
          <div className="flex items-center justify-between p-6">
            <h1 className="text-3xl font-serif font-bold">Device Control Center</h1>
            <ThemeToggle />
          </div>
        </header>

        <main className="p-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {rooms.map((room) => (
              <Card key={room.id} data-testid={`admin-device-room-${room.id}`}>
                <CardHeader className="pb-3">
                  <CardTitle>Room {room.roomNumber}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {room.devices.map((device) => (
                    <div
                      key={device.id}
                      className="flex items-center justify-between p-3 rounded-lg border"
                      data-testid={`device-control-${device.id}`}
                    >
                      <div className="flex items-center gap-3">
                        {getDeviceIcon(device.type, device.status)}
                        <span className="font-medium capitalize">{device.type}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge
                          className={device.status === "on" ? "bg-chart-3 text-white" : ""}
                        >
                          {device.status}
                        </Badge>
                        <Switch
                          checked={device.status === "on"}
                          onCheckedChange={() => handleToggleDevice(room.id, device.id)}
                          data-testid={`switch-admin-${device.id}`}
                        />
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
