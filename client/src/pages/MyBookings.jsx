import { Navbar } from "@/components/Navbar";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge"; // Import Badge để hiển thị trạng thái đẹp hơn
import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { format } from "date-fns"; // Thư viện để định dạng ngày tháng

export default function MyBookings() {
  const [, setLocation] = useLocation();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBookings = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        setLocation("/login");
        return;
      }

      try {
        const response = await fetch("/api/my-bookings", {
          headers: {
            "Authorization": `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || "Không thể tải lịch sử đặt phòng.");
        }
        
        const data = await response.json();
        setBookings(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [setLocation]);

  const getStatusVariant = (status) => {
    switch (status) {
      case 'checked-in':
        return 'default'; // Màu xanh (primary)
      case 'confirmed':
        return 'secondary'; // Màu xám
      case 'checked-out':
        return 'destructive'; // Màu đỏ
      default:
        return 'outline';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-8 text-center">Đang tải...</div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">Lịch sử đặt phòng</h1>
        {error && <p className="text-red-500 text-center">{error}</p>}
        
        {bookings.length === 0 && !error ? (
          <p className="text-center text-muted-foreground">Bạn chưa có đơn đặt phòng nào.</p>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => {
              
              // --- LOGIC BẢO MẬT: KIỂM TRA TRẠNG THÁI VÀ THỜI GIAN ---
              const today = new Date();
              const checkIn = new Date(booking.check_in_date);
              const checkOut = new Date(booking.check_out_date);
              
              // Bỏ qua phần giờ, chỉ so sánh ngày
              today.setHours(0, 0, 0, 0);
              checkIn.setHours(0, 0, 0, 0);
              checkOut.setHours(0, 0, 0, 0);

              const isCheckedIn = booking.status === 'checked-in';
              const isDuringStay = today >= checkIn && today <= checkOut;
              const canControl = isCheckedIn && isDuringStay; // Phải ĐANG Ở thì mới được điều khiển

              // Xác định thông báo cho nút bị vô hiệu hóa
              let disabledText = "Không thể điều khiển";
              if (booking.status === 'confirmed' && today < checkIn) {
                disabledText = "Chưa đến ngày check-in";
              } else if (booking.status === 'checked-out' || today > checkOut) {
                disabledText = "Đã check-out";
              } else if (booking.status === 'checked-in' && !isDuringStay) {
                disabledText = "Đã quá hạn check-out";
              }
              // --- KẾT THÚC LOGIC BẢO MẬT ---

              return (
                <Card key={booking.id}>
                  <div className="grid grid-cols-1 md:grid-cols-3">
                    <div className="md:col-span-1">
                      <img 
                        src={booking.image_url} 
                        alt={`Phòng ${booking.type}`} 
                        className="w-full h-full object-cover rounded-t-lg md:rounded-l-lg md:rounded-t-none"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <CardHeader>
                        <div className="flex justify-between items-center">
                          <h2 className="text-xl font-semibold">Phòng {booking.room_number}</h2>
                          <span className="text-lg font-bold text-primary">${booking.total_price}</span>
                        </div>
                        <p className="text-sm text-muted-foreground capitalize">{booking.type}</p>
                      </CardHeader>
                      <CardContent>
                        <div className="flex flex-col space-y-2 text-sm">
                          <p><strong>Ngày nhận phòng:</strong> {format(new Date(booking.check_in_date), 'dd/MM/yyyy')}</p>
                          <p><strong>Ngày trả phòng:</strong> {format(new Date(booking.check_out_date), 'dd/MM/yyyy')}</p>
                          <p className="flex items-center">
                            <strong>Trạng thái:</strong>&nbsp;
                            <Badge variant={getStatusVariant(booking.status)} className="capitalize">
                              {booking.status.replace('-', ' ')}
                            </Badge>
                          </p>
                        </div>
                        
                        {/* --- SỬA LỖI: HIỂN THỊ NÚT CÓ ĐIỀU KIỆN --- */}
                        {canControl ? (
                          <Link href={`/room-control/${booking.room_id}`}>
                            <Button className="mt-4">
                              Xem chi tiết & Điều khiển
                            </Button>
                          </Link>
                        ) : (
                          <Button className="mt-4" variant="outline" disabled>
                            {disabledText}
                          </Button>
                        )}
                        {/* --- KẾT THÚC SỬA LỖI --- */}
                      </CardContent>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}