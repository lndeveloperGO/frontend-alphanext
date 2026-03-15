import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { selectionEventService, SelectionEvent } from "@/lib/selectionEventService";
import { productService, Product } from "@/lib/productService";
import { useAuthStore } from "@/stores/authStore";
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  isSameMonth, 
  isSameDay, 
  addMonths, 
  subMonths,
  parseISO,
  setMonth,
  setYear,
  getYear,
  getMonth
} from "date-fns";
import { id } from "date-fns/locale";
import { 
  Plus, 
  ChevronLeft, 
  ChevronRight, 
  Calendar as CalendarIcon, 
  Pencil, 
  Trash2, 
  ExternalLink,
  Loader2,
  Trash
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function SelectionCalendar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const isAdmin = location.pathname.startsWith("/admin") || user?.role === "admin";
  const { toast } = useToast();

  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<SelectionEvent[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<SelectionEvent | null>(null);
  const [submitting, setSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    type: "selection",
    start_date: format(new Date(), "yyyy-MM-dd"),
    end_date: format(new Date(), "yyyy-MM-dd"),
    color: "#3b82f6",
    product_ids: [] as number[],
  });

  useEffect(() => {
    loadData();
    if (isAdmin) {
      loadProducts();
    }
  }, [isAdmin]);

  const loadData = async () => {
    try {
      setLoading(true);
      const response = isAdmin 
        ? await selectionEventService.getAdminEvents()
        : await selectionEventService.getAll();
      
      if (response.success) {
        setEvents(response.data);
      }
    } catch (error) {
      toast({
        title: "Gagal memuat data",
        description: error instanceof Error ? error.message : "Terjadi kesalahan",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const loadProducts = async () => {
    try {
      const response = await productService.getProducts();
      setProducts(response);
    } catch (error) {
      console.error("Failed to load products:", error);
    }
  };

  const handlePrevMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const handleNextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const handleToday = () => setCurrentDate(new Date());

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const calendarDays = eachDayOfInterval({
    start: startDate,
    end: endDate,
  });

  const months = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];

  const currentYear = getYear(new Date());
  const years = Array.from({ length: 20 }, (_, i) => currentYear - 5 + i);

  const handleMonthChange = (monthIdx: string) => {
    setCurrentDate(setMonth(currentDate, parseInt(monthIdx)));
  };

  const handleYearChange = (year: string) => {
    setCurrentDate(setYear(currentDate, parseInt(year)));
  };

  const handleAddEvent = (date: Date) => {
    if (!isAdmin) return;
    setFormData({
      title: "",
      description: "",
      type: "selection",
      start_date: format(date, "yyyy-MM-dd"),
      end_date: format(date, "yyyy-MM-dd"),
      color: "#3b82f6",
      product_ids: [],
    });
    setSelectedEvent(null);
    setIsDialogOpen(true);
  };

  const handleEditEvent = (event: SelectionEvent, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAdmin) {
      setSelectedEvent(event);
      setIsDetailOpen(true);
      return;
    }
    setFormData({
      title: event.title,
      description: event.description || "",
      type: event.type,
      start_date: event.start_date,
      end_date: event.end_date,
      color: event.color,
      product_ids: event.products?.map(p => p.id) || [],
    });
    setSelectedEvent(event);
    setIsDialogOpen(true);
  };

  const handleSave = async () => {
    if (!formData.title) {
      toast({ title: "Judul wajib diisi", variant: "destructive" });
      return;
    }

    try {
      setSubmitting(true);
      const data = {
        ...formData,
      };

      const response = selectedEvent 
        ? await selectionEventService.update(selectedEvent.id, data)
        : await selectionEventService.create(data);

      if (response.success) {
        toast({ title: selectedEvent ? "Event diperbarui" : "Event dibuat" });
        setIsDialogOpen(false);
        loadData();
      }
    } catch (error) {
      toast({
        title: "Gagal menyimpan",
        description: error instanceof Error ? error.message : "Terjadi kesalahan",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedEvent) return;
    if (!confirm("Hapus event ini?")) return;

    try {
      setSubmitting(true);
      const response = await selectionEventService.delete(selectedEvent.id);
      if (response.success) {
        toast({ title: "Event dihapus" });
        setIsDialogOpen(false);
        loadData();
      }
    } catch (error) {
      toast({
        title: "Gagal menghapus",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddProduct = (productId: string) => {
    if (productId === "none") return;
    const id = Number(productId);
    if (!formData.product_ids.includes(id)) {
      setFormData({
        ...formData,
        product_ids: [...formData.product_ids, id]
      });
    }
  };

  const handleRemoveProduct = (id: number) => {
    setFormData({
      ...formData,
      product_ids: formData.product_ids.filter(pid => pid !== id)
    });
  };

  return (
    <DashboardLayout type={isAdmin ? "admin" : "user"}>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold font-heading">Kalender Seleksi</h1>
            <p className="text-muted-foreground text-sm">
              Pantau jadwal seleksi {isAdmin ? "dan kelola event" : "dan bahan pembelajaran"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleToday}>Hari Ini</Button>
            <div className="flex items-center gap-1 rounded-md border bg-card p-1">
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handlePrevMonth}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              
              <div className="flex items-center gap-1">
                <Select 
                  value={getMonth(currentDate).toString()} 
                  onValueChange={handleMonthChange}
                >
                  <SelectTrigger className="h-8 border-none bg-transparent hover:bg-muted/50 focus:ring-0 w-[110px] px-2 font-medium">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {months.map((name, idx) => (
                      <SelectItem key={name} value={idx.toString()}>{name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select 
                  value={getYear(currentDate).toString()} 
                  onValueChange={handleYearChange}
                >
                  <SelectTrigger className="h-8 border-none bg-transparent hover:bg-muted/50 focus:ring-0 w-[80px] px-2 font-medium">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {years.map((year) => (
                      <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleNextMonth}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex h-[60vh] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
            {/* Calendar Grid Header */}
            <div className="grid grid-cols-7 border-b bg-muted/30">
              {["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"].map((day) => (
                <div key={day} className="py-2 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar Days */}
            <div className="grid grid-cols-7 grid-rows-5 h-[calc(100vh-280px)] min-h-[500px]">
              {calendarDays.map((day, idx) => {
                const dayEvents = events.filter(event => 
                  isSameDay(parseISO(event.start_date), day) || 
                  (day > parseISO(event.start_date) && day <= parseISO(event.end_date))
                );
                const isCurrentMonth = isSameMonth(day, monthStart);
                const isToday = isSameDay(day, new Date());

                return (
                  <div
                    key={day.toISOString()}
                    onClick={() => isAdmin && handleAddEvent(day)}
                    className={cn(
                      "relative border-r border-b p-2 transition-colors overflow-hidden group/cell",
                      !isCurrentMonth ? "bg-muted/10 text-muted-foreground/50" : "bg-card hover:bg-muted/5",
                      isAdmin && "cursor-pointer"
                    )}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <span className={cn(
                        "text-xs font-medium flex h-6 w-6 items-center justify-center rounded-full",
                        isToday ? "bg-primary text-primary-foreground" : ""
                      )}>
                        {format(day, "d")}
                      </span>
                      {isAdmin && (
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-6 w-6 opacity-0 group-hover/cell:opacity-100 transition-opacity"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAddEvent(day);
                          }}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      )}
                    </div>

                    <div className="space-y-1">
                      {dayEvents.map((event) => (
                        <div
                          key={event.id}
                          onClick={(e) => handleEditEvent(event, e)}
                          className="group relative cursor-pointer"
                        >
                          <div 
                            className="text-[10px] p-1.5 rounded-md border-l-2 shadow-sm transition-all hover:brightness-95 flex flex-col gap-0.5"
                            style={{ 
                              backgroundColor: `rgba(${parseInt(event.color.slice(1,3), 16)}, ${parseInt(event.color.slice(3,5), 16)}, ${parseInt(event.color.slice(5,7), 16)}, 0.1)`,
                              borderColor: event.color,
                              color: event.color
                            }}
                          >
                            <span className="font-bold truncate leading-none">{event.title}</span>
                            {event.products && event.products.length > 0 && (
                              <div className="flex items-center gap-1 opacity-70">
                                <Badge className="h-3 px-1 text-[8px] bg-primary/20 text-primary border-none">
                                  {event.products.length} Produk
                                </Badge>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Admin Form Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{selectedEvent ? "Edit Event" : "Tambah Event Seleksi"}</DialogTitle>
            <DialogDescription>
              Tentukan jadwal seleksi dan assign produk pembelajaran
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4 max-h-[70vh] overflow-y-auto px-1">
            <div className="grid gap-2">
              <Label htmlFor="title">Judul Event *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Contoh: Seleksi Bintara TNI"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="start_date">Mulai</Label>
                <Input
                  id="start_date"
                  type="date"
                  value={formData.start_date}
                  onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="end_date">Selesai</Label>
                <Input
                  id="end_date"
                  type="date"
                  value={formData.end_date}
                  onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                />
              </div>
            </div>

            <div className="grid gap-2">
              <Label>Produk Terkait (Opsional)</Label>
              <div className="space-y-3">
                <Select onValueChange={handleAddProduct} value="none">
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih Produk Pembelajaran" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">-- Tambah Produk --</SelectItem>
                    {products.map((p) => (
                      <SelectItem key={p.id} value={p.id.toString()}>{p.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <div className="space-y-2">
                  {formData.product_ids.map((id) => {
                    const product = products.find(p => p.id === id);
                    return (
                      <div key={id} className="flex items-center justify-between p-2 rounded-lg border bg-muted/30">
                        <span className="text-sm font-medium">{product?.name || `Produk #${id}`}</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive"
                          onClick={() => handleRemoveProduct(id)}
                        >
                          <Trash className="h-4 w-4" />
                        </Button>
                      </div>
                    );
                  })}
                  {formData.product_ids.length === 0 && (
                    <p className="text-xs text-muted-foreground italic text-center py-2">Belum ada produk dipilih</p>
                  )}
                </div>
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="color">Warna Identitas</Label>
              <div className="flex gap-2 flex-wrap">
                {["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setFormData({ ...formData, color: c })}
                    className={cn(
                      "h-6 w-6 rounded-full border-2 transition-all",
                      formData.color === c ? "border-foreground scale-110 shadow-sm" : "border-transparent hover:scale-105"
                    )}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="description">Keterangan / Deskripsi</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Berikan info tambahan untuk user"
                rows={3}
              />
            </div>
          </div>

          <DialogFooter className="flex justify-between items-center sm:justify-between pt-4 border-t">
            {selectedEvent && (
              <Button variant="ghost" className="text-destructive hover:text-destructive" onClick={handleDelete}>
                <Trash2 className="h-4 w-4 mr-2" />
                Hapus
              </Button>
            )}
            <div className="flex gap-2 ml-auto">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Batal</Button>
              <Button onClick={handleSave} disabled={submitting}>
                {submitting ? "Menyimpan..." : "Simpan Event"}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Event Detail Dialog for User */}
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="max-w-md bg-white p-0 overflow-hidden border-none rounded-2xl shadow-2xl">
          {selectedEvent && (
            <>
              <div 
                className="h-32 flex flex-col justify-end p-6"
                style={{ backgroundColor: selectedEvent.color }}
              >
                <div className="flex gap-2 mb-2">
                  <Badge className="bg-white/20 hover:bg-white/30 text-white border-none backdrop-blur-md">
                    {selectedEvent.type.toUpperCase()}
                  </Badge>
                </div>
                <DialogTitle className="text-white text-2xl font-bold">{selectedEvent.title}</DialogTitle>
              </div>
              
              <div className="p-6 space-y-6 max-h-[60vh] overflow-y-auto">
                <div className="flex gap-4">
                  <div className="flex-1 space-y-1">
                    <Label className="text-muted-foreground uppercase text-[10px] tracking-wider font-bold">Periode Seleksi</Label>
                    <div className="flex items-center gap-2 text-sm font-semibold">
                      <CalendarIcon className="h-4 w-4 text-primary" />
                      {format(parseISO(selectedEvent.start_date), "dd MMM yyyy", { locale: id })} - {format(parseISO(selectedEvent.end_date), "dd MMM yyyy", { locale: id })}
                    </div>
                  </div>
                </div>

                {selectedEvent.description && (
                  <div className="space-y-1">
                    <Label className="text-muted-foreground uppercase text-[10px] tracking-wider font-bold">Deskripsi</Label>
                    <p className="text-sm leading-relaxed text-muted-foreground">{selectedEvent.description}</p>
                  </div>
                )}

                <div className="space-y-3">
                  <Label className="text-muted-foreground uppercase text-[10px] tracking-wider font-bold">Rekomendasi Belajar</Label>
                  {selectedEvent.products && selectedEvent.products.length > 0 ? (
                    <div className="grid gap-3">
                      {selectedEvent.products.map((p) => (
                        <div key={p.id} className="rounded-xl border border-primary/20 bg-primary/5 p-4 space-y-3 transition-all hover:shadow-md hover:bg-primary/10">
                          <div className="flex items-center justify-between">
                            <h4 className="text-xs font-bold text-primary italic">Paket Pilihan:</h4>
                            {p.category && (
                              <Badge className="bg-primary/20 text-primary border-none text-[8px]">{p.category.name}</Badge>
                            )}
                          </div>
                          <div className="flex items-center justify-between gap-4">
                            <div className="flex-1">
                              <p className="font-bold text-sm leading-tight mb-1">{p.name}</p>
                              <p className="text-xs text-muted-foreground">Mulai dari Rp {p.price.toLocaleString("id-ID")}</p>
                            </div>
                            <Button 
                              size="sm" 
                              onClick={() => {
                                const url = p.category_id 
                                  ? `/dashboard/packages?category_id=${p.category_id}` 
                                  : `/dashboard/packages`;
                                navigate(url);
                                setIsDetailOpen(false);
                              }}
                              className="bg-primary hover:bg-primary/90 shadow-md h-8 text-xs"
                            >
                              Lihat <ExternalLink className="h-3 w-3 ml-1" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6 border-2 border-dashed rounded-xl text-muted-foreground text-xs italic">
                      Belum ada produk rekomendasi untuk event ini.
                    </div>
                  )}
                </div>
              </div>
              
              <DialogFooter className="p-4 bg-muted/30 border-t">
                <Button className="w-full rounded-xl" variant="secondary" onClick={() => setIsDetailOpen(false)}>
                  Tutup
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
