import { DeviceControl } from "../DeviceControl";

export default function DeviceControlExample() {
  const device = {
    id: 1,
    deviceType: "ac",
    status: "on",
    temperature: 22
  };

  const handleToggle = (id, status) => {
    console.log("Device toggled:", id, status);
  };

  const handleTempChange = (id, temp) => {
    console.log("Temperature changed:", id, temp);
  };

  return (
    <div className="p-4 max-w-sm">
      <DeviceControl 
        device={device} 
        onToggle={handleToggle}
        onTempChange={handleTempChange}
      />
    </div>
  );
}
