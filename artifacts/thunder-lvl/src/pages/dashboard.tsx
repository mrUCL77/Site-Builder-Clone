import { useEffect, useState, useRef } from "react";
import { useAuth } from "@/lib/auth";
import {
  useGetDashboardStats, getGetDashboardStatsQueryKey,
  useListOrders, getListOrdersQueryKey
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { ShoppingBag, Play, CheckCircle2, Wallet, ArrowLeft, Gamepad2, PlusCircle } from "lucide-react";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { motion } from "framer-motion";

// ── Animated counter ──────────────────────────────────────
function CountUp({ end, prefix = "", suffix = "", decimals = 0 }:
  { end: number; prefix?: string; suffix?: string; decimals?: number }) {
  const [val, setVal] = useState(0);
  const t0 = useRef<number | null>(null);

  useEffect(() => {
    if (end === 0) return;
    const dur = 1600;
    t0.current = null;
    const frame = (ts: number) => {
      if (!t0.current) t0.current = ts;
      const p = Math.min((ts - t0.current) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 4);
      setVal(end * eased);
      if (p < 1) requestAnimationFrame(frame);
      else setVal(end);
    };
    requestAnimationFrame(frame);
  }, [end]);

  return <>{prefix}{val.toFixed(decimals)}{suffix}</>;
}

// ── Stat card ─────────────────────────────────────────────
function StatCard({ label, value, icon: Icon, iconColor, borderColor, delay, prefix = "", suffix = "", decimals = 0 }: {
  label: string; value: number; icon: React.ElementType;
  iconColor: string; borderColor: string; delay: number;
  prefix?: string; suffix?: string; decimals?: number;
}) {
  return (
    <motion.div initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
      <Card className="relative overflow-hidden card-hover cursor-default"
        style={{ background: "rgba(8,12,26,0.85)", border: `1px solid ${borderColor}`, backdropFilter: "blur(16px)" }}>
        <div className="absolute inset-0 opacity-20" style={{
          background: `radial-gradient(ellipse at top right, ${iconColor.replace(')', ',0.15)').replace('rgb', 'rgba')} 0%, transparent 70%)`
        }} />
        <CardHeader className="flex flex-row items-center justify-between pb-2 relative z-10">
          <CardTitle className="text-xs tracking-widest uppercase font-bold" style={{ color: "rgba(148,163,184,0.8)" }}>{label}</CardTitle>
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${iconColor}18` }}>
            <Icon className="w-4 h-4" style={{ color: iconColor }} />
          </div>
        </CardHeader>
        <CardContent className="relative z-10">
          <div className="text-4xl font-black text-white">
            <CountUp end={value} prefix={prefix} suffix={suffix} decimals={decimals} />
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// ── Dashboard ─────────────────────────────────────────────
export function Dashboard() {
  const { user } = useAuth();
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats({ query: { queryKey: getGetDashboardStatsQueryKey() } });
  const { data: orders, isLoading: ordersLoading } = useListOrders({ query: { queryKey: getListOrdersQueryKey() } });

  const recentOrders = orders?.slice(0, 5) || [];

  const statusBadge = (s: string) => {
    const map: Record<string, { label: string; cls: string }> = {
      pending:     { label: "انتظار",  cls: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20" },
      in_progress: { label: "جاري",   cls: "bg-blue-500/10 text-blue-400 border-blue-500/20" },
      completed:   { label: "مكتمل",  cls: "bg-green-500/10 text-green-400 border-green-500/20" },
      cancelled:   { label: "ملغي",   cls: "bg-red-500/10 text-red-400 border-red-500/20" },
    };
    const { label, cls } = map[s] || { label: s, cls: "bg-white/5 text-white/50 border-white/10" };
    return <span className={`px-2.5 py-1 text-xs rounded-full border font-medium ${cls}`}>{label}</span>;
  };

  return (
    <div className="space-y-8">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">
            مرحباً،{" "}
            <span className="font-black" style={{ color: "#22d3ee", textShadow: "0 0 20px rgba(34,211,238,0.4)" }}>
              {user?.username}
            </span>
          </h1>
          <p className="text-muted-foreground mt-1.5 text-sm">نظرة عامة على طلبات البوستنج الخاصة بك.</p>
        </div>

        {/* New Order CTA */}
        <Link href="/new-order">
          <motion.div
            whileHover={{ scale: 1.04, y: -2 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center gap-2 px-6 py-3 rounded-xl font-black text-sm cursor-pointer shimmer-btn"
            style={{
              background: "linear-gradient(135deg, #0369a1, #3b82f6 50%, #22d3ee)",
              boxShadow: "0 0 24px rgba(59,130,246,0.45), 0 4px 20px rgba(59,130,246,0.2)",
              color: "white",
            }}
          >
            <PlusCircle className="w-4 h-4" />
            اطلب بوست الآن ⚡
          </motion.div>
        </Link>
      </div>

      {/* ── Stat cards ── */}
      {statsLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-32 rounded-xl" style={{ background: "rgba(59,130,246,0.06)" }} />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          <StatCard label="إجمالي الطلبات"   value={stats?.totalOrders || 0}    icon={ShoppingBag}  iconColor="#3b82f6" borderColor="rgba(59,130,246,0.2)"  delay={0.05} />
          <StatCard label="طلبات نشطة"        value={stats?.activeOrders || 0}   icon={Play}         iconColor="#22d3ee" borderColor="rgba(34,211,238,0.2)"  delay={0.12} />
          <StatCard label="طلبات مكتملة"      value={stats?.completedOrders || 0} icon={CheckCircle2} iconColor="#4ade80" borderColor="rgba(74,222,128,0.2)"  delay={0.19} />
          <StatCard label="إجمالي المدفوعات"  value={stats?.totalSpent || 0}     icon={Wallet}       iconColor="#22d3ee" borderColor="rgba(34,211,238,0.3)"  delay={0.26} prefix="" suffix=" EGP" decimals={0} />
        </div>
      )}

      {/* ── Quick actions ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { href: "/new-order", icon: "⚡", title: "طلب بوست جديد", desc: "اختر لعبتك واطلب الخدمة", color: "#3b82f6" },
          { href: "/services",  icon: "🎮", title: "تصفح الخدمات",   desc: "Valorant · TFT · PUBG · LoL", color: "#22d3ee" },
          { href: "/orders",    icon: "📦", title: "متابعة طلباتي",  desc: "شوف حالة طلباتك الحالية", color: "#4ade80" },
        ].map((item, i) => (
          <Link key={item.href} href={item.href}>
            <motion.div
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.08 }}
              whileHover={{ scale: 1.02, y: -3 }}
              className="p-4 rounded-xl cursor-pointer transition-all"
              style={{ background: "rgba(8,12,26,0.8)", border: `1px solid rgba(59,130,246,0.15)` }}
              onMouseEnter={e => (e.currentTarget.style.borderColor = `${item.color}50`)}
              onMouseLeave={e => (e.currentTarget.style.borderColor = "rgba(59,130,246,0.15)")}
            >
              <div className="text-2xl mb-2">{item.icon}</div>
              <p className="font-bold text-white text-sm">{item.title}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
            </motion.div>
          </Link>
        ))}
      </div>

      {/* ── Recent orders ── */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-black text-white">أحدث الطلبات</h2>
          <Link href="/orders" className="text-sm flex items-center gap-1 font-medium transition-colors hover:opacity-80" style={{ color: "#22d3ee" }}>
            عرض الكل <ArrowLeft className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="rounded-xl overflow-hidden" style={{ background: "rgba(8,12,26,0.8)", border: "1px solid rgba(59,130,246,0.15)" }}>
          {ordersLoading ? (
            <div className="p-5 space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-14 rounded-lg" style={{ background: "rgba(59,130,246,0.05)" }} />)}</div>
          ) : recentOrders.length > 0 ? (
            <div className="divide-y divide-white/5">
              {recentOrders.map((order, i) => (
                <Link key={order.id} href={`/orders/${order.id}`}>
                  <motion.div
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.07 }}
                    className="flex items-center justify-between p-4 cursor-pointer group transition-colors hover:bg-white/3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center overflow-hidden"
                        style={{ background: "rgba(59,130,246,0.1)", border: "1px solid rgba(59,130,246,0.2)" }}>
                        {order.service?.imageUrl ? (
                          <img src={order.service.imageUrl} alt={order.service.game} className="w-full h-full object-cover" />
                        ) : (
                          <Gamepad2 className="w-5 h-5 text-blue-400" />
                        )}
                      </div>
                      <div>
                        <p className="font-bold text-white text-sm group-hover:text-cyan-400 transition-colors">{order.service?.name}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          <span className="text-cyan-400/80">{order.service?.game}</span>
                          {" • "}
                          {format(new Date(order.createdAt), "dd MMM", { locale: ar })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-bold text-sm hidden sm:block" style={{ color: "#22d3ee" }}>{order.totalPrice} EGP</span>
                      {statusBadge(order.status)}
                    </div>
                  </motion.div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center text-muted-foreground">
              <ShoppingBag className="w-10 h-10 mx-auto mb-3 opacity-20" />
              <p className="text-sm mb-3">لا توجد طلبات بعد</p>
              <Link href="/new-order">
                <span className="text-sm font-bold px-4 py-2 rounded-lg inline-block cursor-pointer"
                  style={{ background: "rgba(59,130,246,0.1)", color: "#60a5fa", border: "1px solid rgba(59,130,246,0.25)" }}>
                  ⚡ اطلب بوست الآن
                </span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
