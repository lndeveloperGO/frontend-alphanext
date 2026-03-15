import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuthStore } from "@/stores/authStore";
import { getAppName, getThemePrimary } from "@/lib/env";
import { authService } from "@/lib/authService";
import { userService } from "@/lib/userService";
const appName = getAppName();
import {
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Users,
  FileQuestion,
  Package,
  Ticket,
  BookOpen,
  ClipboardList,
  Trophy,
  LogOut,
  Menu,
  X,
  User,
  Tag,
  ShoppingCart,
  CreditCard,
  ChevronDown,
  Calendar,
  Bell,
  Settings,
} from "lucide-react";
import { NotificationBell } from "../notifications/NotificationBell";

interface NavItem {
  title: string;
  href: string;
  icon: React.ElementType;
  subItems?: { title: string; href: string }[];
}

const adminNavItems: NavItem[] = [
  { title: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { title: "Kategori", href: "/admin/categories", icon: Tag },
  { title: "Produk", href: "/admin/products", icon: ShoppingCart },
  { title: "Kode Promo", href: "/admin/promo-codes", icon: Ticket },
  { title: "Paket", href: "/admin/packages", icon: Package },
  { title: "Pertanyaan", href: "/admin/questions", icon: FileQuestion },
  { title: "Pengguna", href: "/admin/users", icon: Users },
  { title: "Notifikasi", href: "/admin/notifications", icon: Bell },
  { title: "Pesanan", href: "/admin/orders", icon: FileQuestion },
  // { title: "Vouchers", href: "/admin/vouchers", icon: Ticket },
  { title: "Materi", href: "/admin/materials", icon: BookOpen },
  // { title: "Rankings", href: "/admin/rankings", icon: Trophy },
  { title: "Profil", href: "/admin/profile", icon: User },
  { title: "Pengaturan Situs", href: "/admin/site-settings", icon: Settings },
  { title: "Pengaturan Midtrans", href: "/admin/midtrans-settings", icon: CreditCard },
  { title: "Kalender Seleksi", href: "/admin/selection-calendar", icon: Calendar },
];

const userNavItems: NavItem[] = [
  { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { title: "Persiapan Seleksi", href: "/dashboard/packages?type=bimbel", icon: BookOpen },
  { title: "Tryout & Latihan", href: "/dashboard/packages?type=tryout", icon: ClipboardList },
  { title: "Tryout Akbar", href: "/dashboard/tryout-akbar", icon: Trophy },
  { title: "Pesanan Saya", href: "/dashboard/user/orders", icon: CreditCard },
  { title: "Peringkat", href: "/dashboard/rankings", icon: Trophy },
  { title: "Kalender Seleksi", href: "/dashboard/selection-calendar", icon: Calendar },
  { title: "Profil Saya", href: "/dashboard/profile", icon: User },
];

interface DashboardLayoutProps {
  children: React.ReactNode;
  type: "admin" | "user";
}

export function DashboardLayout({ children, type }: DashboardLayoutProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, token } = useAuthStore();
  const [activePackages, setActivePackages] = useState<any[]>([]);

  useEffect(() => {
    if (type === "user" && token) {
      const fetchPackages = async () => {
        try {
          const response = await userService.getStatisticsDashboard();
          if (response.success) {
            setActivePackages(response.data.active_packages);
          }
        } catch (error) {
          console.error("Failed to fetch sidebar packages:", error);
        }
      };
      fetchPackages();
    }
  }, [type, token]);

  const navItems = type === "admin" 
    ? adminNavItems 
    : userNavItems.map(item => {
        if (item.title === "Persiapan Seleksi") {
          const subItems = activePackages
            .filter(pkg => pkg.category_type === 'bimbel' && pkg.status === 'active')
            .map(pkg => ({
              title: pkg.name,
              href: `/dashboard/materials?packageId=${pkg.package_id}`
            }));
          return { ...item, subItems };
        }
        if (item.title === "Tryout & Latihan") {
          const tryoutPackages = activePackages.filter(pkg => pkg.category_type === 'tryout' && pkg.status === 'active');
          const subItems = tryoutPackages.map(pkg => ({
            title: pkg.name,
            href: `/dashboard/tryouts?packageId=${pkg.package_id}`
          }));
          return { ...item, subItems };
        }
        return item;
      });

  const handleLogout = async () => {
    const result = await authService.logout();
    if (result.success) {
      logout();
      navigate("/");
    } else {
      console.error("Logout failed:", result.error);
      // Fallback: logout locally even if API call fails
      logout();
      navigate("/");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile Header */}
      <header className="sticky top-0 z-50 flex h-16 items-center justify-between border-b bg-card px-4 lg:hidden">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <img
              src="/logoAlphanext.jpg"
              alt={appName}
              className="h-9 w-9 rounded-xl"
            />
          </div>
          <span className="font-bold text-primary">{appName}</span>
        </Link>
        <div className="flex items-center gap-2">
          <NotificationBell />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X /> : <Menu />}
          </Button>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-foreground/20 backdrop-blur-sm lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      <div className="flex">
        {/* Sidebar */}
        <aside
          className={cn(
            "fixed left-0 top-0 z-50 h-screen bg-sidebar border-r border-sidebar-border transition-all duration-300",
            isCollapsed ? "w-[70px]" : "w-64",
            isMobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
          )}
        >
          <div className="flex h-full flex-col">
            {/* Logo */}
            <div className="flex h-16 items-center justify-between border-b border-sidebar-border px-4">
              <Link to="/" className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                  <img
                    src="/logoAlphanext.jpg"
                    alt={appName}
                    className="h-9 w-9 rounded-xl"
                  />
                </div>
                {!isCollapsed && (
                  <span className="font-bold text-sidebar-foreground">{appName}</span>
                )}
              </Link>
              <Button
                variant="ghost"
                size="icon"
                className="hidden lg:flex"
                onClick={() => setIsCollapsed(!isCollapsed)}
              >
                {isCollapsed ? (
                  <ChevronRight className="h-4 w-4" />
                ) : (
                  <ChevronLeft className="h-4 w-4" />
                )}
              </Button>
            </div>

            {/* Navigation */}
            <ScrollArea className="flex-1 px-3 py-4">
              <nav className="space-y-1">
                {navItems.map((item) => {
                  const isActive = location.pathname === item.href || (item.subItems?.some(sub => location.pathname + location.search === sub.href));
                  const hasSubItems = item.subItems && item.subItems.length > 0;

                  return (
                    <div key={item.href || item.title} className="space-y-1">
                      <Link
                        to={item.href}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={cn(
                          "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                          isActive
                            ? "bg-sidebar-accent text-sidebar-accent-foreground"
                            : "text-sidebar-foreground hover:bg-sidebar-accent/50"
                        )}
                      >
                        <item.icon className="h-5 w-5 shrink-0" />
                        {!isCollapsed && (
                          <div className="flex flex-1 items-center justify-between">
                            <span>{item.title}</span>
                            {hasSubItems && (
                              <ChevronDown className={cn(
                                "h-4 w-4 transition-transform",
                                isActive ? "rotate-0" : "-rotate-90"
                              )} />
                            )}
                          </div>
                        )}
                      </Link>
                      
                      {hasSubItems && !isCollapsed && (
                        <div className="ml-9 space-y-1 border-l border-sidebar-border pl-2">
                          {item.subItems?.map((sub) => (
                            <Link
                              key={sub.href}
                              to={sub.href}
                              onClick={() => setIsMobileMenuOpen(false)}
                              className={cn(
                                "block rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                                location.pathname + location.search === sub.href
                                  ? "text-sidebar-accent-foreground bg-sidebar-accent/20"
                                  : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/30"
                              )}
                            >
                              {sub.title}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </nav>
            </ScrollArea>

            {/* User Profile */}
            <div className="border-t border-sidebar-border p-4">
              <div className={cn(
                "flex items-center gap-3",
                isCollapsed && "justify-center"
              )}>
                <Avatar className="h-9 w-9">
                  <AvatarImage src={user?.avatar} alt={user?.name} />
                  <AvatarFallback>{user?.name?.charAt(0)}</AvatarFallback>
                </Avatar>
                {!isCollapsed && (
                  <div className="flex-1 overflow-hidden">
                    <p className="truncate text-sm font-medium text-sidebar-foreground">
                      {user?.name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {user?.email}
                    </p>
                  </div>
                )}
                {!isCollapsed && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleLogout}
                    className="shrink-0"
                  >
                    <LogOut className="h-4 w-4" />
                  </Button>
                )}
              </div>
              {isCollapsed && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleLogout}
                  className="mt-2 w-full"
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main
          className={cn(
            "flex-1 transition-all duration-300",
            isCollapsed ? "lg:ml-[70px]" : "lg:ml-64"
          )}
        >
          {/* Desktop Top Header */}
          <header className="sticky top-0 z-30 hidden h-16 items-center justify-end border-b bg-background/80 px-8 backdrop-blur-md lg:flex">
            <NotificationBell />
          </header>

          <div className="min-h-screen p-4 lg:p-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
