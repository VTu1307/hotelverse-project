import { useState, useEffect } from 'react';
import { useRoute } from 'wouter';
import { io } from 'socket.io-client';
import { Navbar } from '@/components/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Lightbulb, Thermometer, Snowflake, Tv2, PanelBottomClose, Bot, ShieldAlert, Wind, Tv, Blinds, Power } from 'lucide-react';

let socket; 

// --- COMPONENT CON CHO TỪNG THIẾT BỊ (Giao diện Kính mờ) ---
const DeviceCard = ({ device, onControl, onSliderDrag, onSliderCommit }) => {
  
  // Helper lấy icon (Cập nhật màu cho nổi bật trên nền tối)
  const getIcon = (type, status) => {
    const baseClass = "h-6 w-6 transition-all duration-300";
    // Icon khi tắt sẽ là màu trắng mờ (text-white/40) thay vì gray
    const inactiveClass = "text-white/40"; 
    
    switch (type) {
      case 'light': return <Lightbulb className={`${baseClass} ${status ? 'text-yellow-400 fill-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.5)]' : inactiveClass}`} />;
      case 'ac': return <Snowflake className={`${baseClass} ${status ? 'text-cyan-400 animate-pulse' : inactiveClass}`} />;
      case 'tv': return <Tv2 className={`${baseClass} ${status ? 'text-green-400' : inactiveClass}`} />;
      case 'curtain': return <PanelBottomClose className={`${baseClass} ${status ? 'text-indigo-400' : inactiveClass}`} />;
      case 'vacuum': return <Bot className={`${baseClass} ${status ? 'text-orange-400' : inactiveClass}`} />;
      default: return <Power className={`${baseClass} ${inactiveClass}`} />;
    }
  };

  const handleToggle = (isChecked) => {
    onControl(device.id, isChecked ? 1 : 0, device.value);
  };

  const handleSliderDrag = ([newValue]) => {
    onSliderDrag(device.id, newValue);
  };
  
  const handleSliderCommit = ([newValue]) => {
    let newStatus = device.status;
    if (device.device_type === 'light' || device.device_type === 'curtain') {
      newStatus = newValue > 0 ? 1 : 0;
    }
    onControl(device.id, newStatus, newValue);
  };

  // Class chung cho hiệu ứng kính mờ (Glassmorphism)
  // bg-black/40: Nền đen độ trong suốt 40%
  // backdrop-blur-md: Làm mờ hậu cảnh
  // border-white/10: Viền trắng mờ
  const cardClass = "bg-black/40 backdrop-blur-md border border-white/10 shadow-xl transition-all duration-300 hover:bg-black/50 text-white";
  const labelClass = "text-lg text-white font-medium";
  const subLabelClass = "text-white/70"; // Màu chữ phụ mờ hơn chút
  const switchContainerClass = "flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/5"; // Khối chứa switch

  // Render giao diện tùy theo loại thiết bị
  switch (device.device_type) {
    case 'light':
      const isLightOn = device.value > 0;
      return (
        <Card className={cardClass}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
                {getIcon('light', isLightOn)} Đèn
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className={switchContainerClass}>
              <Label htmlFor={`light-switch-${device.id}`} className={labelClass}>Nguồn điện</Label>
              <Switch 
                id={`light-switch-${device.id}`} 
                checked={isLightOn} 
                onCheckedChange={(isChecked) => {
                  const newValue = isChecked ? 100 : 0;
                  onSliderDrag(device.id, newValue); 
                  onControl(device.id, isChecked ? 1 : 0, newValue);
                }} 
              />
            </div>
            <div className="space-y-3">
              <Label htmlFor={`light-slider-${device.id}`} className={`flex justify-between items-center ${labelClass}`}>
                <span className={subLabelClass}>Độ sáng</span>
                <span className="text-2xl font-bold text-yellow-400">{device.value}%</span>
              </Label>
              <Slider id={`light-slider-${device.id}`} min={0} max={100} step={10} value={[device.value]} onValueChange={handleSliderDrag} onValueCommit={handleSliderCommit} className="py-2" />
            </div>
          </CardContent>
        </Card>
      );

    case 'ac':
      const isAcOn = device.status === 1;
      return (
        <Card className={cardClass}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
                {getIcon('ac', isAcOn)} Điều hòa
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className={switchContainerClass}>
              <Label htmlFor={`ac-switch-${device.id}`} className={labelClass}>Nguồn điện</Label>
              <Switch id={`ac-switch-${device.id}`} checked={isAcOn} onCheckedChange={handleToggle} />
            </div>
            <div className="space-y-3">
              <Label htmlFor={`ac-temp-${device.id}`} className={`flex justify-between items-center ${labelClass}`}>
                <span className={subLabelClass}>Nhiệt độ</span>
                <span className="text-2xl font-bold text-cyan-400">{device.value}°C</span>
              </Label>
              <div className="flex items-center space-x-4">
                <Thermometer size={20} className="text-white/50" />
                <Slider id={`ac-temp-${device.id}`} min={16} max={30} step={1} value={[device.value]} disabled={!isAcOn} onValueChange={handleSliderDrag} onValueCommit={handleSliderCommit} className="py-2" />
              </div>
            </div>
          </CardContent>
        </Card>
      );

    case 'tv':
      const isTvOn = device.status === 1;
      return (
        <Card className={cardClass}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
                {getIcon('tv', isTvOn)} Tivi Thông minh
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className={switchContainerClass}>
              <Label htmlFor={`tv-${device.id}`} className={labelClass}>Trạng thái</Label>
              <Switch id={`tv-${device.id}`} checked={isTvOn} onCheckedChange={handleToggle} />
            </div>
            {/* Thêm chút thông tin giả lập cho đẹp nếu TV bật */}
            {isTvOn && (
                <div className="p-3 bg-white/5 rounded-lg border border-white/5 text-sm text-white/70">
                    Đang phát: <span className="text-green-400 font-medium">Netflix</span>
                </div>
            )}
          </CardContent>
        </Card>
      );

    case 'curtain':
      const isCurtainOpen = device.value > 0;
      return (
        <Card className={cardClass}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
                {getIcon('curtain', isCurtainOpen)} Rèm cửa
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className={switchContainerClass}>
              <Label htmlFor={`curtain-switch-${device.id}`} className={labelClass}>{isCurtainOpen ? 'Đang mở' : 'Đang đóng'}</Label>
              <Switch 
                id={`curtain-switch-${device.id}`} 
                checked={isCurtainOpen} 
                onCheckedChange={(isChecked) => {
                  const newValue = isChecked ? 100 : 0;
                  onSliderDrag(device.id, newValue);
                  onControl(device.id, isChecked ? 1 : 0, newValue);
                }} 
              />
            </div>
            <div className="space-y-3">
              <Label htmlFor={`curtain-pos-${device.id}`} className={`flex justify-between items-center ${labelClass}`}>
                <span className={subLabelClass}>Độ mở</span>
                <span className="text-2xl font-bold text-indigo-400">{device.value}%</span>
              </Label>
              <Slider id={`curtain-pos-${device.id}`} min={0} max={100} step={10} value={[device.value]} onValueChange={handleSliderDrag} onValueCommit={handleSliderCommit} className="py-2" />
            </div>
          </CardContent>
        </Card>
      );

    case 'vacuum':
      const isVacuumOn = device.status === 1;
      return (
        <Card className={cardClass}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
                {getIcon('vacuum', isVacuumOn)} Robot Hút bụi
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className={switchContainerClass}>
              <Label htmlFor={`vacuum-${device.id}`} className={labelClass}>Hoạt động</Label>
              <Switch id={`vacuum-${device.id}`} checked={isVacuumOn} onCheckedChange={handleToggle} />
            </div>
            {isVacuumOn && (
                <div className="flex items-center gap-2 text-sm text-orange-400 animate-pulse">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
                    </span>
                    Đang dọn dẹp...
                </div>
            )}
          </CardContent>
        </Card>
      );

    default:
      return (
        <Card className={cardClass}>
           <CardHeader><CardTitle className="flex items-center text-gray-400"><ShieldAlert className="mr-2" /> Thiết bị lạ</CardTitle></CardHeader>
           <CardContent>Loại: {device.device_type}</CardContent>
        </Card>
      );
  }
};

