import { useEffect, useState, useRef } from "react";
import { useAuth } from "@/lib/auth";
import { 
  useGetDashboardStats, getGetDashboardStatsQueryKey,
  useListOrders, getListOrdersQueryKey
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { 
  ShoppingBag, 
  Play, 
  CheckCircle2, 
  Wallet,
  ArrowLeft,
  Gamepad2
} from "lucide-react";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { motion } from "framer-motion";

function CountUp({ end, prefix = "", suffix = "", decimals = 0 }: { end: number, prefix?: string, suffix?: string, decimals?: number }) {
  const [count, setCount] = useState(0);
  const countRef = useRef(0);
  const startTime = useRef<number | null>(null);

  useEffect(() => {
    const duration = 1500; // 1.5 seconds
    
    const animate = (timestamp: number) => {
      if (!startTime.current) startTime.current = timestamp;
      const progress = timestamp - startTime.current;
      
      const easeOutQuart = 1 - Math.pow(1 - Math.min(progress / duration, 1), 4);
      const currentCount = end * easeOutQuart;
      
      countRef.current = currentCount;
      setCount(currentCount);

      if (progress < duration) {
        requestAnimationFrame(animate);
      } else {
        setCount(end);
      }
    };

    requestAnimationFrame(animate);
    return () => { startTime.current = null; };
  }, [end]);

  return <span>{prefix}{count.toFixed(decimals)}{suffix}</span>;
}

export function Dashboard() {
  const { user } = useAuth();
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats({
    query: { queryKey: getGetDashboardStatsQueryKey() }
  });
  const { data: orders, isLoading: ordersLoading } = useListOrders({
    query: { queryKey: getListOrdersQueryKey() }
  });

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'pending': return <span className="px-2.5 py-1 text-xs rounded-full bg-yellow-500/10 text-yellow-500 border border-yellow-500/20">قيد الانتظار</span>;
      case 'in_progress': return <span className="px-2.5 py-1 text-xs rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20">جاري</span>;
      case 'completed': return <span className="px-2.5 py-1 text-xs rounded-full bg-green-500/10 text-green-500 border border-green-500/20">مكتمل</span>;
      case 'cancelled': return <span className="px-2.5 py-1 text-xs rounded-full bg-red-500/10 text-red-500 border border-red-500/20">ملغي</span>;
      default: return <span className="px-2.5 py-1 text-xs rounded-full bg-gray-500/10 text-gray-400 border border-gray-500/20">غير معروف</span>;
    }
  };

  const recentOrders = orders?.slice(0, 5) || [];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">مرحباً، <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 to-yellow-300">{user?.username}</span></h1>
          <p className="text-muted-foreground mt-2">نظرة عامة على نشاطك وطلبات البوستنج الخاصة بك.</p>
        </div>
        <Link href="/new-order" className="btn-gold px-6 py-2.5 rounded-xl font-bold shadow-[0_0_20px_rgba(245,158,11,0.3)] transition-all flex items-center gap-2 hover:scale-[1.02]">
          طلب جديد
        </Link>
      </div>

      {statsLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 bg-[#0d0d18] rounded-xl border border-white/5" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card className="bg-[#0d0d18]/80 border-amber-900/20 backdrop-blur-xl hover:border-amber-500/30 transition-colors">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs tracking-widest uppercase font-medium text-amber-400/80">إجمالي الطلبات</CardTitle>
                <div className="w-8 h-8 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500">
                  <ShoppingBag className="w-4 h-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-white"><CountUp end={stats?.totalOrders || 0} /></div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card className="bg-[#0d0d18]/80 border-amber-900/20 backdrop-blur-xl hover:border-amber-500/30 transition-colors">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs tracking-widest uppercase font-medium text-amber-400/80">طلبات نشطة</CardTitle>
                <div className="w-8 h-8 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-400">
                  <Play className="w-4 h-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-white"><CountUp end={stats?.activeOrders || 0} /></div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Card className="bg-[#0d0d18]/80 border-amber-900/20 backdrop-blur-xl hover:border-amber-500/30 transition-colors">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs tracking-widest uppercase font-medium text-amber-400/80">طلبات مكتملة</CardTitle>
                <div className="w-8 h-8 rounded-full bg-green-500/10 flex items-center justify-center text-green-500">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-white"><CountUp end={stats?.completedOrders || 0} /></div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <Card className="bg-[#0d0d18]/80 border-amber-900/20 backdrop-blur-xl hover:border-amber-500/30 transition-colors glow-gold">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs tracking-widest uppercase font-medium text-amber-400/80">إجمالي المدفوعات</CardTitle>
                <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-400">
                  <Wallet className="w-4 h-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-amber-500"><CountUp end={stats?.totalSpent || 0} prefix="$" decimals={2} /></div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      )}

      <div className="mt-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-white">أحدث الطلبات</h2>
          <Link href="/orders" className="text-sm text-amber-500 hover:text-amber-400 flex items-center gap-1 font-medium transition-colors">
            عرض الكل
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>

        <div className="bg-[#0d0d18]/80 border border-amber-900/20 rounded-xl overflow-hidden backdrop-blur-xl shadow-lg">
          {ordersLoading ? (
            <div className="p-6 space-y-4">
              {[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full bg-white/5 rounded-lg" />)}
            </div>
          ) : recentOrders.length > 0 ? (
            <div className="divide-y divide-white/5">
              {recentOrders.map(order => (
                <Link key={order.id} href={`/orders/${order.id}`} className="flex items-center justify-between p-5 hover:bg-white/5 transition-colors cursor-pointer group">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-black/60 border border-amber-900/30 flex items-center justify-center overflow-hidden">
                      {order.service?.imageUrl ? (
                        <img src={order.service.imageUrl} alt={order.service.game} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                      ) : (
                        <Gamepad2 className="w-6 h-6 text-muted-foreground group-hover:text-amber-500 transition-colors" />
                      )}
                    </div>
                    <div>
                      <h4 className="font-bold text-white group-hover:text-amber-500 transition-colors">{order.service?.name}</h4>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                        <span className="font-medium text-purple-400">{order.service?.game}</span>
                        <span>•</span>
                        <span>{format(new Date(order.createdAt), "dd MMM yyyy", { locale: ar })}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-left hidden sm:block">
                      <div className="font-bold text-amber-500">${order.totalPrice}</div>
                      <div className="text-xs tracking-widest uppercase text-muted-foreground">المبلغ</div>
                    </div>
                    {getStatusBadge(order.status)}
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center text-muted-foreground">
              <ShoppingBag className="w-12 h-12 mx-auto mb-4 opacity-20" />
              <p>لا توجد طلبات حالياً.</p>
              <Link href="/services" className="inline-block mt-4 text-amber-500 hover:underline">
                تصفح الخدمات
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
