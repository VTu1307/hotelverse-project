import { Calendar, MapPin, CreditCard } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function BookingCard({ booking, onControl }) {
  const getStatusColor = (status) => {
    switch (status) {
      case "checked-in":
        return "bg-chart-3 text-white";
      case "confirmed":
        return "bg-chart-1 text-white";
      case "pending":
        return "bg-chart-4 text-white";
      default:
        return "bg-secondary text-secondary-foreground";
    }
  };

  const canControlRoom = booking.status === "checked-in";

  return (
    <Card className="hover-elevate transition-all" data-testid={`card-booking-${booking.id}`}>
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start gap-2">
          <CardTitle>Room {booking.roomNumber}</CardTitle>
          <Badge className={getStatusColor(booking.status)} data-testid={`badge-status-${booking.id}`}>
            {booking.status}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        <div className="flex items-center gap-2 text-sm">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <span className="text-muted-foreground">
            {booking.checkIn} - {booking.checkOut}
          </span>
        </div>

        <div className="flex items-center gap-2 text-sm">
          <MapPin className="h-4 w-4 text-muted-foreground" />
          <span className="text-muted-foreground">{booking.roomType}</span>
        </div>

        <div className="flex items-center gap-2 text-sm">
          <CreditCard className="h-4 w-4 text-muted-foreground" />
          <span className="font-semibold">${booking.totalPrice}</span>
        </div>
      </CardContent>

      {canControlRoom && (
        <CardFooter className="pt-0">
          <Button
            className="w-full"
            onClick={() => onControl(booking)}
            data-testid={`button-control-${booking.id}`}
          >
            Control Room Devices
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
