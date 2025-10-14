import { AdminSidebar } from "@/components/AdminSidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function AdminRooms() {
  // TODO: remove mock functionality
  const rooms = [
    { id: 1, roomNumber: "101", type: "Deluxe", price: 250, status: "available" },
    { id: 2, roomNumber: "102", type: "Deluxe", price: 250, status: "occupied" },
    { id: 3, roomNumber: "205", type: "Suite", price: 450, status: "occupied" },
    { id: 4, roomNumber: "206", type: "Suite", price: 450, status: "available" },
    { id: 5, roomNumber: "302", type: "Standard", price: 150, status: "maintenance" },
    { id: 6, roomNumber: "303", type: "Standard", price: 150, status: "available" }
  ];

  const handleAddRoom = () => {
    console.log("Add new room clicked");
  };

  const handleEditRoom = (room) => {
    console.log("Edit room:", room);
  };

  const handleDeleteRoom = (room) => {
    console.log("Delete room:", room);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "available":
        return "bg-chart-3 text-white";
      case "occupied":
        return "bg-chart-1 text-white";
      case "maintenance":
        return "bg-chart-4 text-white";
      default:
        return "bg-secondary text-secondary-foreground";
    }
  };

  return (
    <div className="flex min-h-screen bg-background">
      <AdminSidebar />

      <div className="flex-1 overflow-auto">
        <header className="border-b bg-background sticky top-0 z-10">
          <div className="flex items-center justify-between p-6">
            <h1 className="text-3xl font-serif font-bold">Room Management</h1>
            <div className="flex items-center gap-4">
              <Button onClick={handleAddRoom} data-testid="button-add-room">
                <Plus className="h-4 w-4 mr-2" />
                Add Room
              </Button>
              <ThemeToggle />
            </div>
          </div>
        </header>

        <main className="p-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {rooms.map((room) => (
              <Card key={room.id} className="hover-elevate" data-testid={`admin-room-${room.id}`}>
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-semibold">Room {room.roomNumber}</h3>
                      <p className="text-sm text-muted-foreground">{room.type}</p>
                    </div>
                    <Badge className={getStatusColor(room.status)}>
                      {room.status}
                    </Badge>
                  </div>

                  <p className="text-2xl font-bold text-primary mb-4">${room.price}/night</p>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleEditRoom(room)}
                      data-testid={`button-edit-${room.id}`}
                    >
                      <Pencil className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 text-destructive hover:text-destructive"
                      onClick={() => handleDeleteRoom(room)}
                      data-testid={`button-delete-${room.id}`}
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      Delete
                    </Button>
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
