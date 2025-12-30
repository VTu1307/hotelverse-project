import { MapPin, Phone, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";

// --- ĐÃ CẬP NHẬT: Link nhúng bản đồ mới ---
const mapEmbedUrl = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3835.733292429402!2d108.25065207490803!3d15.975265342431446!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3142108997dc971f%3A0x1295cb3d313469c9!2sVietnam%20-%20Korea%20University%20of%20Information%20and%20Communication%20Technology!5e0!3m2!1sen!2svn!4v1729273891009!5m2!1sen!2svn";

export function LocationMap() {
  return (
    <section className="bg-muted/30 py-24">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-serif font-bold">Vị trí của chúng tôi</h2>
          <p className="text-muted-foreground mt-2 max-w-2xl mx-auto">
            Tọa lạc tại khu đô thị FPT, là một trong những trường đại học công nghệ hàng đầu khu vực.
          </p>
        </div>
        <div className="grid lg:grid-cols-2 gap-8 items-center">
          {/* Cột thông tin */}
          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <MapPin className="h-8 w-8 text-primary mt-1 flex-shrink-0" />
              <div>
                <h3 className="text-lg font-semibold">Địa chỉ</h3>
                {/* --- ĐÃ CẬP NHẬT: Địa chỉ văn bản mới --- */}
                <p className="text-muted-foreground">470 Đ. Trần Đại Nghĩa, Khu đô thị, Ngũ Hành Sơn, Đà Nẵng, Việt Nam</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Phone className="h-8 w-8 text-primary mt-1 flex-shrink-0" />
              <div>
                <h3 className="text-lg font-semibold">Điện thoại</h3>
                <p className="text-muted-foreground">(+84) 76 256 1509</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Mail className="h-8 w-8 text-primary mt-1 flex-shrink-0" />
              <div>
                <h3 className="text-lg font-semibold">Email</h3>
                <p className="text-muted-foreground">tutv.24ite@vku.udn.vn</p>
              </div>
            </div>
            <Button 
              size="lg" 
              className="mt-4 bg-primary hover:bg-primary/90"
              // --- ĐÃ CẬP NHẬT: Nút chỉ đường mới ---
              onClick={() => window.open('https://www.google.com/maps/dir/?api=1&destination=Vietnam+-+Korea+University+of+Information+and+Communication+Technology', '_blank')}
            >
              Chỉ đường
            </Button>
          </div>
          {/* Cột bản đồ */}
          <div className="rounded-lg overflow-hidden shadow-xl h-96">
            <iframe
              src={mapEmbedUrl}
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Vị trí của Smart Hotel"
            ></iframe>
          </div>
        </div>
      </div>
    </section>
  );
}

