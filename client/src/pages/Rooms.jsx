import { Navbar } from "@/components/Navbar";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Search, Users, Bed, Square, CheckCircle2, MapPin, Star, Image as ImageIcon } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { useState, useEffect } from "react";
import { useLocation } from "wouter";

// =================================================================================
// KHU VỰC IMPORT HÌNH ẢNH CHO 4 PHÒNG (GỐC + A, B, C)
// =================================================================================

// --- Phòng 1 ---
import main1 from "../assets/stock_images/link_anh_1.jpg";
import r1a from "../assets/stock_images/link_anh_1a.jpg";
import r1b from "../assets/stock_images/link_anh_1b.jpg";
import r1c from "../assets/stock_images/link_anh_1c.jpg";

// --- Phòng 2 ---
import main2 from "../assets/stock_images/link_anh_2.jpg";
import r2a from "../assets/stock_images/link_anh_2a.jpg";
import r2b from "../assets/stock_images/link_anh_2b.jpg";
import r2c from "../assets/stock_images/link_anh_2c.jpg";

// --- Phòng 3 ---
import main3 from "../assets/stock_images/link_anh_3.jpg";
import r3a from "../assets/stock_images/link_anh_3a.jpg";
import r3b from "../assets/stock_images/link_anh_3b.jpg";
import r3c from "../assets/stock_images/link_anh_3c.jpg";

// --- Phòng 4 ---
import main4 from "../assets/stock_images/link_anh_4.jpg";
import r4a from "../assets/stock_images/link_anh_4a.jpg";
import r4b from "../assets/stock_images/link_anh_4b.jpg";
import r4c from "../assets/stock_images/link_anh_4c.jpg";

// =================================================================================
// CẤU HÌNH DỮ LIỆU ẢNH (MAPPING)
// =================================================================================

const ROOM_ASSETS = {
  // Cấu hình cho Phòng 1
  1: {
    main: main1,
    gallery: [r1a, r1b, r1c]
  },
  // Cấu hình cho Phòng 2
  2: {
    main: main2,
    gallery: [r2a, r2b, r2c]
  },
  // Cấu hình cho Phòng 3
  3: {
    main: main3,
    gallery: [r3a, r3b, r3c]
  },
  // Cấu hình cho Phòng 4
  4: {
    main: main4,
    gallery: [r4a, r4b, r4c]
  }
};

