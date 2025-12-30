import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Star } from "lucide-react";
import { useLocation } from "wouter";

// ✨ Import các hình ảnh nền của bạn
import heroBg1 from "@/assets/stock_images/hero-1.jpg";
import heroBg2 from "@/assets/stock_images/hero-2.jpg";
import heroBg3 from "@/assets/stock_images/hero-3.jpg";

const slides = [heroBg1, heroBg2, heroBg3];

export function HeroSection() {
  const [, setLocation] = useLocation();
  const [currentSlide, setCurrentSlide] = useState(0);
  
  // Các state cho form đặt phòng
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);

  // Logic tự động chuyển slide mỗi 5 giây
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  // Khi người dùng bấm nút "ĐẶT PHÒNG NGAY", chuyển đến trang phòng
  const handleSearch = (e) => {
    e.preventDefault();
    // Trong tương lai, bạn có thể truyền các giá trị ngày và số khách qua URL
    // Ví dụ: setLocation(`/rooms?checkIn=${checkIn}&checkOut=${checkOut}`);
    setLocation("/rooms");
  };

  return (
    <>
      {/* --- PHẦN 1: SLIDESHOW ẢNH NỀN --- */}
      <div className="relative h-[75vh] w-full overflow-hidden">
        {/* Lớp chứa các ảnh nền */}
        {slides.map((slide, index) => (
          <div
            key={index}
            className="absolute top-0 left-0 w-full h-full bg-cover bg-center transition-opacity duration-1000"
            style={{ 
              backgroundImage: `url(${slide})`,
              opacity: index === currentSlide ? 1 : 0,
            }}
          />
        ))}
        {/* Lớp phủ màu đen mờ */}
        <div className="absolute inset-0 bg-black/50" />
        
        {/* Lớp chứa nội dung text */}
        <div className="relative z-10 flex flex-col items-center justify-center h-full text-center text-white p-4">
          <h1 className="text-4xl md:text-6xl font-serif font-bold tracking-tight">
            Smart Hotel - Luxury Accommodation
          </h1>
          <div className="flex my-4">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="h-5 w-5 text-yellow-400 fill-yellow-400" />
            ))}
          </div>
          <p className="text-lg md:text-2xl font-light mb-4">
            Công nghệ IoT gặp gỡ sự sang trọng
          </p>
          <p className="max-w-2xl text-base text-gray-300">
            Trải nghiệm sự kết hợp hoàn hảo giữa công nghệ thông minh và dịch vụ hạng sang. Mỗi phòng được trang bị hệ thống IoT hiện đại, cho phép bạn điều khiển mọi thứ chỉ bằng một chạm.
          </p>
        </div>
      </div>

      {/* --- PHẦN 2: FORM ĐẶT PHÒNG --- */}
      <div className="relative z-20 -mt-20 md:-mt-16">
        <div className="container mx-auto px-4">
          <div className="bg-card text-card-foreground p-6 md:p-8 rounded-lg shadow-2xl max-w-4xl mx-auto">
            <h3 className="text-xl font-semibold mb-6 text-center">Trải nghiệm công nghệ khác biệt</h3>
            <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-end">
              {/* Cột 1 & 2: Ngày nhận/trả */}
              <div className="grid grid-cols-2 gap-4 md:col-span-2 lg:col-span-1">
                <div className="space-y-2">
                  <Label htmlFor="check-in">Ngày nhận phòng</Label>
                  <Input id="check-in" type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="check-out">Ngày trả phòng</Label>
                  <Input id="check-out" type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} />
                </div>
              </div>
              {/* Cột 3 & 4: Số lượng khách */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="adults">Người lớn</Label>
                  <Input id="adults" type="number" min="1" value={adults} onChange={(e) => setAdults(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="children">Trẻ em</Label>
                  <Input id="children" type="number" min="0" value={children} onChange={(e) => setChildren(e.target.value)} />
                </div>
              </div>
              {/* Cột 5: Nút Đặt phòng */}
              <Button type="submit" className="w-full h-14 bg-yellow-600 hover:bg-yellow-700 text-white font-bold text-lg md:col-span-2 lg:col-span-1">
                ĐẶT PHÒNG NGAY
              </Button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}