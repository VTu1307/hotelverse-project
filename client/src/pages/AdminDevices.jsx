import { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import { Navbar } from '@/components/Navbar';
import { AdminSidebar } from '@/components/AdminSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Lightbulb, Thermometer, Snowflake, Tv2, PanelBottomClose, Bot, ShieldAlert, Sun, Moon, Sunset, Leaf } from 'lucide-react';

let socket; // Khởi tạo socket ở ngoài để giữ kết nối

// --- QUICK MODES / PRESETS ---
const QUICK_MODES = {
  morning: {
    icon: <Sun className="h-4 w-4" />,
    label: "Morning",
    label_vi: "Buổi sáng",
    devices: { light: 100, ac: 22, tv: 0, curtain: 100, vacuum: 0 }
  },
  evening: {
    icon: <Sunset className="h-4 w-4" />,
    label: "Evening",
    label_vi: "Buổi tối",
    devices: { light: 60, ac: 24, tv: 0, curtain: 50, vacuum: 0 }
  },
  sleep: {
    icon: <Moon className="h-4 w-4" />,
    label: "Sleep",
    label_vi: "Ngủ",
    devices: { light: 0, ac: 20, tv: 0, curtain: 0, vacuum: 0 }
  },
  eco: {
    icon: <Leaf className="h-4 w-4" />,
    label: "Eco",
    label_vi: "Tiết kiệm",
    devices: { light: 30, ac: 26, tv: 0, curtain: 100, vacuum: 0 }
  }
};

// --- Component Quick Modes Buttons ---
const QuickModesControl = ({ roomNumber, roomDevices, onControl }) => {
  return (
    <div className="mb-4 pb-4 border-b border-slate-700">
      <Label className="text-xs text-slate-400 mb-2 block">AI Recommended Scenes</Label>
      <div className="grid grid-cols-2 gap-2">
        {Object.entries(QUICK_MODES).map(([modeKey, mode]) => (
          <button
            key={modeKey}
            onClick={() => {
              // Apply mode: set all devices in this room to preset values
              roomDevices.forEach(device => {
                const presetValue = mode.devices[device.device_type];
                if (presetValue !== undefined) {
                  let newStatus = presetValue > 0 ? 1 : 0;
                  if (device.device_type === 'light' || device.device_type === 'curtain') {
                    onControl(device, newStatus, presetValue);
                  } else if (device.device_type === 'ac') {
                    onControl(device, 1, presetValue); // AC always on in presets
                  } else if (device.device_type === 'tv' || device.device_type === 'vacuum') {
                    onControl(device, newStatus, device.value);
                  }
                }
              });
            }}
            className="flex items-center justify-center gap-2 px-3 py-2 rounded border border-slate-600 bg-slate-800 hover:bg-slate-700 text-white text-xs transition"
          >
            {mode.icon}
            <span>{mode.label_vi}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

// --- COMPONENT CON ĐỂ HIỂN THỊ TỪNG THIẾT BỊ ---
// Đây là một hàng (row) cho từng thiết bị
const DeviceRow = ({ device, onControl, onSliderDrag, onSliderCommit }) => {
  const deviceId = device.id;
  
  const handleToggle = (isChecked) => {
    let newStatus = isChecked ? 1 : 0;
    let newValue = device.value;
    if (device.device_type === 'light') newValue = isChecked ? 100 : 0;
    if (device.device_type === 'curtain') newValue = isChecked ? 100 : 0;
    onControl(device, newStatus, newValue);
  };
  
  const handleSliderDrag = ([newValue]) => onSliderDrag(deviceId, newValue);
  
  const handleSliderCommit = ([newValue]) => {
    let newStatus = device.status;
    if (device.device_type === 'light' || device.device_type === 'curtain') {
      newStatus = newValue > 0 ? 1 : 0;
    }
    onControl(device, newStatus, newValue);
  };

  const getDeviceUI = () => {
    const isLightOn = device.device_type === 'light' && device.value > 0;
    const isCurtainOpen = device.device_type === 'curtain' && device.value > 0;
    const isAcOn = device.device_type === 'ac' && device.status === 1;
    const isTvOn = device.device_type === 'tv' && device.status === 1;
    const isVacuumOn = device.device_type === 'vacuum' && device.status === 1;

    switch (device.device_type) {
      case 'light':
        return {
          icon: <Lightbulb className={`h-5 w-5 ${isLightOn ? "text-yellow-400" : "text-muted-foreground"}`} />,
          title: "Đèn",
          controls: (
            <div className="w-full max-w-[150px] space-y-1">
              <Label className="text-xs text-muted-foreground">Độ sáng ({device.value}%)</Label>
              <Slider id={`light-slider-${deviceId}`} min={0} max={100} step={10} value={[device.value]} onValueChange={handleSliderDrag} onValueCommit={handleSliderCommit} />
            </div>
          )
        };
      case 'ac':
        return {
          icon: <Snowflake className={`h-5 w-5 ${isAcOn ? "text-blue-400" : "text-muted-foreground"}`} />,
          title: "Điều hòa",
          controls: (
            <div className="w-full max-w-[150px] space-y-1">
              <Label className="text-xs text-muted-foreground">Nhiệt độ ({device.value}°C)</Label>
              <Slider id={`ac-slider-${deviceId}`} min={16} max={30} step={1} value={[device.value]} disabled={!isAcOn} onValueChange={handleSliderDrag} onValueCommit={handleSliderCommit} />
            </div>
          )
        };
      case 'tv':
        return {
          icon: <Tv2 className={`h-5 w-5 ${isTvOn ? "text-primary" : "text-muted-foreground"}`} />,
          title: "Tivi",
          controls: <Switch id={`tv-${deviceId}`} checked={isTvOn} onCheckedChange={handleToggle} />
        };
      case 'curtain':
        return {
          icon: <PanelBottomClose className={`h-5 w-5 ${isCurtainOpen ? "text-primary" : "text-muted-foreground"}`} />,
          title: "Rèm cửa",
          controls: (
            <div className="w-full max-w-[150px] space-y-1">
              <Label className="text-xs text-muted-foreground">Vị trí ({device.value}%)</Label>
              <Slider id={`curtain-slider-${deviceId}`} min={0} max={100} step={10} value={[device.value]} onValueChange={handleSliderDrag} onValueCommit={handleSliderCommit} />
            </div>
          )
        };
      case 'vacuum':
        return {
          icon: <Bot className={`h-5 w-5 ${isVacuumOn ? "text-primary" : "text-muted-foreground"}`} />,
          title: "Robot Hút Bụi",
          controls: <Switch id={`vacuum-${deviceId}`} checked={isVacuumOn} onCheckedChange={handleToggle} />
        };
      default:
        return { icon: null, title: 'Unknown', controls: null };
    }
  };

  const { icon, title, controls } = getDeviceUI();
  const isOn = (device.device_type === 'light' || device.device_type === 'curtain') ? device.value > 0 : device.status === 1;

  return (
    <div className="flex items-center justify-between py-4">
      <div className="flex items-center gap-3">
        {icon}
        <Label className={`text-base font-medium ${isOn ? "text-foreground" : "text-muted-foreground"}`}>{title}</Label>
      </div>
      <div className="flex items-center gap-4">
        {/* Chỉ hiển thị Switch cho các thiết bị CÓ thanh trượt (Điều hòa) */}
        {(device.device_type === 'ac' || device.device_type === 'tv' || device.device_type === 'vacuum') && (
          <Switch
            id={`toggle-${deviceId}`}
            checked={isOn}
            onCheckedChange={handleToggle}
          />
        )}
        {controls}
      </div>
    </div>
  );
};


// --- COMPONENT CHÍNH CỦA TRANG ---
export default function AdminDevices() {
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Gửi tín hiệu điều khiển lên server
  const handleControl = (device, newStatus, newValue) => {
    socket.emit('controlDevice', {
      roomId: device.room_id,
      deviceId: device.id,
      newStatus,
      newValue,
    });
  };

  // Cập nhật giao diện khi admin kéo slider
  const handleSliderDrag = (deviceId, newValue) => {
    setDevices((currentDevices) =>
      currentDevices.map((device) =>
        device.id === deviceId ? { ...device, value: newValue } : device
      )
    );
  };
  
  // Gửi tín hiệu khi admin thả slider
  const handleSliderCommit = (device, newValue) => {
    let newStatus = device.status;
    if (device.device_type === 'light' || device.device_type === 'curtain') {
      newStatus = newValue > 0 ? 1 : 0;
    }
    handleControl(device, newStatus, newValue);
  };

  // Kết nối Socket.IO và lắng nghe
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setError("Vui lòng đăng nhập.");
      setLoading(false);
      return;
    }

    socket = io('http://127.0.0.1:8080', { auth: { token } });

    socket.on('connect_error', (err) => {
      setError(`Không thể kết nối: ${err.message}`);
      setLoading(false);
    });

    socket.emit('joinAdminChannel');
    socket.on('fullDeviceStatus', (allDevices) => {
      setDevices(allDevices);
      setLoading(false);
    });

    socket.on('deviceStatusUpdated', (updatedDevice) => {
      setDevices((currentDevices) =>
        currentDevices.map((device) =>
          device.id === updatedDevice.deviceId
            ? { ...device, status: updatedDevice.newStatus, value: updatedDevice.newValue !== undefined ? updatedDevice.newValue : device.value }
            : device
        )
      );
    });
    socket.on('authError', (authError) => {
      setError(authError.message);
      setLoading(false);
    });

    return () => { if(socket) socket.disconnect(); };
  }, []);

  // Nhóm các thiết bị lại theo room_number
  const groupedRooms = devices.reduce((acc, device) => {
    const roomNum = device.room_number || 'Unknown';
    if (!acc[roomNum]) {
      acc[roomNum] = [];
    }
    acc[roomNum].push(device);
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="flex min-h-screen bg-background">
        <AdminSidebar />
        <div className="flex-1 p-8 text-center">Đang tải Trung tâm Điều khiển...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen bg-background">
        <AdminSidebar />
        <main className="flex-1 p-8 text-center">
          <ShieldAlert className="mx-auto h-16 w-16 text-destructive mb-4" />
          <h1 className="text-2xl font-bold text-destructive">Truy cập bị từ chối</h1>
          <p className="text-muted-foreground">{error}</p>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background">
      <AdminSidebar />
      <div className="flex-1 overflow-auto">
        <Navbar />
        <main className="p-6">
          <h1 className="text-3xl font-bold mb-6">Trung tâm Điều khiển Thiết bị</h1>
          
          {/* --- BỐ CỤC MỚI --- */}
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {Object.keys(groupedRooms).sort().map(roomNumber => (
              <Card key={roomNumber} className="flex flex-col">
                <CardHeader>
                  <CardTitle>Phòng {roomNumber}</CardTitle>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col">
                  {/* Quick Modes Section */}
                  <QuickModesControl
                    roomNumber={roomNumber}
                    roomDevices={groupedRooms[roomNumber]}
                    onControl={(dev, newStatus, newValue) => handleControl(dev, newStatus, newValue)}
                  />
                  
                  {/* Device Controls */}
                  <div className="divide-y divide-border">
                    {groupedRooms[roomNumber].map(device => (
                      <DeviceRow
                        key={device.id}
                        device={device}
                        onControl={(dev, newStatus, newValue) => handleControl(dev, newStatus, newValue)}
                        onSliderDrag={handleSliderDrag}
                        onSliderCommit={(dev, newValue) => handleSliderCommit(dev, newValue)}
                      />
                    ))}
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