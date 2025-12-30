import React, { useState, useEffect } from "react";
import { AdminSidebar } from "@/components/AdminSidebar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Navbar } from "@/components/Navbar";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { format, differenceInDays, isToday, isTomorrow } from "date-fns";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Printer, MessageCircle, Mail, Clock } from "lucide-react";
import QRCode from "react-qr-code";

// Import ảnh
import logo from "@/assets/logo.jpg";
import logoVKU from "@/assets/logoVKU_full.png";

// --- 1. HELPER: Tính toán trạng thái ngày ---
// Hàm này dùng để đổi màu nền Card (Đỏ/Cam)
const getCheckoutInfo = (checkoutDate) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const checkout = new Date(checkoutDate);
  checkout.setHours(0, 0, 0, 0);
  
  const daysLeft = differenceInDays(checkout, today);
  
  return {
    daysLeft,
    isToday: isToday(checkout),
    isTomorrow: isTomorrow(checkout),
    isUrgent: daysLeft <= 1 && daysLeft >= 0,
  };
};

// --- 2. COMPONENT: Countdown Timer (Đếm ngược thời gian thực) ---
const CountdownTimer = ({ checkoutDate }) => {
  const [timeLeft, setTimeLeft] = useState(null);

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date();
      // Giả định giờ checkout là 12:00 trưa ngày trả phòng
      const target = new Date(checkoutDate);
      target.setHours(12, 0, 0, 0); 

      const difference = target.getTime() - now.getTime();

      if (difference <= 0) {
        return { expired: true };
      }

      return {
        expired: false,
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60),
      };
    };

    setTimeLeft(calculateTimeLeft());
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, [checkoutDate]);

  if (!timeLeft) return <span className="text-xs text-muted-foreground">Đang tải...</span>;

  // Hết giờ
  if (timeLeft.expired) {
    return (
      <div className="flex items-center gap-1 px-2 py-1 bg-red-100 rounded-md border border-red-300">
        <Clock className="h-3 w-3 text-red-600" />
        <span className="text-xs font-bold text-red-700">Đã quá giờ trả</span>
      </div>
    );
  }

  // Sắp hết giờ (Còn dưới 1 ngày)
  if (timeLeft.days === 0) {
    return (
      <div className="flex items-center gap-2 px-2 py-1 bg-orange-50 rounded-md border border-orange-200">
        <Clock className="h-4 w-4 text-orange-600 animate-pulse" />
        <div className="flex gap-1 text-xs font-mono font-bold text-orange-700">
           <div className="bg-white px-1 rounded shadow-sm">{String(timeLeft.hours).padStart(2, '0')}</div>
           :
           <div className="bg-white px-1 rounded shadow-sm">{String(timeLeft.minutes).padStart(2, '0')}</div>
           :
           <div className="bg-white px-1 rounded shadow-sm text-red-600">{String(timeLeft.seconds).padStart(2, '0')}</div>
        </div>
      </div>
    );
  }

  // Còn nhiều ngày
  return (
    <div className="flex flex-col items-end">
      <span className="text-xs font-medium text-slate-500">Còn lại:</span>
      <span className="text-xs font-bold text-slate-700 font-mono">
        {timeLeft.days}d {String(timeLeft.hours).padStart(2, '0')}h {String(timeLeft.minutes).padStart(2, '0')}m
      </span>
    </div>
  );
};

