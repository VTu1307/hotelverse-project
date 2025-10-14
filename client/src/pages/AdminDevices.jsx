import { AdminSidebar } from "@/components/AdminSidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Lightbulb, Wind, Tv, Blinds, Bot } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useState } from "react";

export default function AdminDevices() {
  // TODO: remove mock functionality
  const [rooms, setRooms] = useState([
    {
      id: 1,
      roomNumber: "101",
      devices: [
        { id: 1, type: "light", status: "on", brightness: 80 },
        { id: 2, type: "ac", status: "on", temperature: 22 },
        { id: 3, type: "tv", status: "on" },
        { id: 4, type: "curtain", status: "on", position: 60 },
        { id: 5, type: "vacuum", status: "off" }
      ]
    },
    {
      id: 2,
      roomNumber: "205",
      devices: [
        { id: 6, type: "light", status: "on", brightness: 100 },
        { id: 7, type: "ac", status: "on", temperature: 24 },
        { id: 8, type: "tv", status: "off" },
        { id: 9, type: "curtain", status: "on", position: 100 },
        { id: 10, type: "vacuum", status: "off" }
      ]
    },
    {
      id: 3,
      roomNumber: "302",
      devices: [
        { id: 11, type: "light", status: "off", brightness: 50 },
        { id: 12, type: "ac", status: "off", temperature: 20 },
        { id: 13, type: "tv", status: "off" },
        { id: 14, type: "curtain", status: "off", position: 0 },
        { id: 15, type: "vacuum", status: "on" }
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

  const handleValueChange = (roomId, deviceId, field, value) => {
    setRooms(prevRooms =>
      prevRooms.map(room =>
        room.id === roomId
          ? {
              ...room,
              devices: room.devices.map(device =>
                device.id === deviceId
                  ? { ...device, [field]: value }
                  : device
              )
            }
          : room
      )
    );
    console.log("Update device value:", { roomId, deviceId, field, value });
  };

  const getDeviceIcon = (type, status) => {
    const isOn = status === "on";
    switch(type) {
      case "light":
        return <Lightbulb className={`h-5 w-5 ${isOn ? "text-yellow-500" : "text-muted-foreground"}`} />;
      case "ac":
        return <Wind className={`h-5 w-5 ${isOn ? "text-blue-500" : "text-muted-foreground"}`} />;
      case "tv":
        return <Tv className={`h-5 w-5 ${isOn ? "text-purple-500" : "text-muted-foreground"}`} />;
      case "curtain":
        return <Blinds className={`h-5 w-5 ${isOn ? "text-green-500" : "text-muted-foreground"}`} />;
      case "vacuum":
        return <Bot className={`h-5 w-5 ${isOn ? "text-orange-500" : "text-muted-foreground"}`} />;
      default:
        return <Wind className={`h-5 w-5 text-muted-foreground`} />;
    }
  };

  const getDeviceName = (type) => {
    switch(type) {
      case "light": return "Đèn";
      case "ac": return "Điều Hòa";
      case "tv": return "Tivi";
      case "curtain": return "Rèm Cửa";
      case "vacuum": return "Robot Hút Bụi";
      default: return type;
    }
  };

  return (
    <div className="flex min-h-screen bg-background">
      <AdminSidebar />

      <div className="flex-1 overflow-auto">
        <header className="border-b bg-background sticky top-0 z-10">
          <div className="flex items-center justify-between p-6">
            <h1 className="text-3xl font-serif font-bold">Trung Tâm Điều Khiển Thiết Bị</h1>
            <ThemeToggle />
          </div>
        </header>

        <main className="p-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {rooms.map((room) => (
              <Card key={room.id} data-testid={`admin-device-room-${room.id}`}>
                <CardHeader className="pb-3">
                  <CardTitle>Phòng {room.roomNumber}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {room.devices.map((device) => (
                    <div
                      key={device.id}
                      className="p-3 rounded-lg border space-y-2"
                      data-testid={`device-control-${device.id}`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          {getDeviceIcon(device.type, device.status)}
                          <span className="font-medium">{getDeviceName(device.type)}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge
                            className={device.status === "on" ? "bg-chart-3 text-white" : ""}
                          >
                            {device.status === "on" ? "Bật" : "Tắt"}
                          </Badge>
                          <Switch
                            checked={device.status === "on"}
                            onCheckedChange={() => handleToggleDevice(room.id, device.id)}
                            data-testid={`switch-admin-${device.id}`}
                          />
                        </div>
                      </div>
                      
                      {/* AC Temperature Control */}
                      {device.type === "ac" && (
                        <div className="space-y-1 pt-1">
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Nhiệt độ</span>
                            <span className="font-medium">{device.temperature}°C</span>
                          </div>
                          <Slider
                            value={[device.temperature]}
                            onValueChange={(val) => handleValueChange(room.id, device.id, 'temperature', val[0])}
                            min={16}
                            max={30}
                            step={1}
                            disabled={device.status === "off"}
                            data-testid={`slider-temp-admin-${device.id}`}
                          />
                        </div>
                      )}

                      {/* Light Brightness Control */}
                      {device.type === "light" && (
                        <div className="space-y-1 pt-1">
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Độ sáng</span>
                            <span className="font-medium">{device.brightness}%</span>
                          </div>
                          <Slider
                            value={[device.brightness]}
                            onValueChange={(val) => handleValueChange(room.id, device.id, 'brightness', val[0])}
                            min={0}
                            max={100}
                            step={10}
                            disabled={device.status === "off"}
                            data-testid={`slider-brightness-admin-${device.id}`}
                          />
                        </div>
                      )}

                      {/* Curtain Position Control */}
                      {device.type === "curtain" && (
                        <div className="space-y-1 pt-1">
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Vị trí</span>
                            <span className="font-medium">{device.position}% {device.position === 100 ? "(Mở)" : device.position === 0 ? "(Đóng)" : ""}</span>
                          </div>
                          <Slider
                            value={[device.position]}
                            onValueChange={(val) => handleValueChange(room.id, device.id, 'position', val[0])}
                            min={0}
                            max={100}
                            step={10}
                            disabled={device.status === "off"}
                            data-testid={`slider-curtain-admin-${device.id}`}
                          />
                        </div>
                      )}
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
