import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/ThemeProvider";
import Home from "@/pages/Home";
import Rooms from "@/pages/Rooms";
import MyBookings from "@/pages/MyBookings";
import RoomControl from "@/pages/RoomControl";
import AdminDashboard from "@/pages/AdminDashboard";
import AdminRooms from "@/pages/AdminRooms";
import AdminBookings from "@/pages/AdminBookings";
import AdminDevices from "@/pages/AdminDevices";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/rooms" component={Rooms} />
      <Route path="/my-bookings" component={MyBookings} />
      <Route path="/room-control/:bookingId" component={RoomControl} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/rooms" component={AdminRooms} />
      <Route path="/admin/bookings" component={AdminBookings} />
      <Route path="/admin/devices" component={AdminDevices} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