// --- COMPONENT TRANG CHỦ CHÍNH ---
export default function RoomControl() {
  const [match, params] = useRoute('/room-control/:roomId');
  const roomId = match ? params.roomId : null;
  
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [roomInfo, setRoomInfo] = useState(null);

  const handleControl = (deviceId, newStatus, newValue) => {
    if (socket) {
        socket.emit('controlDevice', { roomId: Number(roomId), deviceId, newStatus, newValue });
    }
  };

  const handleSliderDrag = (deviceId, newValue) => {
    setDevices((currentDevices) =>
      currentDevices.map((device) =>
        device.id === deviceId ? { ...device, value: newValue } : device
      )
    );
  };

  useEffect(() => {
    const fetchRoomInfo = async () => {
        if (!roomId) return;
        try {
            const response = await fetch('/api/rooms');
            if (response.ok) {
                const data = await response.json();
                const currentRoom = data.find(r => r.id == roomId || r.room_number == roomId);
                if (currentRoom) {
                    setRoomInfo(currentRoom);
                }
            }
        } catch (err) {
            console.error("Lỗi lấy thông tin phòng:", err);
        }
    };
    fetchRoomInfo();
  }, [roomId]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setError("Vui lòng đăng nhập để điều khiển phòng.");
      setLoading(false);
      return;
    }

    socket = io('http://127.0.0.1:8080', {
      auth: { token }
    });

    socket.on('connect_error', (err) => {
      console.error("Socket Connect Error:", err);
    });

    if (roomId) {
      socket.emit('joinRoom', Number(roomId));
      
      socket.on('initialDeviceStatus', (initialDevices) => {
        setDevices(initialDevices);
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

      socket.on('authError', (errorMsg) => {
        setError(errorMsg.message || "Lỗi xác thực quyền truy cập.");
        setLoading(false);
      });
    }

    return () => {
      if(socket) socket.disconnect();
      socket.off('initialDeviceStatus');
      socket.off('deviceStatusUpdated');
      socket.off('authError');
      socket.off('connect_error');
    };
  }, [roomId]);

  const getBackgroundImage = () => {
    if (roomInfo && roomInfo.image_url) {
        return roomInfo.image_url.split(',')[0].trim();
    }
    return null;
  };

  const bgImage = getBackgroundImage();

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 text-white">
        <Navbar />
        <div className="flex items-center justify-center h-[80vh]">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mr-2"></div>
            <p>Đang kết nối...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-zinc-950 text-white">
        <Navbar />
        <main className="container mx-auto px-4 py-8 text-center mt-10">
          <ShieldAlert className="mx-auto h-16 w-16 text-red-500 mb-4" />
          <h1 className="text-2xl font-bold text-red-500">Truy cập bị từ chối</h1>
          <p className="text-gray-400 mt-2">{error}</p>
        </main>
      </div>
    );
  }

  return (
    <div 
        className="min-h-screen bg-cover bg-center bg-no-repeat transition-all duration-500"
        style={{ 
            backgroundImage: bgImage ? `url(${bgImage})` : 'none',
            backgroundColor: '#09090b' // fallback color zinc-950
        }}
    >
      {/* Lớp phủ đen mờ giúp nổi bật các khối điều khiển trong suốt */}
      <div className={`min-h-screen w-full ${bgImage ? 'bg-black/50' : 'bg-transparent'}`}>
          
          <Navbar />
          
          <main className="container mx-auto px-4 py-8">
            <div className="mb-8">
                <h1 className="text-4xl font-bold text-white mb-2 drop-shadow-md">
                    Phòng {roomInfo ? roomInfo.room_number : roomId}
                </h1>
                <p className="text-gray-200 text-lg flex items-center gap-2 drop-shadow-sm">
                    {roomInfo ? `${roomInfo.type}` : 'Điều khiển thiết bị'}
                    <span className="inline-block h-1.5 w-1.5 rounded-full bg-green-400 ml-2"></span>
                    <span className="text-sm font-light text-green-400">Online</span>
                </p>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {devices.length > 0 ? (
                devices.map((device) => (
                  <DeviceCard 
                    key={device.id} 
                    device={device} 
                    onControl={handleControl}
                    onSliderDrag={handleSliderDrag}
                  />
                ))
              ) : (
                <div className="col-span-full flex flex-col items-center justify-center mt-20 text-white/50">
                    <Bot className="h-16 w-16 mb-4 opacity-20" />
                    <p>Không tìm thấy thiết bị nào.</p>
                </div>
              )}
            </div>
          </main>
      </div>
    </div>
  );
}