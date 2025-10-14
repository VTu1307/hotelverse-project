import { Users, Bed, Maximize } from "lucide-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function RoomCard({ room, onBook }) {
  return (
    <Card className="overflow-hidden hover-elevate transition-all duration-200" data-testid={`card-room-${room.id}`}>
      <div className="relative aspect-[4/3]">
        <img
          src={room.image}
          alt={room.type}
          className="w-full h-full object-cover"
        />
        <Badge className="absolute top-4 right-4 bg-primary text-primary-foreground">
          {room.type}
        </Badge>
      </div>
      
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-xl font-semibold">Room {room.roomNumber}</h3>
          <div className="text-right">
            <div className="text-2xl font-bold text-primary">${room.pricePerNight}</div>
            <div className="text-sm text-muted-foreground">per night</div>
          </div>
        </div>

        <div className="flex gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Users className="h-4 w-4" />
            <span>{room.maxGuests} guests</span>
          </div>
          <div className="flex items-center gap-1">
            <Bed className="h-4 w-4" />
            <span>{room.beds} beds</span>
          </div>
          <div className="flex items-center gap-1">
            <Maximize className="h-4 w-4" />
            <span>{room.size} sqft</span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="p-6 pt-0">
        <Button 
          className="w-full" 
          onClick={() => onBook(room)}
          data-testid={`button-book-${room.id}`}
        >
          Book Now
        </Button>
      </CardFooter>
    </Card>
  );
}
