import { Link, useLocation } from "wouter";
import { Zap, LayoutDashboard, Gamepad2, ShoppingBag, PlusCircle, ShieldAlert, LogOut } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useLogout } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const { user, logout } = useAuth();
  const logoutMutation = useLogout();

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSettled: () => {
        logout();
        setLocation("/login");
      }
    });
  };

  const navItems = [
    { href: "/dashboard", label: "لوحة التحكم", icon: LayoutDashboard },
    { href: "/services", label: "الخدمات", icon: Gamepad2 },
    { href: "/orders", label: "طلباتي", icon: ShoppingBag },
    { href: "/new-order", label: "طلب جديد", icon: PlusCircle },
  ];

  if (user?.role === "admin") {
    navItems.push({ href: "/admin", label: "الإدارة", icon: ShieldAlert });
  }

  return (
    <div className="flex h-screen w-full bg-background text-foreground overflow-hidden selection:bg-primary/30">
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0 border-l border-border bg-card flex flex-col">
        <div className="p-6 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-[0_0_20px_rgba(124,58,237,0.3)]">
            <Zap className="text-white h-6 w-6" />
          </div>
          <div>
            <h1 className="font-black text-xl tracking-tight text-white">THUNDER LVL</h1>
            <p className="text-[10px] text-muted-foreground font-medium">بوابة البوستنج الاحترافية</p>
          </div>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location === item.href || location.startsWith(`${item.href}/`);
            return (
              <Link key={item.href} href={item.href} className={`flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200 ${isActive ? "bg-primary/10 text-primary font-bold shadow-[inset_2px_0_0_0_hsl(var(--primary))]" : "text-muted-foreground hover:bg-white/5 hover:text-foreground font-medium"}`}>
                <item.icon className={`h-5 w-5 ${isActive ? "text-primary" : ""}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-3 px-3 py-3 mb-2 rounded-lg bg-white/5">
            <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
              {user?.username?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-bold truncate text-white">{user?.username}</p>
              <p className="text-xs text-muted-foreground truncate">{user?.role === 'admin' ? 'مدير النظام' : 'عميل'}</p>
            </div>
          </div>
          <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-destructive hover:bg-destructive/10" onClick={handleLogout} disabled={logoutMutation.isPending}>
            <LogOut className="h-4 w-4 ml-2" />
            تسجيل الخروج
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        {/* Glow effect */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary/10 blur-[120px] rounded-full pointer-events-none -z-10"></div>
        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-6xl mx-auto">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
