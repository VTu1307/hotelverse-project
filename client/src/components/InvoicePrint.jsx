import React from "react";
import { format } from "date-fns";

export const InvoicePrint = React.forwardRef(({ booking }, ref) => {
  // Kiểm tra nếu không có dữ liệu booking
  if (!booking) {
    console.error("Không có dữ liệu booking để in.");
    return <div ref={ref} className="hidden"></div>;
  }

  return (
    <div ref={ref} className="bg-white text-black font-sans p-10 print:p-0">
      <style type="text/css" media="print">
        {`
          @page { size: A4; margin: 10mm; }
          html, body { background-color: white; -webkit-print-color-adjust: exact; }
        `}
      </style>

      <div className="max-w-[210mm] mx-auto border border-gray-300 rounded-lg p-8 flex gap-8 shadow-none print:border-0 print:shadow-none">
        {/* CỘT TRÁI: THÔNG TIN HÓA ĐƠN */}
        <div className="flex-1 flex flex-col justify-between min-h-[800px]">
          <div>
            {/* Header */}
            <div className="border-b-2 border-gray-100 pb-6 mb-8">
              <div className="flex items-center gap-4 mb-4">
                <img
                  src={booking.hotel_logo || "/default-logo.png"}
                  alt="Hotel Logo"
                  className="h-16 w-16 object-contain rounded-full border border-gray-200"
                />
                <div>
                  <h1 className="text-3xl font-bold uppercase text-gray-800 tracking-tight">
                    VTuu Hotel
                  </h1>
                  <p className="text-sm text-gray-500">Luxury Accommodation</p>
                </div>
              </div>
              <div className="flex justify-between items-end">
                <h2 className="text-xl font-bold text-gray-600 uppercase tracking-widest">
                  Hóa đơn thanh toán
                </h2>
                <div className="text-right">
                  <p className="text-sm text-gray-400">Mã đặt phòng</p>
                  <p className="font-mono font-bold text-lg">#{booking.id}</p>
                </div>
              </div>
            </div>

            {/* Thông tin khách hàng */}
            <div className="space-y-6 text-base text-gray-700">
              <div className="flex justify-between border-b border-dashed border-gray-100 pb-2">
                <span className="font-semibold text-gray-500">Khách hàng</span>
                <span className="font-bold text-lg">{booking.guest_name}</span>
              </div>
              <div className="flex justify-between border-b border-dashed border-gray-100 pb-2">
                <span className="font-semibold text-gray-500">Phòng</span>
                <div className="text-right">
                  <span className="block font-bold">P.{booking.room_number}</span>
                  <span className="text-sm text-gray-400 capitalize">{booking.type}</span>
                </div>
              </div>

              {/* Ngày check-in và check-out */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 p-3 rounded border border-gray-100 print:border-gray-300">
                  <span className="block text-xs text-gray-400 uppercase">Check-in</span>
                  <span className="font-semibold">
                    {format(new Date(booking.check_in_date), "dd/MM/yyyy")}
                  </span>
                </div>
                <div className="bg-gray-50 p-3 rounded border border-gray-100 print:border-gray-300">
                  <span className="block text-xs text-gray-400 uppercase">Check-out</span>
                  <span className="font-semibold">
                    {format(new Date(booking.check_out_date), "dd/MM/yyyy")}
                  </span>
                </div>
              </div>

              {/* Tổng tiền */}
              <div className="mt-10 pt-6 border-t-2 border-gray-900">
                <div className="flex justify-between items-center">
                  <span className="text-xl font-bold">TỔNG CỘNG</span>
                  <span className="text-3xl font-bold text-blue-600">
                    {new Intl.NumberFormat("vi-VN", {
                      style: "currency",
                      currency: "VND",
                    }).format(booking.total_price)}
                  </span>
                </div>
                <p className="text-right text-xs text-gray-400 mt-2 italic">
                  (Đã bao gồm thuế và phí)
                </p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-12 pt-6 border-t border-gray-200 flex items-center gap-5">
            <div className="bg-white p-2 border rounded shadow-sm print:border-gray-300">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=BOOKING-${booking.id}`}
                alt="QR Check"
                className="w-24 h-24"
              />
            </div>
            <div className="text-sm text-gray-500">
              <p className="font-bold text-blue-600 mb-1">Cảm ơn quý khách!</p>
              <p>Hẹn gặp lại quý khách.</p>
            </div>
          </div>
        </div>

        {/* CỘT PHẢI: BANNER */}
        <div className="w-40 bg-slate-50 rounded-r-lg border-l border-gray-100 flex items-center justify-center overflow-hidden relative print:bg-white print:border-l">
          <img
            src={booking.hotel_banner || "/default-banner.png"}
            alt="VKU Banner"
            className="h-full w-full object-contain relative z-10 p-2 opacity-90"
          />
        </div>
      </div>
    </div>
  );
});