export default function Rooms() {
  const [, setLocation] = useLocation();
  
  // States
  const [rooms, setRooms] = useState([]);
  const [filteredRooms, setFilteredRooms] = useState([]);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [searchText, setSearchText] = useState("");
  const [filterAvailability, setFilterAvailability] = useState("all");
  const [maxPrice, setMaxPrice] = useState("");
  
  // Modal States
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [showQuickBook, setShowQuickBook] = useState(false);
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  
  // Detail Modal States
  const [selectedDetailRoom, setSelectedDetailRoom] = useState(null);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [activeDetailImage, setActiveDetailImage] = useState(""); 
  const [currentGallery, setCurrentGallery] = useState([]); 

  // --- HÀM LẤY ẢNH ---
  const getRoomImages = (room) => {
    // Lấy ID phòng
    const id = room.id || parseInt(room.room_number);
    
    // Tìm trong bảng cấu hình ROOM_ASSETS
    // Nếu không có (ví dụ phòng 5, 6...), mặc định dùng bộ ảnh của Phòng 1 để không bị lỗi
    const assets = ROOM_ASSETS[id] || ROOM_ASSETS[1];
    
    return assets;
  };

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const response = await fetch("/api/rooms");
        if (response.ok) {
            const data = await response.json();
            setRooms(data);
        }
      } catch (err) { console.error(err); }
    };
    fetchRooms();
  }, []);

  // Logic lọc phòng
  useEffect(() => {
    let result = rooms;
    if (searchText) {
      const s = searchText.toLowerCase();
      result = result.filter(r => `${r.room_number}`.toLowerCase().includes(s) || r.type.toLowerCase().includes(s));
    }
    if (filterAvailability !== 'all') {
      const isAvail = filterAvailability === 'available';
      result = result.filter(r => isAvailable(r) === isAvail);
    }
    if (maxPrice) {
      result = result.filter(r => r.price_per_night <= parseFloat(maxPrice));
    }
    setFilteredRooms(result);
  }, [rooms, searchText, filterAvailability, maxPrice]);

  const isAvailable = (room) => {
    if (typeof room.is_available !== "undefined") return !!room.is_available;
    return room.status !== "occupied" && room.status !== "booked";
  };

  const nightsBetween = (inDate, outDate) => {
    try {
      const diff = Math.ceil((new Date(outDate) - new Date(inDate)) / (1000 * 60 * 60 * 24));
      return diff > 0 ? diff : 1;
    } catch { return 1; }
  };

  const openQuickBook = (room) => {
    setSelectedRoom(room);
    setGuestName(""); setGuestEmail(""); setShowQuickBook(true);
  };

  // KHI ẤN VÀO NÚT "XEM CHI TIẾT"
  const openDetail = (room) => {
    setSelectedDetailRoom(room);
    const assets = getRoomImages(room);
    
    setCurrentGallery(assets.gallery);
    setActiveDetailImage(assets.gallery[0]); 
    setShowDetailDialog(true);
  };

  const submitQuickBook = async () => {
    // 1. Validate cơ bản
    if (!selectedRoom || !checkIn || !checkOut) return alert("Vui lòng chọn đầy đủ ngày nhận/trả phòng.");
    
    // 2. Validate ngày hợp lệ (Ngày đi phải sau ngày đến)
    if (new Date(checkOut) <= new Date(checkIn)) {
        return alert("Ngày trả phòng phải sau ngày nhận phòng ít nhất 1 đêm.");
    }

    const token = localStorage.getItem("token");
    if (!token) { 
        alert("Vui lòng đăng nhập để đặt phòng."); 
        return setLocation("/login"); 
    }
    
    setSubmitting(true);
    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { 
            "Content-Type": "application/json", 
            "Authorization": `Bearer ${token}` 
        },
        body: JSON.stringify({
          roomId: selectedRoom.id,
          checkInDate: checkIn, 
          checkOutDate: checkOut,
          // Lưu ý: Backend nên tính lại giá để an toàn, nhưng gửi lên cũng không sao
          totalPrice: (selectedRoom.price_per_night || 0) * nightsBetween(checkIn, checkOut),
          guestName, 
          guestEmail
        }),
      });

      const data = await response.json();

      // 🛑 CHỐT CHẶN QUAN TRỌNG: Kiểm tra mã lỗi từ Server
      if (!response.ok) {
        // Nếu Server trả về 409 (Trùng phòng) hoặc 400, 500...
        // Throw error để nhảy xuống catch
        throw new Error(data.message || "Đặt phòng thất bại");
      }

      // Nếu chạy đến đây nghĩa là thành công (200/201)
      alert(`✅ Đặt phòng ${selectedRoom.room_number} thành công!`);
      setShowQuickBook(false); 
      setLocation("/my-bookings");

    } catch (error) { 
        // Lỗi sẽ được bắt tại đây
        console.error(error);
        alert("❌ Lỗi: " + error.message); 
    } finally {
        setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-10">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-4xl font-serif font-bold text-foreground mb-8">Khám phá phòng nghỉ</h1>

        {/* --- FILTER BAR --- */}
        <div className="bg-card border rounded-xl p-6 mb-8 shadow-sm">
          <div className="grid md:grid-cols-4 gap-4 items-end">
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-medium">Tìm kiếm</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input className="pl-9" placeholder="Số phòng, hạng phòng..." value={searchText} onChange={(e) => setSearchText(e.target.value)} />
              </div>
            </div>
            <div className="space-y-2"><label className="text-sm font-medium">Nhận phòng</label><Input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} /></div>
            <div className="space-y-2"><label className="text-sm font-medium">Trả phòng</label><Input type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} /></div>
            <div className="mt-2 flex items-center gap-3 md:col-span-4 border-t pt-4">
              <select className="h-9 rounded-md border bg-background px-3 text-sm md:w-[200px]" value={filterAvailability} onChange={(e) => setFilterAvailability(e.target.value)}>
                <option value="all">Tất cả trạng thái</option>
                <option value="available">Còn trống</option>
                <option value="unavailable">Đã đặt</option>
              </select>
              <Input type="number" placeholder="Giá max ($)" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} className="w-[150px] h-9" />
            </div>
          </div>
        </div>

        {/* --- DANH SÁCH PHÒNG (GRID) --- */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredRooms.map((room) => {
            const assets = getRoomImages(room);
            return (
              <Card key={room.id} className="flex flex-col overflow-hidden hover:shadow-xl transition-all duration-300 group border-border/50">
                <CardHeader className="p-0 relative h-64 cursor-pointer overflow-hidden" onClick={() => openDetail(room)}>
                    <img src={assets.main} alt={room.room_number} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    
                    <div className={`absolute left-4 top-4 px-3 py-1 rounded-full text-xs font-bold shadow-sm flex items-center gap-1 ${isAvailable(room) ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'}`}>
                      {isAvailable(room) ? <CheckCircle2 className="w-3 h-3"/> : null}
                      {isAvailable(room) ? 'CÒN TRỐNG' : 'ĐÃ ĐẶT'}
                    </div>
                </CardHeader>
                <CardContent className="p-6 flex-grow">
                    <div className="flex justify-between items-center mb-3">
                        <Badge variant="outline" className="font-semibold text-xs tracking-wider uppercase bg-muted/50">{room.type}</Badge>
                        <div className="flex items-center text-amber-500 gap-1 text-xs font-medium"><Star className="w-3 h-3 fill-current" /> 4.8</div>
                    </div>
                    <div className="flex justify-between items-start mb-4">
                        <h3 className="text-2xl font-bold hover:text-primary cursor-pointer transition-colors" onClick={() => openDetail(room)}>Phòng {room.room_number}</h3>
                        <span className="text-2xl font-bold text-primary">${room.price_per_night}</span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground pt-4 border-t border-dashed">
                        <div className="flex items-center gap-2"><Users className="w-4 h-4" /> {room.guests}</div>
                        <div className="flex items-center gap-2"><Bed className="w-4 h-4" /> {room.beds}</div>
                        <div className="flex items-center gap-2"><Square className="w-4 h-4" /> {room.size_sqft} ft²</div>
                    </div>
                </CardContent>
                <CardFooter className="grid grid-cols-2 gap-3 p-6 pt-0">
                    <Button variant="secondary" onClick={() => openDetail(room)}>Xem chi tiết</Button>
                    <Button onClick={() => openQuickBook(room)} disabled={!isAvailable(room)}>{isAvailable(room) ? 'Đặt nhanh' : 'Hết phòng'}</Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>

        {/* --- MODAL POPUP THÔNG TIN (GALLERY 3 ẢNH) --- */}
        <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
          <DialogContent className="sm:max-w-[1000px] p-0 overflow-hidden bg-background border-none shadow-2xl block">
            {selectedDetailRoom && (
              <div className="flex flex-col md:flex-row h-[90vh] md:h-[600px]">
                
                {/* CỘT TRÁI: ẢNH (60%) */}
                <div className="w-full md:w-[60%] bg-zinc-950 flex flex-col relative">
                  {/* Ảnh chính to */}
                  <div className="flex-1 relative overflow-hidden bg-black flex items-center justify-center">
                    <img 
                        src={activeDetailImage} 
                        alt="Main View" 
                        className="max-w-full max-h-full object-contain transition-opacity duration-300"
                    />
                  </div>
                  
                  {/* Grid 3 ảnh nhỏ (a, b, c) */}
                  <div className="h-28 bg-zinc-900 p-3 grid grid-cols-3 gap-3 border-t border-white/10 shrink-0">
                    {currentGallery.map((img, idx) => (
                      <div 
                        key={idx} 
                        onClick={() => setActiveDetailImage(img)}
                        className={`cursor-pointer rounded-md overflow-hidden border-2 transition-all ${activeDetailImage === img ? 'border-primary opacity-100' : 'border-transparent opacity-60 hover:opacity-100'}`}
                      >
                        <img 
                            src={img} 
                            className="w-full h-full object-cover" 
                            alt={`Thumb ${idx}`}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* CỘT PHẢI: THÔNG TIN (40%) */}
                <div className="w-full md:w-[40%] flex flex-col bg-background h-full">
                  <ScrollArea className="flex-1 p-6 md:p-8">
                      <div className="mb-6">
                        <div className="flex items-center gap-2 mb-2">
                           <Badge className="bg-primary/10 text-primary border-none">PREMIUM</Badge>
                           <span className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="w-3 h-3"/> View Biển</span>
                        </div>
                        <h2 className="text-3xl font-serif font-bold text-foreground mb-1">Phòng {selectedDetailRoom.room_number}</h2>
                        <div className="flex items-baseline gap-2">
                             <span className="text-2xl font-bold text-primary">${selectedDetailRoom.price_per_night}</span>
                             <span className="text-muted-foreground text-sm">/ đêm</span>
                        </div>
                      </div>

                      <div className="space-y-6">
                        <div className="grid grid-cols-2 gap-3">
                            <div className="p-3 bg-muted/30 rounded-xl border flex flex-col items-center text-center gap-1">
                                <Users className="w-5 h-5 text-blue-500" />
                                <p className="text-xs text-muted-foreground uppercase font-semibold">Sức chứa</p>
                                <p className="font-bold text-sm">{selectedDetailRoom.guests} Người</p>
                            </div>
                            <div className="p-3 bg-muted/30 rounded-xl border flex flex-col items-center text-center gap-1">
                                <Square className="w-5 h-5 text-emerald-500" />
                                <p className="text-xs text-muted-foreground uppercase font-semibold">Diện tích</p>
                                <p className="font-bold text-sm">{selectedDetailRoom.size_sqft} m²</p>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <h3 className="font-bold text-sm uppercase text-muted-foreground">Tiện nghi</h3>
                            <div className="flex flex-wrap gap-2">
                               {['Wifi', 'TV 4K', 'Minibar', 'Bồn tắm'].map((item, i) => (
                                   <Badge key={i} variant="secondary" className="font-normal text-xs px-2 py-1"><CheckCircle2 className="w-3 h-3 mr-1 text-primary"/>{item}</Badge>
                               ))}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <h3 className="font-bold text-sm uppercase text-muted-foreground">Mô tả</h3>
                            <p className="text-sm text-muted-foreground leading-relaxed">
                                {selectedDetailRoom.description || 'Không gian nghỉ dưỡng sang trọng, đầy đủ tiện nghi hiện đại.'}
                            </p>
                        </div>
                      </div>
                  </ScrollArea>

                  <div className="p-4 md:p-6 border-t bg-muted/10 flex gap-3 shrink-0">
                    <Button variant="outline" className="flex-1" onClick={() => setShowDetailDialog(false)}>Đóng</Button>
                    <Button className="flex-[2]" onClick={() => { setShowDetailDialog(false); setSelectedRoom(selectedDetailRoom); setShowQuickBook(true); }} disabled={!isAvailable(selectedDetailRoom)}>
                      {isAvailable(selectedDetailRoom) ? 'Đặt ngay' : 'Hết phòng'}
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* --- MODAL ĐẶT PHÒNG NHANH --- */}
        <Dialog open={showQuickBook} onOpenChange={setShowQuickBook}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Đặt phòng {selectedRoom?.room_number}</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><label className="text-sm font-medium">Từ ngày</label><Input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} /></div>
                <div className="space-y-2"><label className="text-sm font-medium">Đến ngày</label><Input type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} /></div>
              </div>
              <div className="bg-muted p-4 rounded-lg text-sm border">
                 <div className="flex justify-between font-bold text-lg text-primary"><span>Tổng tiền:</span><span>${selectedRoom ? ((selectedRoom.price_per_night || 0) * nightsBetween(checkIn, checkOut)).toLocaleString() : 0}</span></div>
              </div>
              <div className="space-y-2"><Input placeholder="Họ tên" value={guestName} onChange={(e) => setGuestName(e.target.value)} /><Input placeholder="Email" value={guestEmail} onChange={(e) => setGuestEmail(e.target.value)} /></div>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setShowQuickBook(false)}>Hủy</Button>
              <Button onClick={submitQuickBook} disabled={submitting}>Xác nhận</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}