import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2, Send, Users, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { notificationService } from "@/lib/notificationService";
import { userService } from "@/lib/userService"; 

export default function AdminNotificationManagement() {
  const [target, setTarget] = useState<"all" | "specific">("all");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [selectedUserIds, setSelectedUserIds] = useState<number[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (target === "specific") {
      loadUsers();
    }
  }, [target]);

  const loadUsers = async () => {
    try {
      setLoadingUsers(true);
      const response = await userService.getUsers();
      // Adjust based on the actual structure of the response
      setUsers(response.data.data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Gagal memuat daftar user",
        variant: "destructive",
      });
    } finally {
      setLoadingUsers(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !message) {
      toast({
        title: "Kesalahan",
        description: "Judul dan pesan wajib diisi",
        variant: "destructive",
      });
      return;
    }

    if (target === "specific" && selectedUserIds.length === 0) {
      toast({
        title: "Kesalahan",
        description: "Pilih minimal satu user",
        variant: "destructive",
      });
      return;
    }

    try {
      setSubmitting(true);
      await notificationService.sendNotification({
        target,
        title,
        message,
        user_ids: target === "specific" ? selectedUserIds : undefined,
      });

      toast({
        title: "Berhasil",
        description: "Notifikasi berhasil dikirim",
      });

      // Reset form
      setTitle("");
      setMessage("");
      setSelectedUserIds([]);
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Gagal mengirim notifikasi",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const toggleUserSelection = (userId: number) => {
    setSelectedUserIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  return (
    <DashboardLayout type="admin">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Kirim Notifikasi</h1>
          <p className="text-muted-foreground">Kirim pesan update atau info ke seluruh user atau user tertentu.</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Form Notifikasi</CardTitle>
            <CardDescription>Isi detail notifikasi yang ingin dikirim.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-3">
                <Label>Target Penerima</Label>
                <RadioGroup
                  defaultValue="all"
                  value={target}
                  onValueChange={(value) => setTarget(value as "all" | "specific")}
                  className="flex flex-col space-y-2"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="all" id="target-all" />
                    <Label htmlFor="target-all" className="flex items-center gap-2 font-normal">
                      <Users className="h-4 w-4" /> Seluruh User
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="specific" id="target-specific" />
                    <Label htmlFor="target-specific" className="flex items-center gap-2 font-normal">
                      <User className="h-4 w-4" /> User Tertentu
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              {target === "specific" && (
                <div className="space-y-3 border rounded-md p-4 bg-muted/20">
                  <Label>Pilih User ({selectedUserIds.length} dipilih)</Label>
                  {loadingUsers ? (
                    <div className="flex items-center justify-center py-4">
                      <Loader2 className="h-5 w-5 animate-spin" />
                    </div>
                  ) : (
                    <div className="max-h-60 overflow-y-auto space-y-2">
                      {users.map((user) => (
                        <div key={user.id} className="flex items-center space-x-2">
                          <Checkbox
                            id={`user-${user.id}`}
                            checked={selectedUserIds.includes(user.id)}
                            onCheckedChange={() => toggleUserSelection(user.id)}
                          />
                          <Label htmlFor={`user-${user.id}`} className="text-sm font-normal cursor-pointer">
                            {user.name} ({user.email})
                          </Label>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="title">Judul Notifikasi</Label>
                <Input
                  id="title"
                  placeholder="Contoh: Update Materi Terbaru"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  disabled={submitting}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="message">Pesan</Label>
                <Textarea
                  id="message"
                  placeholder="Tuliskan pesan notifikasi di sini..."
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  disabled={submitting}
                />
              </div>

              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sedang Mengirim...
                  </>
                ) : (
                  <>
                    <Send className="mr-2 h-4 w-4" /> Kirim Notifikasi
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
