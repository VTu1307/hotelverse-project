import { Lightbulb, Wind, Thermometer } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { useState } from "react";

export function DeviceControl({ device, onToggle, onTempChange }) {
  const [isOn, setIsOn] = useState(device.status === "on");
  const [temperature, setTemperature] = useState(device.temperature || 22);

  const handleToggle = () => {
    const newStatus = !isOn;
    setIsOn(newStatus);
    onToggle(device.id, newStatus ? "on" : "off");
  };

  const handleTempChange = (value) => {
    setTemperature(value[0]);
    onTempChange?.(device.id, value[0]);
  };

  const getIcon = () => {
    switch (device.deviceType) {
      case "light":
        return <Lightbulb className={`h-6 w-6 ${isOn ? "text-yellow-500" : "text-muted-foreground"}`} />;
      case "ac":
        return <Wind className={`h-6 w-6 ${isOn ? "text-blue-500" : "text-muted-foreground"}`} />;
      default:
        return <Thermometer className="h-6 w-6 text-muted-foreground" />;
    }
  };

  return (
    <Card className="transition-all" data-testid={`card-device-${device.id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {getIcon()}
            <CardTitle className="text-lg capitalize">{device.deviceType}</CardTitle>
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
            <span className="text-muted-foreground">Status</span>
            <span className={`font-medium ${isOn ? "text-chart-3" : "text-muted-foreground"}`}>
              {isOn ? "On" : "Off"}
            </span>
          </div>
          
          {device.deviceType === "ac" && (
            <div className="space-y-2 pt-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Temperature</span>
                <span className="font-medium">{temperature}°C</span>
              </div>
              <Slider
                value={[temperature]}
                onValueChange={handleTempChange}
                min={16}
                max={30}
                step={1}
                disabled={!isOn}
                data-testid={`slider-temp-${device.id}`}
              />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
