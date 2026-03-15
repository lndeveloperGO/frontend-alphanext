import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Settings, Save, RefreshCw, Image as ImageIcon, Upload } from "lucide-react";
import { siteSettingService, SiteSetting, getImageUrl } from "@/lib/siteSettingService";
import { cn } from "@/lib/utils";

export default function AdminSiteSettings() {
  const [settings, setSettings] = useState<SiteSetting[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const { toast } = useToast();

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const response = await siteSettingService.getAdminSettings();
      if (response.success) {
        setSettings(response.data);
      }
    } catch (error) {
      toast({
        title: "Kesalahan",
        description: error instanceof Error ? error.message : "Gagal mengambil data pengaturan",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleImageUpload = async (id: number, file: File) => {
    setUpdatingId(id);
    try {
      const response = await siteSettingService.updateSetting(id, { image: file });
      if (response.success) {
        setSettings(prev => prev.map(s => s.id === id ? response.data : s));
        toast({
          title: "Berhasil",
          description: "Gambar berhasil diperbarui",
        });
      }
    } catch (error) {
      toast({
        title: "Kesalahan",
        description: error instanceof Error ? error.message : "Gagal memperbarui gambar",
        variant: "destructive",
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const handleTextUpdate = async (id: number, value: string) => {
    setUpdatingId(id);
    try {
      const response = await siteSettingService.updateSetting(id, { value });
      if (response.success) {
        setSettings(prev => prev.map(s => s.id === id ? response.data : s));
        toast({
          title: "Berhasil",
          description: "Pengaturan berhasil diperbarui",
        });
      }
    } catch (error) {
      toast({
        title: "Kesalahan",
        description: error instanceof Error ? error.message : "Gagal memperbarui pengaturan",
        variant: "destructive",
      });
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <DashboardLayout type="admin">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="flex flex-col items-center gap-2">
            <RefreshCw className="h-8 w-8 animate-spin text-primary" />
            <p className="text-muted-foreground text-sm">Memuat pengaturan...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout type="admin">
      <div className="space-y-8 max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Settings className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Pengaturan Situs</h1>
              <p className="text-muted-foreground">Kelola gambar dan konfigurasi visual aplikasi</p>
            </div>
          </div>
          <Button onClick={fetchSettings} variant="outline" size="sm" disabled={!!updatingId}>
            <RefreshCw className={cn("h-4 w-4 mr-2", loading && "animate-spin")} />
            Segarkan
          </Button>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {settings.map((setting) => (
            <Card key={setting.id} className="overflow-hidden">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">{setting.label}</CardTitle>
                <CardDescription>Key: {setting.key}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {setting.type === 'image' && (
                  <div className="space-y-4">
                    <div className="relative aspect-video w-full overflow-hidden rounded-lg border bg-muted">
                      {setting.value ? (
                        <img
                          src={getImageUrl(setting.value)}
                          alt={setting.label}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <ImageIcon className="h-10 w-10 text-muted-foreground/50" />
                        </div>
                      )}
                      {updatingId === setting.id && (
                        <div className="absolute inset-0 flex items-center justify-center bg-background/50 backdrop-blur-sm">
                          <RefreshCw className="h-6 w-6 animate-spin text-primary" />
                        </div>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Label
                        htmlFor={`file-${setting.id}`}
                        className={cn(
                          "flex-1 flex items-center justify-center gap-2 rounded-md border-2 border-dashed p-3 cursor-pointer hover:bg-muted transition-colors",
                          updatingId === setting.id && "pointer-events-none opacity-50"
                        )}
                      >
                        <Upload className="h-4 w-4" />
                        <span className="text-sm font-medium">Unggah Gambar Baru</span>
                        <input
                          id={`file-${setting.id}`}
                          type="file"
                          className="hidden"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleImageUpload(setting.id, file);
                          }}
                        />
                      </Label>
                    </div>
                  </div>
                )}

                {setting.type !== 'image' && (
                  <div className="flex items-end gap-2">
                    <div className="grid flex-1 gap-2">
                      <Input
                        defaultValue={setting.value}
                        onBlur={(e) => {
                          if (e.target.value !== setting.value) {
                            handleTextUpdate(setting.id, e.target.value);
                          }
                        }}
                        disabled={updatingId === setting.id}
                      />
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      disabled={updatingId === setting.id}
                    >
                      <Save className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
