import { Lightbulb, Wind, Thermometer, Tv, Blinds, Bot } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { useState } from "react";

export function DeviceControl({ device, onToggle, onValueChange }) {
  const [isOn, setIsOn] = useState(device.status === "on");
  const [value, setValue] = useState(device.temperature || device.brightness || device.position || 50);

  const handleToggle = () => {
    const newStatus = !isOn;
    setIsOn(newStatus);
    onToggle(device.id, newStatus ? "on" : "off");
  };

  const handleValueChange = (newValue) => {
    setValue(newValue[0]);
    if (device.deviceType === "ac") {
      onValueChange?.(device.id, 'temperature', newValue[0]);
    } else if (device.deviceType === "light") {
      onValueChange?.(device.id, 'brightness', newValue[0]);
    } else if (device.deviceType === "curtain") {
      onValueChange?.(device.id, 'position', newValue[0]);
    }
  };

  const getIcon = () => {
    switch (device.deviceType) {
      case "light":
        return <Lightbulb className={`h-6 w-6 ${isOn ? "text-yellow-500" : "text-muted-foreground"}`} />;
      case "ac":
        return <Wind className={`h-6 w-6 ${isOn ? "text-blue-500" : "text-muted-foreground"}`} />;
      case "tv":
        return <Tv className={`h-6 w-6 ${isOn ? "text-purple-500" : "text-muted-foreground"}`} />;
      case "curtain":
        return <Blinds className={`h-6 w-6 ${isOn ? "text-green-500" : "text-muted-foreground"}`} />;
      case "vacuum":
        return <Bot className={`h-6 w-6 ${isOn ? "text-orange-500" : "text-muted-foreground"}`} />;
      default:
        return <Thermometer className="h-6 w-6 text-muted-foreground" />;
    }
  };

  const getDeviceName = () => {
    switch (device.deviceType) {
      case "light": return "Đèn";
      case "ac": return "Điều Hòa";
      case "tv": return "Tivi";
      case "curtain": return "Rèm Cửa";
      case "vacuum": return "Robot Hút Bụi";
      default: return device.deviceType;
    }
  };

  const getValueLabel = () => {
    if (device.deviceType === "ac") {
      return `${value}°C`;
    } else if (device.deviceType === "light") {
      return `${value}%`;
    } else if (device.deviceType === "curtain") {
      return `${value}% ${value === 100 ? "(Mở)" : value === 0 ? "(Đóng)" : ""}`;
    }
    return "";
  };

  const getSliderConfig = () => {
    if (device.deviceType === "ac") {
      return { min: 16, max: 30, step: 1 };
    } else if (device.deviceType === "light") {
      return { min: 0, max: 100, step: 10 };
    } else if (device.deviceType === "curtain") {
      return { min: 0, max: 100, step: 10 };
    }
    return null;
  };

  const sliderConfig = getSliderConfig();

  return (
    <Card className="transition-all" data-testid={`card-device-${device.id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {getIcon()}
            <CardTitle className="text-lg">{getDeviceName()}</CardTitle>
          </div>
          <Switch
            checked={isOn}
            onCheckedChange={handleToggle}
            data-testid={`switch-device-${device.id}`}
          />
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Trạng thái</span>
            <span className={`font-medium ${isOn ? "text-chart-3" : "text-muted-foreground"}`}>
              {isOn ? "Bật" : "Tắt"}
            </span>
          </div>
          
          {sliderConfig && (
            <div className="space-y-2 pt-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  {device.deviceType === "ac" ? "Nhiệt độ" : device.deviceType === "light" ? "Độ sáng" : "Vị trí"}
                </span>
                <span className="font-medium">{getValueLabel()}</span>
              </div>
              <Slider
                value={[value]}
                onValueChange={handleValueChange}
                min={sliderConfig.min}
                max={sliderConfig.max}
                step={sliderConfig.step}
                disabled={!isOn}
                data-testid={`slider-value-${device.id}`}
              />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
