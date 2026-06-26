import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Zap, LayoutDashboard, Gamepad2, ShoppingBag, PlusCircle, ShieldAlert, LogOut, Bell } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/lib/auth";
import { useLogout } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ChatWidget } from "@/components/chat-widget";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const { user, logout } = useAuth();
  const logoutMutation = useLogout();
  
  const [notifications, setNotifications] = useState<Array<{id: number, message: string, time: string, read: boolean}>>([
    { id: 1, message: "تم استلام طلبك #1 بنجاح", time: "منذ لحظات", read: false },
    { id: 2, message: "طلبك #2 قيد التنفيذ الآن", time: "منذ 5 دقائق", read: false },
  ]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  
  const unreadCount = notifications.filter(n => !n.read).length;

  const handleLogout = () => {
    setIsLoggingOut(true);
    setTimeout(() => {
      logoutMutation.mutate(undefined, {
        onSettled: () => {
          logout();
          setLocation("/login");
        }
      });
    }, 400);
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

  const handleNotifClick = () => {
    setNotifOpen(!notifOpen);
    if (!notifOpen && unreadCount > 0) {
      setNotifications(n => n.map(x => ({ ...x, read: true })));
    }
  };

  return (
    <div className="flex h-screen w-full bg-[#08080f] text-foreground overflow-hidden selection:bg-amber-500/30 grid-bg">
      <AnimatePresence>
        {isLoggingOut && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            className="fixed inset-0 z-50 bg-[#08080f]" 
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className="w-60 flex-shrink-0 border-l border-amber-900/20 bg-[#0a0a14] flex flex-col z-20">
        <div className="p-6 flex items-center gap-3 relative overflow-hidden">
          <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-amber-500/50 to-transparent"></div>
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-purple-600 to-amber-500 flex items-center justify-center shadow-[0_0_20px_rgba(245,158,11,0.3)] animate-[glow-pulse_3s_ease-in-out_infinite]">
            <Zap className="text-white h-6 w-6" />
          </div>
          <div>
            <h1 className="font-black text-xl tracking-[0.15em] text-amber-500 uppercase">THUNDER</h1>
            <p className="text-[10px] text-muted-foreground font-medium">بوابة البوستنج الاحترافية</p>
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {navItems.map((item, index) => {
            const isActive = location === item.href || location.startsWith(`${item.href}/`);
            return (
              <motion.div
                key={item.href}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Link 
                  href={item.href} 
                  className={cn(
                    "flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200 font-medium",
                    isActive 
                      ? "bg-amber-400/5 text-amber-400 border-r-2 border-amber-400" 
                      : "text-muted-foreground hover:bg-amber-400/5 hover:text-amber-300 border-r-2 border-transparent"
                  )}
                >
                  <item.icon className={cn("h-5 w-5", isActive ? "text-amber-400" : "")} />
                  <span>{item.label}</span>
                </Link>
              </motion.div>
            );
          })}
        </nav>

        <div className="p-4 border-t border-amber-900/20">
          <div className="flex items-center gap-3 px-3 py-3 mb-2 rounded-lg bg-white/5">
            <div className="h-8 w-8 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-500 font-bold ring-1 ring-amber-400/30">
              {user?.username?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-bold truncate text-white">{user?.username}</p>
              <p className="text-xs text-muted-foreground truncate">{user?.role === 'admin' ? 'مدير النظام' : 'عميل'}</p>
            </div>
          </div>
          <Button 
            variant="ghost" 
            className="w-full justify-start text-muted-foreground hover:text-red-400 hover:bg-red-400/10 transition-colors" 
            onClick={handleLogout} 
            disabled={logoutMutation.isPending || isLoggingOut}
          >
            <LogOut className="h-4 w-4 ml-2" />
            تسجيل الخروج
          </Button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        {/* Ambient Glows */}
        <div className="absolute top-0 left-0 w-[600px] h-[400px] bg-purple-600/10 blur-[150px] rounded-full pointer-events-none z-0"></div>
        <div className="absolute bottom-0 right-0 w-[600px] h-[400px] bg-amber-500/10 blur-[150px] rounded-full pointer-events-none z-0"></div>
        
        {/* Header */}
        <header className="h-14 border-b border-amber-900/20 bg-[#0a0a14]/80 backdrop-blur-md flex items-center justify-between px-8 relative z-30">
          <div className="text-sm font-medium text-muted-foreground">
            {navItems.find(n => location === n.href || location.startsWith(`${n.href}/`))?.label || "THUNDER LVL"}
          </div>
          <div className="relative">
            <button 
              onClick={handleNotifClick} 
              className="relative p-2 rounded-lg hover:bg-white/5 transition-colors"
            >
              <Bell className={cn("h-5 w-5", unreadCount > 0 ? "text-amber-400" : "text-muted-foreground")} style={unreadCount > 0 ? { animation: "bell-shake 0.5s ease-in-out" } : {}} />
              {unreadCount > 0 && <span className="absolute top-1 right-1 w-2 h-2 bg-amber-400 rounded-full animate-pulse" />}
            </button>
            
            <AnimatePresence>
              {notifOpen && (
                <motion.div 
                  initial={{ opacity: 0, y: -10, scale: 0.97 }} 
                  animate={{ opacity: 1, y: 0, scale: 1 }} 
                  exit={{ opacity: 0, y: -10, scale: 0.97 }} 
                  className="absolute left-0 top-14 w-80 z-50 bg-[#0d0d18] border border-amber-900/30 rounded-xl shadow-[0_0_30px_rgba(0,0,0,0.5)] overflow-hidden"
                >
                  <div className="p-4 border-b border-white/5">
                    <h3 className="font-bold text-amber-500 uppercase tracking-widest text-xs">الإشعارات</h3>
                  </div>
                  <div className="max-h-[300px] overflow-y-auto">
                    {notifications.length > 0 ? notifications.map(n => (
                      <div key={n.id} className="p-4 border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors">
                        <p className="text-sm text-foreground">{n.message}</p>
                        <p className="text-xs text-muted-foreground mt-1">{n.time}</p>
                      </div>
                    )) : (
                      <div className="p-6 text-center text-muted-foreground text-sm">
                        لا توجد إشعارات
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </header>

        {/* Content View */}
        <div className="flex-1 overflow-y-auto p-8 relative z-10">
          <div className="max-w-6xl mx-auto">
            <AnimatePresence mode="wait">
              <motion.div 
                key={location} 
                initial={{ opacity: 0, x: -10 }} 
                animate={{ opacity: 1, x: 0 }} 
                exit={{ opacity: 0, x: 10 }} 
                transition={{ duration: 0.25 }}
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Chat Widget — only for customers */}
        {user?.role === "customer" && <ChatWidget />}
      </main>
    </div>
  );
}
