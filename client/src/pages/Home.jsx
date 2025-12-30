import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { AboutUs } from "@/components/AboutUs";
import { QuickBookForm } from "@/components/QuickBookForm";
import { LocationMap } from "@/components/LocationMap";
import { SocialMediaButtons } from "@/components/SocialMediaButtons";
import { Button } from "@/components/ui/button";
import { Sparkles, Shield, Wifi, ArrowRight } from "lucide-react";

// --- HÌNH ẢNH CẦN THIẾT ---
import conferenceBg from "@/assets/stock_images/conference_room.jpg";
import promo1 from "@/assets/stock_images/promo-1.jpg";
import promo2 from "@/assets/stock_images/promo-2.jpg";
import promo3 from "@/assets/stock_images/promo-3.jpg";
import logo from "@/assets/logo.jpg";

// --- COMPONENT CON CHO CÁC MỤC (đặt ở đây để file gọn gàng) ---

// Component cho thẻ tiện ích
const FeatureCard = ({ icon: Icon, title, description }) => (
  <div className="text-center p-6 bg-card rounded-lg shadow-md hover:shadow-xl hover:-translate-y-2 transition-all duration-300">
    <div className="flex justify-center items-center mb-4">
      <div className="bg-primary/10 p-3 rounded-full">
        <Icon className="h-8 w-8 text-primary" />
      </div>
    </div>
    <h3 className="text-xl font-semibold mb-2">{title}</h3>
    <p className="text-muted-foreground">{description}</p>
  </div>
);

// Component cho khu vực hội nghị
const ConferenceSection = () => (
  <section className="relative h-[60vh] bg-cover bg-center text-white flex items-center justify-center">
    <img src={conferenceBg} alt="Phòng hội nghị" className="absolute inset-0 w-full h-full object-cover" />
    <div className="absolute inset-0 bg-black/60" />
    <div className="relative z-10 text-center p-4">
      <span className="text-sm font-semibold tracking-widest uppercase text-gray-300">SMART TECHNOLOGY</span>
      <h2 className="mt-4 text-4xl md:text-5xl font-serif font-bold">Công nghệ IoT trong mỗi phòng</h2>
      <p className="mt-4 max-w-2xl text-base text-gray-200">Hệ thống điều khiển thông minh tích hợp sẵn giúp bạn quản lý ánh sáng, nhiệt độ, rèm cửa và giải trí chỉ bằng một cú chạm trên điện thoại của mình.</p>
      <Button variant="link" className="mt-6 text-white text-base font-semibold p-0 h-auto hover:no-underline">
        TÌM HIỂU THÊM <ArrowRight className="ml-2 h-4 w-4" />
      </Button>
    </div>
  </section>
);

// Component cho thẻ khuyến mãi
const PromotionCard = ({ image, title, date, description }) => (
  <div className="bg-card rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300 group">
    <div className="overflow-hidden"><img src={image} alt={title} className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500" /></div>
    <div className="p-6 flex flex-col">
      <h3 className="text-xl font-semibold mb-2 grow" style={{ minHeight: '4rem' }}>{title}</h3>
      <p className="text-sm text-muted-foreground mb-4">{date}</p>
      <p className="text-muted-foreground text-sm grow" style={{ minHeight: '6rem' }}>{description}</p>
    </div>
  </div>
);

// Dữ liệu và Component cho khu vực khuyến mãi
const promotions = [
  { image: promo1, title: "Gói Nghỉ Dưỡng Thông Minh - Công nghệ IoT Toàn Diện", date: "01.12.2025", description: "Tận hưởng kỳ nghỉ với công nghệ IoT tối tân. Điều khiển mọi thứ từ điện thoại, từ ánh sáng đến nhiệt độ. Giảm 20% cho đặt phòng liên kết...", },
  { image: promo2, title: "Trải Nghiệm Spa & Wellness Với Những Tiến Bộ Công Nghệ", date: "15.12.2025", description: "Kết hợp thư giãn truyền thống với công nghệ hiện đại. Spa của chúng tôi sử dụng các thiết bị phục hồi cao cấp nhất...", },
  { image: promo3, title: "Hội Nghị & Sự Kiện Doanh Nghiệp Với Đầy Đủ Tiện Nghi Công Nghệ", date: "20.12.2025", description: "Phòng hội nghị được trang bị hệ thống âm thanh, ánh sáng IoT thông minh. Có hỗ trợ video conference và live streaming...", },
];

