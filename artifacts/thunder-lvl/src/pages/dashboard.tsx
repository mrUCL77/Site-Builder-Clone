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
      case 'in_progress': return <span className="px-2.5 py-1 text-xs rounded-full bg-primary/10 text-primary border border-primary/20">جاري</span>;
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
          <h1 className="text-3xl font-black text-white tracking-tight">مرحباً، <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">{user?.username}</span></h1>
          <p className="text-muted-foreground mt-2">نظرة عامة على نشاطك وطلبات البوستنج الخاصة بك.</p>
        </div>
        <Link href="/new-order" className="bg-primary hover:bg-primary/90 text-white px-6 py-2.5 rounded-lg font-bold shadow-[0_0_15px_rgba(124,58,237,0.3)] transition-all flex items-center gap-2">
          طلب جديد
        </Link>
      </div>

      {statsLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 bg-card rounded-xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-card/50 border-white/5 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">إجمالي الطلبات</CardTitle>
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                <ShoppingBag className="w-4 h-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats?.totalOrders || 0}</div>
            </CardContent>
          </Card>
          <Card className="bg-card/50 border-white/5 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">طلبات نشطة</CardTitle>
              <div className="w-8 h-8 rounded-full bg-yellow-500/20 flex items-center justify-center text-yellow-500">
                <Play className="w-4 h-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats?.activeOrders || 0}</div>
            </CardContent>
          </Card>
          <Card className="bg-card/50 border-white/5 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">طلبات مكتملة</CardTitle>
              <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center text-green-500">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats?.completedOrders || 0}</div>
            </CardContent>
          </Card>
          <Card className="bg-card/50 border-white/5 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">إجمالي المدفوعات</CardTitle>
              <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center text-accent">
                <Wallet className="w-4 h-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">${stats?.totalSpent?.toFixed(2) || '0.00'}</div>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="mt-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-white">أحدث الطلبات</h2>
          <Link href="/orders" className="text-sm text-primary hover:text-primary/80 flex items-center gap-1 font-medium transition-colors">
            عرض الكل
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>

        <div className="bg-card/50 border border-white/5 rounded-xl overflow-hidden backdrop-blur-sm">
          {ordersLoading ? (
            <div className="p-6 space-y-4">
              {[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full bg-white/5" />)}
            </div>
          ) : recentOrders.length > 0 ? (
            <div className="divide-y divide-white/5">
              {recentOrders.map(order => (
                <Link key={order.id} href={`/orders/${order.id}`} className="flex items-center justify-between p-4 hover:bg-white/5 transition-colors cursor-pointer group">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-lg bg-black/40 border border-white/10 flex items-center justify-center overflow-hidden">
                      {order.service?.imageUrl ? (
                        <img src={order.service.imageUrl} alt={order.service.game} className="w-full h-full object-cover" />
                      ) : (
                        <Gamepad2 className="w-6 h-6 text-muted-foreground" />
                      )}
                    </div>
                    <div>
                      <h4 className="font-bold text-white group-hover:text-primary transition-colors">{order.service?.name}</h4>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                        <span className="font-medium text-accent">{order.service?.game}</span>
                        <span>•</span>
                        <span>{format(new Date(order.createdAt), "dd MMM yyyy", { locale: ar })}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-left hidden sm:block">
                      <div className="font-bold">${order.totalPrice}</div>
                      <div className="text-xs text-muted-foreground">المبلغ</div>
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
              <Link href="/services" className="inline-block mt-4 text-primary hover:underline">
                تصفح الخدمات
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
