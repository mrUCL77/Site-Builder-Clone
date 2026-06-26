import { useState, useRef } from "react";
import { Link, useLocation } from "wouter";
import { Zap, LayoutDashboard, Gamepad2, ShoppingBag, PlusCircle, ShieldAlert, LogOut, Bell } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/lib/auth";
import { useLogout } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ChatWidget } from "@/components/chat-widget";
import { playBellSound } from "@/lib/sound";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const { user, logout } = useAuth();
  const logoutMutation = useLogout();
  const bellRef = useRef<HTMLButtonElement>(null);

  const [notifications, setNotifications] = useState([
    { id: 1, message: "تم استلام طلبك #1 بنجاح ⚡", time: "منذ لحظات", read: false },
    { id: 2, message: "طلبك #2 قيد التنفيذ الآن 🔄", time: "منذ 5 دقائق", read: false },
  ]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [bellShaking, setBellShaking] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleLogout = () => {
    setIsLoggingOut(true);
    setTimeout(() => {
      logoutMutation.mutate(undefined, {
        onSettled: () => { logout(); setLocation("/login"); }
      });
    }, 400);
  };

  const navItems = [
    { href: "/dashboard", label: "لوحة التحكم", icon: LayoutDashboard },
    { href: "/services",  label: "الخدمات",      icon: Gamepad2 },
    { href: "/orders",    label: "طلباتي",        icon: ShoppingBag },
    { href: "/new-order", label: "طلب جديد",      icon: PlusCircle },
  ];
  if (user?.role === "admin") navItems.push({ href: "/admin", label: "الإدارة", icon: ShieldAlert });

  const handleBellClick = () => {
    if (!notifOpen && unreadCount > 0) {
      playBellSound();
      setBellShaking(true);
      setTimeout(() => setBellShaking(false), 700);
      setTimeout(() => setNotifications(n => n.map(x => ({ ...x, read: true }))), 300);
    }
    setNotifOpen(!notifOpen);
  };

  const currentPage = navItems.find(n => location === n.href || location.startsWith(`${n.href}/`))?.label || "THUNDER LVL";

  return (
    <div className="flex h-screen w-full bg-[#030309] text-foreground overflow-hidden selection:bg-purple-500/30 grid-bg">
      <AnimatePresence>
        {isLoggingOut && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="fixed inset-0 z-[100] flex items-center justify-center"
            style={{ background: "radial-gradient(circle, rgba(168,85,247,0.3) 0%, #030309 70%)" }}
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 200 }}
              className="h-20 w-20 rounded-2xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #a855f7, #fbbf24)", boxShadow: "0 0 60px rgba(168,85,247,0.8)" }}
            >
              <Zap className="text-white h-10 w-10" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Sidebar ── */}
      <aside className="w-60 flex-shrink-0 flex flex-col z-20 relative"
        style={{ background: "rgba(8,6,18,0.95)", borderLeft: "1px solid rgba(168,85,247,0.15)", backdropFilter: "blur(12px)" }}>

        {/* Sidebar top glow */}
        <div className="absolute top-0 right-0 w-full h-[200px] pointer-events-none"
          style={{ background: "radial-gradient(ellipse at top right, rgba(168,85,247,0.1) 0%, transparent 70%)" }} />

        {/* Logo */}
        <div className="p-6 flex items-center gap-3 relative overflow-hidden">
          <div className="absolute bottom-0 left-0 w-full h-[1px]"
            style={{ background: "linear-gradient(to right, transparent, rgba(168,85,247,0.5), rgba(251,191,36,0.3), transparent)" }} />
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="h-10 w-10 rounded-xl flex items-center justify-center relative"
            style={{
              background: "linear-gradient(135deg, #7c3aed, #a855f7 50%, #f59e0b)",
              boxShadow: "0 0 20px rgba(168,85,247,0.5), 0 0 40px rgba(168,85,247,0.2)",
              animation: "glow-pulse 3s ease-in-out infinite",
            }}
          >
            <Zap className="text-white h-6 w-6" />
          </motion.div>
          <div>
            <h1 className="font-black text-xl tracking-[0.18em] uppercase"
              style={{ color: "#fbbf24", textShadow: "0 0 10px rgba(251,191,36,0.5)" }}>
              THUNDER
            </h1>
            <p className="text-[10px] text-muted-foreground font-medium tracking-wider">⚡ بوابة البوستنج</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item, index) => {
            const isActive = location === item.href || location.startsWith(`${item.href}/`);
            return (
              <motion.div key={item.href} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.07 }}>
                <Link href={item.href}>
                  <motion.div
                    whileHover={{ x: 3 }}
                    className={cn(
                      "flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 font-medium cursor-pointer relative overflow-hidden",
                      isActive
                        ? "text-white border-r-2 border-purple-400"
                        : "text-muted-foreground hover:text-white border-r-2 border-transparent"
                    )}
                    style={isActive ? {
                      background: "linear-gradient(to left, rgba(168,85,247,0.15), rgba(168,85,247,0.05))",
                      boxShadow: "inset 0 0 20px rgba(168,85,247,0.05)",
                    } : {}}
                  >
                    {isActive && (
                      <motion.div className="absolute inset-0 rounded-xl" layoutId="activeNav"
                        style={{ background: "linear-gradient(to left, rgba(168,85,247,0.2), transparent)" }} />
                    )}
                    <item.icon className={cn("h-5 w-5 relative z-10", isActive ? "text-purple-400" : "")} />
                    <span className="relative z-10">{item.label}</span>
                  </motion.div>
                </Link>
              </motion.div>
            );
          })}
        </nav>

        {/* User + Logout */}
        <div className="p-4" style={{ borderTop: "1px solid rgba(168,85,247,0.12)" }}>
          <div className="flex items-center gap-3 px-3 py-3 mb-2 rounded-xl"
            style={{ background: "rgba(168,85,247,0.06)", border: "1px solid rgba(168,85,247,0.1)" }}>
            <div className="h-9 w-9 rounded-full flex items-center justify-center font-black text-sm"
              style={{ background: "linear-gradient(135deg, rgba(168,85,247,0.3), rgba(251,191,36,0.2))", border: "1px solid rgba(168,85,247,0.3)", color: "#a855f7" }}>
              {user?.username?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-bold truncate text-white">{user?.username}</p>
              <p className="text-xs text-muted-foreground truncate">{user?.role === 'admin' ? '👑 مدير النظام' : '🎮 عميل'}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            className="w-full justify-start text-muted-foreground hover:text-red-400 hover:bg-red-400/10 transition-colors rounded-xl"
            onClick={handleLogout}
            disabled={logoutMutation.isPending || isLoggingOut}
          >
            <LogOut className="h-4 w-4 ml-2" />
            تسجيل الخروج
          </Button>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        {/* Ambient glows */}
        <div className="absolute top-0 left-0 w-[700px] h-[500px] pointer-events-none z-0"
          style={{ background: "radial-gradient(ellipse, rgba(168,85,247,0.07) 0%, transparent 70%)" }} />
        <div className="absolute bottom-0 right-0 w-[700px] h-[500px] pointer-events-none z-0"
          style={{ background: "radial-gradient(ellipse, rgba(251,191,36,0.06) 0%, transparent 70%)" }} />

        {/* Header */}
        <header className="h-14 flex items-center justify-between px-8 relative z-30"
          style={{ background: "rgba(6,4,15,0.8)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(168,85,247,0.12)" }}>

          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
            <span className="text-sm font-bold text-white/70 tracking-wider">{currentPage}</span>
          </div>

          <div className="relative">
            <motion.button
              ref={bellRef}
              onClick={handleBellClick}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              className="relative p-2.5 rounded-xl transition-colors"
              style={{ background: unreadCount > 0 ? "rgba(251,191,36,0.08)" : "rgba(255,255,255,0.04)", border: "1px solid rgba(168,85,247,0.15)" }}
            >
              <Bell
                className={cn("h-5 w-5", unreadCount > 0 ? "text-amber-400" : "text-muted-foreground")}
                style={bellShaking ? {
                  animation: "bell-shake 0.7s ease-in-out",
                  filter: unreadCount > 0 ? "drop-shadow(0 0 6px rgba(251,191,36,0.8))" : "none",
                } : {
                  filter: unreadCount > 0 ? "drop-shadow(0 0 4px rgba(251,191,36,0.5))" : "none",
                }}
              />
              <AnimatePresence>
                {unreadCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                    className="absolute -top-1 -right-1 min-w-[18px] h-[18px] flex items-center justify-center rounded-full text-[10px] font-black text-black"
                    style={{ background: "linear-gradient(135deg, #fbbf24, #f59e0b)", boxShadow: "0 0 8px rgba(251,191,36,0.6)" }}
                  >
                    {unreadCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>

            <AnimatePresence>
              {notifOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.96 }}
                  className="absolute left-0 top-12 w-80 z-50 rounded-2xl overflow-hidden"
                  style={{
                    background: "rgba(10,8,20,0.95)", backdropFilter: "blur(20px)",
                    border: "1px solid rgba(168,85,247,0.25)",
                    boxShadow: "0 0 40px rgba(168,85,247,0.15)",
                  }}
                >
                  <div className="px-5 py-4 flex items-center justify-between"
                    style={{ borderBottom: "1px solid rgba(168,85,247,0.1)" }}>
                    <h3 className="font-black text-xs uppercase tracking-widest" style={{ color: "#a855f7" }}>
                      ⚡ الإشعارات
                    </h3>
                    {unreadCount === 0 && (
                      <span className="text-[10px] text-muted-foreground border border-white/10 px-2 py-0.5 rounded-full">كل شيء مقروء</span>
                    )}
                  </div>
                  <div className="max-h-[300px] overflow-y-auto">
                    {notifications.length > 0 ? notifications.map((n, i) => (
                      <motion.div
                        key={n.id}
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.06 }}
                        className={cn("p-4 last:border-0 transition-colors hover:bg-white/3", !n.read ? "bg-purple-500/5" : "")}
                        style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}
                      >
                        {!n.read && <div className="absolute right-3 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-purple-400" />}
                        <p className="text-sm text-foreground">{n.message}</p>
                        <p className="text-xs text-muted-foreground mt-1">{n.time}</p>
                      </motion.div>
                    )) : (
                      <div className="p-6 text-center text-muted-foreground text-sm">لا توجد إشعارات</div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 relative z-10">
          <div className="max-w-6xl mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={location}
                initial={{ opacity: 0, y: 12, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {user?.role === "customer" && <ChatWidget />}
      </main>
    </div>
  );
}