// --- 3. COMPONENT: Modal thông tin khách ---
const GuestInfoModal = ({ booking, isOpen, onClose, allBookings, onSendEmail }) => {
  const guestBookings = allBookings.filter(b => b.guest_name === booking?.guest_name) || [];
  const guestUsername = booking?.guest_name || "N/A";
  const guestEmail = booking?.guest_email || "N/A";
  const [emailSubject, setEmailSubject] = useState("");
  const [emailBody, setEmailBody] = useState("");
  const [isSending, setIsSending] = useState(false);

  const handleSendEmail = async () => {
    if (!emailSubject.trim() || !emailBody.trim()) {
      alert("Vui lòng nhập tiêu đề và nội dung email");
      return;
    }
    
    setIsSending(true);
    try {
      await onSendEmail({
        recipientEmail: booking.guest_email,
        guestName: booking.guest_name,
        subject: emailSubject,
        body: emailBody,
      });
      setEmailSubject("");
      setEmailBody("");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Chi tiết khách hàng</DialogTitle>
        </DialogHeader>
        
        {booking && (
          <div className="space-y-4">
            <div className="bg-slate-50 p-4 rounded-lg space-y-3">
              <h3 className="text-lg font-bold">{booking.guest_name}</h3>
              <div className="text-sm space-y-2">
                <p className="text-muted-foreground"><span className="font-medium">User:</span> {guestUsername}</p>
                <p className="text-muted-foreground"><span className="font-medium">Email:</span> {guestEmail}</p>
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-2">Lịch sử đặt phòng ({guestBookings.length})</h4>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {guestBookings.map(b => (
                  <div key={b.id} className="text-sm border-l-2 border-blue-200 pl-3 py-1">
                    <p className="font-medium">Phòng {b.room_number}</p>
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(b.check_in_date), 'dd/MM')} - {format(new Date(b.check_out_date), 'dd/MM/yyyy')}
                    </p>
                    <Badge variant="outline" className="text-xs capitalize mt-1">{b.status}</Badge>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t pt-4 space-y-3">
              <h4 className="font-semibold">Gửi Email</h4>
              <input type="text" value={emailSubject} onChange={(e) => setEmailSubject(e.target.value)} placeholder="Tiêu đề..." className="w-full px-3 py-2 border rounded-md text-sm" />
              <textarea value={emailBody} onChange={(e) => setEmailBody(e.target.value)} placeholder="Nội dung..." rows={3} className="w-full px-3 py-2 border rounded-md text-sm" />
              <Button onClick={handleSendEmail} disabled={isSending} className="w-full gap-2">
                <Mail className="h-4 w-4" /> {isSending ? "Đang gửi..." : "Gửi Email"}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};


// --- 4. COMPONENT: Mẫu Hóa Đơn (Watermark Fixed) ---
const InvoiceTemplate = ({ booking }) => {
  const logoSrc = logo || "https://placehold.co/100x100?text=Hotel";
  const logoVKUSrc = logoVKU || "https://placehold.co/200x100?text=VKU";

  if (!booking) return null;

  const checkIn = new Date(booking.check_in_date);
  const checkOut = new Date(booking.check_out_date);
  checkIn.setHours(0,0,0,0);
  checkOut.setHours(0,0,0,0);
  const nights = Math.max(1, Math.round((checkOut - checkIn) / (1000 * 60 * 60 * 24)));

  return (
    <div className="bg-white text-slate-800 font-sans w-full h-full p-0" id="invoice-content">
      {/* Khung A4 */}
      <div className="max-w-[210mm] mx-auto min-h-[297mm] relative p-10 shadow-none print:shadow-none print:w-full bg-white overflow-hidden flex flex-col">
        
        {/* === 1. ẢNH NỀN CHÌM (WATERMARK) - Đã sửa vị trí === */}
        <div className="absolute inset-0 flex items-center justify-center z-0 pointer-events-none pb-40">
            {/* pb-40: Thêm padding dưới để đẩy tâm ảnh lên cao hơn, tránh bị che chữ U */}
            <img 
                src={logoVKUSrc} 
                alt="Watermark" 
                className="w-[80%] opacity-[0.1] object-contain" 
            />
        </div>

        {/* === 2. NỘI DUNG CHÍNH === */}
        <div className="relative z-10 flex flex-col justify-between flex-grow">
            
            {/* --- TOP SECTION --- */}
            <div>
                {/* HEADER */}
                <div className="flex justify-between items-start border-b-2 border-slate-800 pb-6">
                  <div className="flex items-center gap-4">
                    <img src={logoSrc} alt="Logo" className="h-20 w-20 object-contain" />
                    <div>
                      <h1 className="text-2xl font-bold uppercase tracking-widest text-slate-900">VTuu Hotel</h1>
                      <p className="text-sm text-slate-500 uppercase tracking-wide">Luxury Accommodation</p>
                      <div className="mt-2 text-xs text-slate-400">
                        <p>470 Đường Trần Đại Nghĩa, Đà Nẵng</p>
                        <p>(+84) 76 256 1509</p>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <h2 className="text-4xl font-light text-slate-300 uppercase">Invoice</h2>
                    <p className="font-mono font-bold text-lg text-slate-700 mt-1">#{booking.id}</p>
                    <p className="text-sm text-slate-500">Ngày: {format(new Date(), 'dd/MM/yyyy')}</p>
                  </div>
                </div>

                {/* INFO BLOCKS */}
                <div className="grid grid-cols-2 gap-12 mt-8">
                  {/* Bill To */}
                  <div>
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Khách hàng (Bill To)</h3>
                    {/* Thêm nền trắng mờ để chữ luôn rõ dù đè lên logo */}
                    <div className="bg-white/60 p-4 rounded-lg border border-slate-100 h-full backdrop-blur-[1px]">
                      <p className="text-xl font-bold text-slate-800">{booking.guest_name}</p>
                      <p className="text-sm text-slate-600 mt-1">{booking.guest_email}</p>
                    </div>
                  </div>

                  {/* Stay Details */}
                  <div>
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Chi tiết lưu trú</h3>
                    <div className="grid grid-cols-2 gap-y-4 gap-x-2">
                       <div>
                          <p className="text-[10px] text-slate-400 uppercase">Check-in</p>
                          <p className="font-semibold text-slate-700">{format(new Date(booking.check_in_date), 'dd/MM/yyyy')}</p>
                       </div>
                       <div>
                          <p className="text-[10px] text-slate-400 uppercase">Check-out</p>
                          <p className="font-semibold text-slate-700">{format(new Date(booking.check_out_date), 'dd/MM/yyyy')}</p>
                       </div>
                       <div className="col-span-2 pt-2 border-t border-slate-100">
                          <p className="text-[10px] text-slate-400 uppercase">Phòng</p>
                          <p className="font-bold text-slate-800 text-lg">P.{booking.room_number} <span className="text-sm font-normal text-slate-500">({booking.type})</span></p>
                       </div>
                    </div>
                  </div>
                </div>

                {/* TABLE */}
                <div className="mt-10">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b-2 border-slate-800">
                        <th className="py-3 text-xs font-bold text-slate-500 uppercase tracking-wider w-[50%]">Dịch vụ</th>
                        <th className="py-3 text-xs font-bold text-slate-500 uppercase tracking-wider text-center w-[20%]">Số lượng</th>
                        <th className="py-3 text-xs font-bold text-slate-500 uppercase tracking-wider text-right w-[30%]">Thành tiền</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-slate-100">
                        <td className="py-4 pr-4">
                          <p className="font-bold text-slate-700">Chi phí thuê phòng</p>
                          <p className="text-xs text-slate-400 mt-1">Thời gian lưu trú: {nights} đêm</p>
                        </td>
                        <td className="py-4 text-center text-slate-600 font-medium">{nights}</td>
                        <td className="py-4 text-right font-bold text-slate-700">
                          {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(booking.total_price)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* === SECTION GIỮA: QR CODE & TỔNG TIỀN === */}
                <div className="flex justify-between items-start mt-8">
                  
                  {/* [LEFT] QR Code Area */}
                  <div className="flex flex-col gap-3">
                     <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Quét mã tra cứu</p>
                     <div className="flex items-start gap-4">
                        <div className="bg-white p-1 border border-slate-200 rounded inline-block shadow-sm">
                            <QRCode 
                              // ✅ CẬP NHẬT LINK GOOGLE DRIVE Ở ĐÂY
                              value="https://drive.google.com/file/d/1-e4vKLvZYWLjtFh2acy_KlMk5dPBs6cx/view?usp=drive_link" 
                              size={90}
                              style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                              viewBox={`0 0 256 256`}
                            />
                        </div>
                        <div className="mt-1">
                           <p className="text-sm font-bold text-blue-700">Scan Me!</p>
                           <p className="text-xs text-slate-500 max-w-[120px] leading-tight mt-1">Quét để xác thực hóa đơn điện tử.</p>
                        </div>
                     </div>
                  </div>

                  {/* [RIGHT] Total Calculation Block */}
                  <div className="w-5/12">
                    {/* Đã giảm opacity nền xuống 50/40 để nhìn xuyên thấu */}
                    <div className="bg-blue-50/40 p-6 rounded-lg border border-blue-100 backdrop-blur-[2px] shadow-sm">
                        <div className="flex justify-between items-center mb-2">
                        <span className="text-sm text-slate-500">Tạm tính</span>
                        <span className="font-medium text-slate-700">
                            {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(booking.total_price)}
                        </span>
                        </div>
                        <div className="flex justify-between items-center mb-4 pb-4 border-b border-blue-200">
                        <span className="text-sm text-slate-500">Thuế (0%)</span>
                        <span className="font-medium text-slate-700">$0.00</span>
                        </div>
                        <div className="flex justify-between items-center">
                        <span className="text-lg font-bold text-slate-800 uppercase">Tổng cộng</span>
                        <span className="text-3xl font-bold text-blue-700">
                            {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(booking.total_price)}
                        </span>
                        </div>
                        <p className="text-right text-[10px] text-slate-400 mt-2 italic">(Đã bao gồm thuế và phí phục vụ)</p>
                    </div>
                  </div>

                </div>
            </div>

            {/* --- BOTTOM SECTION (FOOTER) --- */}
            <div className="mt-8">
               <div className="flex items-end justify-between border-t-2 border-slate-100 pt-6">
                  <div className="text-xs text-slate-400">
                     <p className="font-bold text-slate-600 mb-1">Điều khoản:</p>
                     <p>1. Hóa đơn này có giá trị thanh toán.</p>
                     <p>2. Mọi thắc mắc xin liên hệ quầy lễ tân trong vòng 24h.</p>
                  </div>

                  <div className="flex flex-col items-end opacity-90">
                     <p className="text-[10px] text-slate-400 uppercase tracking-widest mb-1">Powered by</p>
                     <img src={logoVKUSrc} alt="VKU Logo Small" className="h-10 object-contain" />
                  </div>
               </div>
               
               <div className="text-center mt-6 text-[10px] text-slate-300 font-mono">
                  © 2025 VTuu Hotel Management System. Generated by Admin Portal.
               </div>
            </div>
        </div>

      </div>
    </div>
  );
};

// --- 5. COMPONENT CHÍNH: AdminBookings ---
export default function AdminBookings() {
  const { data: bookings = [], isLoading, isError, error } = useQuery({
    queryKey: ["/api/admin/bookings"],
  });

  const [printingBooking, setPrintingBooking] = useState(null);
  const [isReadyToPrint, setIsReadyToPrint] = useState(false);
  const [selectedGuest, setSelectedGuest] = useState(null);
  const [isGuestModalOpen, setIsGuestModalOpen] = useState(false);

  useEffect(() => {
    if (printingBooking && isReadyToPrint) {
      window.print();
      setIsReadyToPrint(false);
      setPrintingBooking(null);
    }
  }, [printingBooking, isReadyToPrint]);

  const onPrintClick = (booking) => {
    setPrintingBooking(booking);
    setTimeout(() => {
      setIsReadyToPrint(true);
    }, 500);
  };

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, newStatus }) => {
      await apiRequest("PUT", `/api/admin/bookings/${id}/status`, { status: newStatus });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/bookings"] });
      alert("Cập nhật thành công!");
    },
    onError: (err) => alert(err.message || "Lỗi"),
  });

  const handleUpdateStatus = (bookingId, newStatus) => {
    if (window.confirm(`Xác nhận đổi trạng thái?`)) {
      updateStatusMutation.mutate({ id: bookingId, newStatus });
    }
  };

  const sendEmailMutation = useMutation({
    mutationFn: async (emailData) => {
      await apiRequest("POST", "/api/admin/send-guest-email", emailData);
    },
    onSuccess: () => {
      alert("✅ Email gửi thành công!");
    },
    onError: (err) => alert("❌ Lỗi: " + (err.message || "Không thể gửi email")),
  });

  const handleSendEmail = (emailData) => {
    sendEmailMutation.mutate(emailData);
  };

  const getStatusVariant = (status) => {
    switch (status) {
      case "checked-in": return "default";
      case "confirmed": return "secondary";
      case "checked-out": return "destructive";
      default: return "outline";
    }
  };

  return (
    <div className="flex min-h-screen bg-background">
      <style>
        {`
          @media print {
            body * { visibility: hidden; }
            #print-area, #print-area * { visibility: visible; }
            #print-area { position: absolute; left: 0; top: 0; width: 100%; height: 100%; z-index: 9999; background: white; }
            @page { margin: 0; size: auto; }
          }
        `}
      </style>

      <AdminSidebar />
      <div className="flex-1 overflow-auto">
        <Navbar />
        <main className="p-6">
          <h1 className="text-3xl font-bold mb-6">Quản lý Đặt phòng</h1>

          {isLoading && <div className="text-center p-10">Đang tải...</div>}
          {isError && <div className="text-red-500 p-4">Lỗi: {error.message}</div>}

          <div className="space-y-4">
            {!isLoading && !isError && bookings.map((booking) => {
                // Sử dụng hàm getCheckoutInfo để tính toán màu nền
                const checkoutInfo = getCheckoutInfo(booking.check_out_date);
                const bgClass = checkoutInfo.isToday ? 'border-red-300 bg-red-50/50' : checkoutInfo.isTomorrow ? 'border-orange-300 bg-orange-50/50' : '';

                return (
                  <Card key={booking.id} className={`hover:shadow-md transition-shadow ${bgClass}`}>
                    <CardContent className="p-6">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="space-y-2 flex-1">
                          <div className="flex items-center gap-3">
                            <button 
                              onClick={() => {
                                setSelectedGuest(booking);
                                setIsGuestModalOpen(true);
                              }}
                              className="text-lg font-semibold hover:text-blue-600 cursor-pointer transition"
                            >
                              {booking.guest_name}
                            </button>
                            <Badge variant={getStatusVariant(booking.status)} className="capitalize">
                              {booking.status}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            Phòng {booking.room_number} • {format(new Date(booking.check_in_date), 'dd/MM/yyyy')} - {format(new Date(booking.check_out_date), 'dd/MM/yyyy')}
                          </p>
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-medium">${booking.total_price}</p>
                            
                            {/* ĐÂY LÀ ĐỒNG HỒ ĐẾM NGƯỢC */}
                            <CountdownTimer checkoutDate={booking.check_out_date} />
                          </div>
                        </div>

                        <div className="flex gap-2 flex-wrap">
                          <Button size="sm" variant="outline" className="gap-2 text-blue-600 border-blue-200" onClick={() => onPrintClick(booking)}>
                            <Printer className="h-4 w-4" /> In HĐ
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleUpdateStatus(booking.id, "confirmed")} disabled={booking.status === 'confirmed'}>Xác nhận</Button>
                          <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => handleUpdateStatus(booking.id, "checked-in")} disabled={booking.status === 'checked-in'}>Check In</Button>
                          <Button size="sm" variant="destructive" onClick={() => handleUpdateStatus(booking.id, "checked-out")} disabled={booking.status === 'checked-out'}>Check Out</Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
            })}
          </div>

          <GuestInfoModal 
            booking={selectedGuest} 
            isOpen={isGuestModalOpen} 
            onClose={() => setIsGuestModalOpen(false)}
            allBookings={bookings}
            onSendEmail={handleSendEmail}
          />
        </main>
      </div>

      <div id="print-area" className={printingBooking ? "block" : "hidden"}>
        {printingBooking && <InvoiceTemplate booking={printingBooking} />}
      </div>
    </div>
  );
}