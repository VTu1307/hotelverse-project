import { Button } from "@/components/ui/button";
import { Check, ArrowRight } from "lucide-react";
import { Link } from "wouter";

// Component con cho từng mục tiện ích
const FeatureItem = ({ children }) => (
  <div className="flex items-start gap-3">
    <Check className="h-5 w-5 text-yellow-600 mt-1 flex-shrink-0" />
    <p className="text-muted-foreground">{children}</p>
  </div>
);

export function AboutUs() {
  return (
    <div className="space-y-6">
      <span className="text-yellow-600 font-semibold tracking-wider uppercase">
        ABOUT US
      </span>
      <h2 className="text-4xl font-serif font-bold">Về chúng tôi</h2>
      <p className="text-muted-foreground leading-relaxed">
        Smart Hotel là điểm đến lý tưởng cho những ai tìm kiếm sự kết hợp hoàn hảo giữa công nghệ hiện đại và dịch vụ hạng sang. Chúng tôi cung cấp những trải nghiệm lưu trú không thể nào quên với hệ thống IoT tích hợp, cho phép bạn kiểm soát toàn bộ phòng từ điện thoại của mình.
      </p>
      <div className="space-y-4 pt-4 border-t">
        <FeatureItem>
          <strong>Hệ thống IoT thông minh:</strong> Điều khiển đèn, rèm cửa, nhiệt độ và các thiết bị khác dễ dàng.
        </FeatureItem>
        <FeatureItem>
          <strong>Dịch vụ khách hàng 24/7:</strong> Đội ngũ chuyên nghiệp luôn sẵn sàng hỗ trợ bạn bất kỳ lúc nào.
        </FeatureItem>
        <FeatureItem>
          <strong>Các tiện nghi cao cấp:</strong> Spa, quán cà phê, nhà hàng, phòng hội nghị và nhiều hoạt động giải trí khác.
        </FeatureItem>
      </div>
      <Link href="/rooms">
        <Button variant="link" className="p-0 h-auto text-yellow-600 text-base font-semibold">
          XEM THÊM <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </Link>
    </div>
  );
}