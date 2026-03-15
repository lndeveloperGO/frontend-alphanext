import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/stores/authStore";
import { ChevronDown, Menu, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { getAppName } from "@/lib/env";

export function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState<string | null>(null);
  const { isAuthenticated, user, logout } = useAuthStore();
  const navigate = useNavigate();
  const appName = getAppName();

  const dashboardLink = user?.role === "admin" ? "/admin" : "/dashboard";

  const belajarItems = [
    { name: "Seleksi TNI", query: "TNI" },
    { name: "Seleksi POLRI", query: "POLRI" },
    { name: "Seleksi Kedinasan", query: "Kedinasan" },
    { name: "Seleksi CPNS", query: "CPNS" },
    { name: "Seleksi BUMN", query: "BUMN" },
  ];

  const latihanItems = [
    { name: "Tryout TNI", query: "TNI" },
    { name: "Tryout POLRI", query: "POLRI" },
    { name: "Tryout Kedinasan", query: "Kedinasan" },
    { name: "Tryout CPNS", query: "CPNS" },
    { name: "Tryout BUMN", query: "BUMN" },
  ];

  const handleLinkClick = (query?: string) => {
    setDropdownOpen(null);
    setIsMobileMenuOpen(false);
    const basePath = isAuthenticated ? "/dashboard/packages" : "/packages";
    const searchParam = query ? `?search=${query}` : "";
    navigate(`${basePath}${searchParam}`);
  };

  return (
    <nav className="sticky top-0 z-50 border-b bg-card/80 backdrop-blur-md">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <img 
              src="/logoAlphanext.jpg" 
              alt={appName}
              className="h-9 w-9 rounded-xl"
            />
            <span className="text-xl font-bold text-foreground">{appName}</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden items-center gap-6 md:flex">
            <Link
              to="/"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Beranda
            </Link>
            
            {/* Belajar Dropdown */}
            <div 
              className="relative"
              onMouseEnter={() => setDropdownOpen("belajar")}
              onMouseLeave={() => setDropdownOpen(null)}
            >
              <button
                className={cn(
                  "flex items-center gap-1 text-sm font-medium transition-colors hover:text-foreground",
                  dropdownOpen === "belajar" ? "text-foreground" : "text-muted-foreground"
                )}
              >
                Belajar
                <ChevronDown className={cn("h-4 w-4 transition-transform", dropdownOpen === "belajar" && "rotate-180")} />
              </button>

              {dropdownOpen === "belajar" && (
                <div className="absolute left-0 top-full pt-4">
                  <div className="w-56 overflow-hidden rounded-xl border bg-card p-2 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
                    {belajarItems.map((item) => (
                      <button
                        key={item.name}
                        onClick={() => handleLinkClick(item.query)}
                        className="w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                      >
                        {item.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Latihan Dropdown */}
            <div 
              className="relative"
              onMouseEnter={() => setDropdownOpen("latihan")}
              onMouseLeave={() => setDropdownOpen(null)}
            >
              <button
                className={cn(
                  "flex items-center gap-1 text-sm font-medium transition-colors hover:text-foreground",
                  dropdownOpen === "latihan" ? "text-foreground" : "text-muted-foreground"
                )}
              >
                Latihan
                <ChevronDown className={cn("h-4 w-4 transition-transform", dropdownOpen === "latihan" && "rotate-180")} />
              </button>

              {dropdownOpen === "latihan" && (
                <div className="absolute left-0 top-full pt-4">
                  <div className="w-56 overflow-hidden rounded-xl border bg-card p-2 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
                    {latihanItems.map((item) => (
                      <button
                        key={item.name}
                        onClick={() => handleLinkClick(item.query)}
                        className="w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                      >
                        {item.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link
              to="/#features"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Info
            </Link>
          </div>

          {/* Auth Buttons */}
          <div className="hidden items-center gap-3 md:flex">
            {isAuthenticated ? (
              <>
                <Button variant="outline" asChild>
                  <Link to={dashboardLink}>
                    {user?.role === "admin" ? "Admin Panel" : "Dashboard"}
                  </Link>
                </Button>
                <Button variant="outline" onClick={logout}>
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" asChild>
                  <Link to="/login">Login</Link>
                </Button>
                <Button asChild>
                  <Link to="/register">Mulai Sekarang!</Link>
                </Button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X /> : <Menu />}
          </Button>
        </div>
      </div>

      {/* Mobile Menu */}
      <div
        className={cn(
          "absolute left-0 right-0 top-16 border-b bg-card p-4 md:hidden",
          isMobileMenuOpen ? "block" : "hidden"
        )}
      >
        <div className="flex flex-col gap-4">
          <Link
            to="/"
            className="text-sm font-medium text-muted-foreground"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            Beranda
          </Link>
          
          {/* Mobile Belajar */}
          <div className="flex flex-col gap-2">
            <span className="text-sm font-semibold text-foreground">Belajar</span>
            <div className="flex flex-col gap-1 pl-4">
              {belajarItems.map((item) => (
                <button
                  key={item.name}
                  onClick={() => handleLinkClick(item.query)}
                  className="text-left text-sm text-muted-foreground hover:text-primary"
                >
                  {item.name}
                </button>
              ))}
            </div>
          </div>

          {/* Mobile Latihan */}
          <div className="flex flex-col gap-2">
            <span className="text-sm font-semibold text-foreground">Latihan</span>
            <div className="flex flex-col gap-1 pl-4">
              {latihanItems.map((item) => (
                <button
                  key={item.name}
                  onClick={() => handleLinkClick(item.query)}
                  className="text-left text-sm text-muted-foreground hover:text-primary"
                >
                  {item.name}
                </button>
              ))}
            </div>
          </div>

          <Link
            to="/#features"
            className="text-sm font-medium text-muted-foreground"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            Info
          </Link>
          <hr className="border-border" />
          {isAuthenticated ? (
            <>
              <Button variant="ghost" asChild className="justify-start">
                <Link to={dashboardLink} onClick={() => setIsMobileMenuOpen(false)}>
                  {user?.role === "admin" ? "Admin Panel" : "Dashboard"}
                </Link>
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  logout();
                  setIsMobileMenuOpen(false);
                }}
                className="w-full"
              >
                Logout
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" asChild className="justify-start">
                <Link to="/login" onClick={() => setIsMobileMenuOpen(false)}>
                  Login
                </Link>
              </Button>
              <Button asChild>
                <Link to="/register" onClick={() => setIsMobileMenuOpen(false)}>
                  Mulai Sekarang!
                </Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
