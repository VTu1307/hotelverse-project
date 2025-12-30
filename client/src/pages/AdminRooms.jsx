import { useState, useEffect } from "react";
import { Navbar } from "@/components/Navbar";
import { AdminSidebar } from "@/components/AdminSidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator"; // Import thêm Separator nếu có, hoặc dùng thẻ hr
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Plus, Pencil, Trash2, Search, BedDouble, Users, Ruler, 
  Image as ImageIcon, MoreHorizontal, Filter, Eye, CheckCircle2, Wifi, Tv, Coffee 
} from "lucide-react";
import { 
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";

// Hàm helper lấy màu badge
const getTypeBadgeColor = (type) => {
  switch (type?.toLowerCase()) {
    case 'suite': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300 border-purple-200 dark:border-purple-800';
    case 'deluxe': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 border-blue-200 dark:border-blue-800';
    case 'standard': return 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700';
    case 'double': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300 border-orange-200 dark:border-orange-800';
    default: return 'bg-secondary text-secondary-foreground';
  }
};

export default function AdminRooms() {
  const [, setLocation] = useLocation();
  
  // State cho Modal Thêm/Sửa
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  
  // State mới cho Modal Xem Chi Tiết
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [viewingRoom, setViewingRoom] = useState(null);
  const [activeImage, setActiveImage] = useState(""); // Ảnh đang được chọn để xem to

  const [searchTerm, setSearchTerm] = useState("");

  const [formData, setFormData] = useState({
    room_number: "", type: "", price_per_night: "", image_url: "",
    guests: "", beds: "", size_sqft: "",
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) setLocation("/login");
  }, [setLocation]);

  const { data: rooms = [], isLoading } = useQuery({
    queryKey: ["/api/rooms"],
  });

  const filteredRooms = rooms.filter(room => 
    room.room_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
    room.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const saveRoomMutation = useMutation({
    mutationFn: async (data) => {
      const method = editingRoom ? "PUT" : "POST";
      const url = editingRoom ? `/api/admin/rooms/${editingRoom.id}` : "/api/admin/rooms";
      await apiRequest(method, url, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/rooms"] });
      setIsModalOpen(false);
    },
    onError: (err) => alert(err.message),
  });

  const deleteRoomMutation = useMutation({
    mutationFn: async (roomId) => {
      await apiRequest("DELETE", `/api/admin/rooms/${roomId}`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/rooms"] }),
    onError: (err) => alert(err.message),
  });

  const handleAddClick = () => {
    setEditingRoom(null);
    setFormData({ room_number: "", type: "", price_per_night: "", image_url: "", guests: "", beds: "", size_sqft: "" });
    setIsModalOpen(true);
  };

  const handleEditClick = (room) => {
    setEditingRoom(room);
    setFormData({ ...room });
    setIsModalOpen(true);
  };

  // Hàm xử lý khi bấm nút Xem
  const handleViewClick = (room) => {
    setViewingRoom(room);
    // Nếu image_url chứa nhiều ảnh cách nhau dấu phẩy, lấy ảnh đầu tiên làm mặc định
    const firstImage = room.image_url ? room.image_url.split(',')[0].trim() : "";
    setActiveImage(firstImage);
    setIsViewModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    saveRoomMutation.mutate({
      ...formData,
      price_per_night: Number(formData.price_per_night),
      guests: Number(formData.guests),
      beds: Number(formData.beds),
      size_sqft: Number(formData.size_sqft),
    });
  };

  // Helper để tách chuỗi ảnh thành mảng
  const getRoomImages = (urlStr) => {
    if (!urlStr) return [];
    return urlStr.split(',').map(url => url.trim());
  };

  return (
    <div className="flex min-h-screen bg-muted/40">
      <AdminSidebar />
      
      <div className="flex-1 overflow-auto">
        <Navbar />
        
        <main className="p-8 max-w-7xl mx-auto space-y-8">
          {/* Header Section */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground">Quản lý Phòng</h1>
              <p className="text-muted-foreground mt-1">Danh sách và trạng thái các phòng nghỉ trong hệ thống.</p>
            </div>
            <Button onClick={handleAddClick} className="shadow-sm">
              <Plus className="mr-2 h-4 w-4" /> Thêm phòng mới
            </Button>
          </div>

          {/* Filter Bar */}
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-card p-4 rounded-lg border shadow-sm">
            <div className="relative w-full sm:w-96">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Tìm kiếm theo số phòng, loại..."
                className="pl-9 bg-background" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Filter className="h-4 w-4" />
              <span>Hiển thị <strong>{filteredRooms.length}</strong> kết quả</span>
            </div>
          </div>

          {/* Table */}
          <Card className="shadow-sm overflow-hidden">
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead className="w-[100px]">Ảnh</TableHead>
                    <TableHead>Thông tin Phòng</TableHead>
                    <TableHead>Sức chứa</TableHead>
                    <TableHead>Diện tích</TableHead>
                    <TableHead>Giá/Đêm</TableHead>
                    <TableHead className="text-right">Thao tác</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow><TableCell colSpan={6} className="h-24 text-center">Đang tải...</TableCell></TableRow>
                  ) : filteredRooms.length === 0 ? (
                    <TableRow><TableCell colSpan={6} className="h-24 text-center text-muted-foreground">Không tìm thấy phòng nào.</TableCell></TableRow>
                  ) : (
                    filteredRooms.map((room) => (
                      <TableRow key={room.id} className="hover:bg-muted/50 transition-colors group">
                        <TableCell>
                          <div className="h-12 w-20 rounded-md bg-muted overflow-hidden border relative cursor-pointer" onClick={() => handleViewClick(room)}>
                            {room.image_url ? (
                              <img src={room.image_url.split(',')[0]} alt={room.room_number} className="h-full w-full object-cover transition-transform group-hover:scale-110" />
                            ) : (
                              <div className="h-full w-full flex items-center justify-center text-muted-foreground"><ImageIcon className="h-6 w-6" /></div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="font-semibold text-foreground text-base hover:underline cursor-pointer" onClick={() => handleViewClick(room)}>
                            P. {room.room_number}
                          </div>
                          <Badge variant="outline" className={`mt-1 font-normal border ${getTypeBadgeColor(room.type)}`}>
                            {room.type}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col gap-1 text-sm text-muted-foreground">
                            <div className="flex items-center gap-2"><Users className="h-3.5 w-3.5" /> {room.guests} Khách</div>
                            <div className="flex items-center gap-2"><BedDouble className="h-3.5 w-3.5" /> {room.beds} Giường</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Ruler className="h-3.5 w-3.5" /> {room.size_sqft} m²
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="font-bold text-primary">${Number(room.price_per_night).toLocaleString()}</div>
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <span className="sr-only">Open menu</span>
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Hành động</DropdownMenuLabel>
                              <DropdownMenuItem onClick={() => handleViewClick(room)}>
                                <Eye className="mr-2 h-4 w-4" /> Xem chi tiết
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleEditClick(room)}>
                                <Pencil className="mr-2 h-4 w-4" /> Chỉnh sửa
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                onClick={() => {
                                  if(confirm("Xóa phòng này sẽ không thể khôi phục?")) deleteRoomMutation.mutate(room.id);
                                }}
                                className="text-destructive focus:text-destructive focus:bg-destructive/10"
                              >
                                <Trash2 className="mr-2 h-4 w-4" /> Xóa phòng
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </main>
      </div>

      {/* --- MODAL FORM (THÊM/SỬA) --- */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>{editingRoom ? 'Cập nhật thông tin' : 'Thêm phòng mới'}</DialogTitle>
            <DialogDescription>Điền đầy đủ thông tin chi tiết của phòng bên dưới. (Nhiều ảnh cách nhau bằng dấu phẩy)</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-2 gap-6 py-4">
              <div className="space-y-2">
                <Label htmlFor="room_number">Số phòng <span className="text-destructive">*</span></Label>
                <Input id="room_number" value={formData.room_number} onChange={(e) => setFormData({...formData, room_number: e.target.value})} required placeholder="VD: 101" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">Loại phòng <span className="text-destructive">*</span></Label>
                <Input id="type" value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value})} required placeholder="VD: Deluxe" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="price_per_night">Giá mỗi đêm ($) <span className="text-destructive">*</span></Label>
                <Input id="price_per_night" type="number" value={formData.price_per_night} onChange={(e) => setFormData({...formData, price_per_night: e.target.value})} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="size_sqft">Diện tích (m²)</Label>
                <Input id="size_sqft" type="number" value={formData.size_sqft} onChange={(e) => setFormData({...formData, size_sqft: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="guests">Số khách tối đa</Label>
                <Input id="guests" type="number" value={formData.guests} onChange={(e) => setFormData({...formData, guests: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="beds">Số giường</Label>
                <Input id="beds" type="number" value={formData.beds} onChange={(e) => setFormData({...formData, beds: e.target.value})} />
              </div>
              <div className="col-span-2 space-y-2">
                <Label htmlFor="image_url">Đường dẫn ảnh (URL)</Label>
                <Input 
                  id="image_url" 
                  value={formData.image_url} 
                  onChange={(e) => setFormData({...formData, image_url: e.target.value})} 
                  placeholder="https://anh1.jpg, https://anh2.jpg" 
                />
                <p className="text-xs text-muted-foreground">Nhập nhiều URL cách nhau bằng dấu phẩy (,)</p>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Hủy bỏ</Button>
              <Button type="submit" disabled={saveRoomMutation.isPending}>
                {saveRoomMutation.isPending ? "Đang lưu..." : "Lưu thay đổi"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* --- MODAL XEM CHI TIẾT (NEW) --- */}
      <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
        <DialogContent className="sm:max-w-[900px] p-0 overflow-hidden">
          {viewingRoom && (
            <div className="flex flex-col md:flex-row h-[80vh] md:h-auto">
              {/* CỘT TRÁI: GALLERY ẢNH */}
              <div className="w-full md:w-1/2 bg-black/5 p-4 flex flex-col gap-4">
                {/* Ảnh chính */}
                <div className="relative aspect-video w-full rounded-lg overflow-hidden border bg-background shadow-sm">
                  {activeImage ? (
                    <img 
                      src={activeImage} 
                      alt="Room Main" 
                      className="w-full h-full object-cover transition-all duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground bg-muted">
                      <ImageIcon className="h-16 w-16 opacity-20" />
                    </div>
                  )}
                  <Badge className="absolute top-2 left-2 bg-black/70 text-white hover:bg-black/70">
                    Phòng {viewingRoom.room_number}
                  </Badge>
                </div>

                {/* Thumbnails List */}
                <ScrollArea className="w-full whitespace-nowrap">
                  <div className="flex gap-2 pb-2">
                    {getRoomImages(viewingRoom.image_url).length > 0 ? (
                      getRoomImages(viewingRoom.image_url).map((img, idx) => (
                        <div 
                          key={idx}
                          onClick={() => setActiveImage(img)}
                          className={`
                            relative h-16 w-24 flex-shrink-0 cursor-pointer rounded-md overflow-hidden border-2 
                            ${activeImage === img ? 'border-primary ring-2 ring-primary/20' : 'border-transparent opacity-70 hover:opacity-100'}
                          `}
                        >
                          <img src={img} alt={`Thumb ${idx}`} className="w-full h-full object-cover" />
                        </div>
                      ))
                    ) : (
                       // Mock thumbnails if no images
                       [1, 2, 3].map((_, idx) => (
                        <div key={idx} className="h-16 w-24 bg-muted rounded-md flex items-center justify-center border text-xs text-muted-foreground">No Img</div>
                       ))
                    )}
                  </div>
                </ScrollArea>
              </div>

              {/* CỘT PHẢI: THÔNG TIN CHI TIẾT */}
              <div className="w-full md:w-1/2 p-6 flex flex-col overflow-y-auto">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-foreground">Phòng {viewingRoom.room_number}</h2>
                    <p className="text-muted-foreground">{viewingRoom.type} Class</p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-primary">${viewingRoom.price_per_night}</div>
                    <span className="text-sm text-muted-foreground">/ đêm</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                    <div className="p-2 rounded-full bg-background shadow-sm"><Users className="h-4 w-4 text-blue-500" /></div>
                    <div>
                      <p className="text-xs text-muted-foreground">Sức chứa</p>
                      <p className="font-medium">{viewingRoom.guests} Người</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                    <div className="p-2 rounded-full bg-background shadow-sm"><BedDouble className="h-4 w-4 text-orange-500" /></div>
                    <div>
                      <p className="text-xs text-muted-foreground">Giường</p>
                      <p className="font-medium">{viewingRoom.beds} Giường đôi</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                    <div className="p-2 rounded-full bg-background shadow-sm"><Ruler className="h-4 w-4 text-green-500" /></div>
                    <div>
                      <p className="text-xs text-muted-foreground">Diện tích</p>
                      <p className="font-medium">{viewingRoom.size_sqft} m²</p>
                    </div>
                  </div>
                   <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                    <div className="p-2 rounded-full bg-background shadow-sm"><CheckCircle2 className="h-4 w-4 text-purple-500" /></div>
                    <div>
                      <p className="text-xs text-muted-foreground">Trạng thái</p>
                      <p className="font-medium text-green-600">Sẵn sàng</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="font-semibold text-foreground">Tiện nghi có sẵn</h3>
                  <div className="flex flex-wrap gap-2">
                    {/* Mock tiện nghi vì DB chưa có trường này */}
                    <Badge variant="secondary" className="gap-1 px-3 py-1"><Wifi className="h-3 w-3" /> Free Wifi</Badge>
                    <Badge variant="secondary" className="gap-1 px-3 py-1"><Tv className="h-3 w-3" /> Smart TV</Badge>
                    <Badge variant="secondary" className="gap-1 px-3 py-1"><Coffee className="h-3 w-3" /> Coffee Maker</Badge>
                    <Badge variant="secondary" className="gap-1 px-3 py-1">Air Conditioner</Badge>
                    <Badge variant="secondary" className="gap-1 px-3 py-1">Mini Bar</Badge>
                  </div>
                </div>

                <div className="mt-auto pt-6 flex justify-end gap-3">
                  <Button variant="outline" onClick={() => setIsViewModalOpen(false)}>Đóng</Button>
                  <Button onClick={() => { setIsViewModalOpen(false); handleEditClick(viewingRoom); }}>
                    <Pencil className="mr-2 h-4 w-4" /> Chỉnh sửa
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}