const PromotionsSection = () => (
  <section className="py-24">
    <div className="container mx-auto">
      <div className="text-center mb-12">
        <span className="text-yellow-600 font-semibold tracking-wider uppercase">SPECIAL OFFERS</span>
        <h2 className="text-4xl font-serif font-bold mt-2">Ưu đãi Tháng 12</h2>
        <p className="text-muted-foreground mt-4 max-w-2xl mx-auto">Khám phá những ưu đãi độc quyền từ Smart Hotel khi bạn đặt phòng trong mùa Noel</p>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">{promotions.map((promo, index) => (<PromotionCard key={index} {...promo} />))}</div>
      <div className="text-center mt-12"><Button variant="link" className="text-yellow-600 font-semibold text-base">XEM THÊM <ArrowRight className="ml-2 h-4 w-4" /></Button></div>
    </div>
  </section>
);

// Component cho logo section
const LogoSection = () => (
  <section className="py-16 bg-slate-50 dark:bg-slate-900">
    <div className="container mx-auto text-center">
      <img src={logo} alt="Smart Hotel Logo" className="h-24 w-24 rounded-lg object-cover mx-auto shadow-lg border-2 border-primary/20 mb-4" />
      <h3 className="text-2xl font-bold text-primary">Smart Hotel - Luxury Accommodation</h3>
      <p className="text-muted-foreground mt-2">Chuyên cung cấp dịch vụ lưu trú hạng sang với công nghệ IoT tiên tiến</p>
    </div>
  </section>
);

// --- COMPONENT TRANG CHỦ CHÍNH ---
export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Social Media Buttons */}
      <SocialMediaButtons />

      {/* --- PHẦN 1: MỞ ĐẦU VỚI SLIDESHOW VÀ FORM ĐẶT PHÒNG --- */}
      <HeroSection />

      {/* --- PHẦN 2: GIỚI THIỆU & ĐẶT PHÒNG NHANH --- */}
      <section className="py-24">
        <div className="container mx-auto grid lg:grid-cols-2 gap-16 items-start">
          <div><AboutUs /></div>
          <div><QuickBookForm /></div>
        </div>
      </section>

      {/* --- PHẦN 3: KHU VỰC HỘI NGHỊ --- */}
      <ConferenceSection />

      {/* --- PHẦN 4: ƯU ĐÃI ĐẶC BIỆT --- */}
      <PromotionsSection />

      {/* --- PHẦN 4.5: LOGO & THƯƠNG HIỆU --- */}
      <LogoSection />

      {/* --- PHẦN 5: CÁC TIỆN ÍCH NỔI BẬT --- */}
      <section className="py-24 bg-muted/30">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-serif font-bold">Trải nghiệm sự khác biệt</h2>
            <p className="text-muted-foreground mt-2 max-w-2xl mx-auto">Chúng tôi kết hợp sự sang trọng với công nghệ thông minh để mang lại cho bạn một kỳ nghỉ không thể nào quên.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard icon={Sparkles} title="Điều khiển Thông minh" description="Dễ dàng điều khiển đèn, rèm cửa, và điều hòa ngay trên điện thoại của bạn." />
            <FeatureCard icon={Shield} title="An ninh 24/7" description="Hệ thống an ninh hiện đại và đội ngũ bảo vệ chuyên nghiệp đảm bảo an toàn tuyệt đối." />
            <FeatureCard icon={Wifi} title="Wi-Fi Tốc độ cao" description="Kết nối internet không gián đoạn cho cả công việc và giải trí trong toàn bộ khuôn viên." />
          </div>
        </div>
      </section>

      {/* --- PHẦN 6: BẢN ĐỒ VỊ TRÍ --- */}
      <LocationMap />
    </div>
  );
}

