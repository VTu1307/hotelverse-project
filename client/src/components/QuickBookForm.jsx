import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { useLocation } from "wouter";

export function QuickBookForm() {
    const [, setLocation] = useLocation();

    const handleSubmit = (e) => {
        e.preventDefault();
        // Chuyển hướng đến trang phòng để người dùng chọn phòng cụ thể
        setLocation("/rooms");
    }

  return (
    <div className="space-y-8">
      <Card className="shadow-2xl">
        <CardContent className="p-8">
          <h3 className="text-2xl font-semibold mb-6 text-center">Trải nghiệm công nghệ khác biệt</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="fullName">Họ và tên</Label>
              <Input id="fullName" placeholder="Họ và tên" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Số điện thoại</Label>
              <Input id="phone" placeholder="Số điện thoại" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="check-in">Ngày nhận phòng</Label>
              <Input id="check-in" type="date" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="check-out">Ngày trả phòng</Label>
              <Input id="check-out" type="date" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="adults">Người lớn</Label>
              <Input id="adults" type="number" defaultValue="1" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="children">Trẻ em</Label>
              <Input id="children" type="number" defaultValue="0" />
            </div>
            <Button type="submit" className="col-span-2 h-14 bg-yellow-600 hover:bg-yellow-700 text-white font-bold text-lg">
              ĐẶT PHÒNG NGAY
            </Button>
          </form>
        </CardContent>
      </Card>
      
      <div className="text-center italic text-muted-foreground relative px-8">
        <span className="absolute top-0 left-0 text-6xl text-yellow-600 opacity-20 font-serif">“</span>
        <p>
        Tiên phong trong xu hướng nghỉ dưỡng 4.0 tại Đà Nẵng, VTuu Hotel tự hào mang đến sự giao thoa hoàn hảo giữa kiến trúc sang trọng và công nghệ IoT hiện đại. Với hệ thống điều khiển phòng thông minh 'một chạm', chúng tôi cam kết mang lại trải nghiệm tiện nghi, đẳng cấp và cá nhân hóa tối đa cho mọi du khách
        </p>
        <span className="absolute bottom-0 right-0 text-6xl text-yellow-600 opacity-20 font-serif">”</span>
        <p className="mt-4 font-semibold text-sm text-foreground">- Giám đốc kinh doanh</p>
      </div>
    </div>
  );
}