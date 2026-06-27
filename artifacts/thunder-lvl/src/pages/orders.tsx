import { useListOrders, getListOrdersQueryKey } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { Gamepad2, ShoppingBag, ArrowLeft, Clock } from "lucide-react";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { Button } from "react-day-picker";

export function Orders() {
  const { data: orders, isLoading } = useListOrders({
    query: { queryKey: getListOrdersQueryKey() }
  });

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'pending': return <span className="px-3 py-1 text-sm rounded-full bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 font-medium">قيد الانتظار</span>;
      case 'in_progress': return <span className="px-3 py-1 text-sm rounded-full bg-primary/10 text-primary border border-primary/20 font-medium animate-pulse">جاري العمل</span>;
      case 'completed': return <span className="px-3 py-1 text-sm rounded-full bg-green-500/10 text-green-500 border border-green-500/20 font-medium">مكتمل</span>;
      case 'cancelled': return <span className="px-3 py-1 text-sm rounded-full bg-red-500/10 text-red-500 border border-red-500/20 font-medium">ملغي</span>;
      default: return <span className="px-3 py-1 text-sm rounded-full bg-gray-500/10 text-gray-400 border border-gray-500/20 font-medium">غير معروف</span>;
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">طلباتي</h1>
          <p className="text-muted-foreground mt-2">تتبع حالة طلبات البوستنج الخاصة بك.</p>
        </div>
        <Link href="/new-order" className="bg-primary hover:bg-primary/90 text-white px-6 py-2.5 rounded-lg font-bold shadow-[0_0_15px_rgba(59,130,246,0.3)] transition-all">
          طلب جديد
        </Link>
      </div>

      <div className="space-y-4">
        {isLoading ? (
          <>
            {[1, 2, 3, 4].map(i => (
              <Skeleton key={i} className="h-24 w-full bg-card rounded-xl" />
            ))}
          </>
        ) : orders && orders.length > 0 ? (
          orders.map(order => (
            <Card key={order.id} className="bg-card/50 border-white/5 hover:border-primary/30 backdrop-blur-sm transition-all overflow-hidden group">
              <Link href={`/orders/${order.id}`}>
                <CardContent className="p-0">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-6 gap-4">
                    <div className="flex items-center gap-5 w-full sm:w-auto">
                      <div className="w-14 h-14 rounded-xl bg-black/40 border border-white/10 flex items-center justify-center overflow-hidden shrink-0">
                        {order.service?.imageUrl ? (
                          <img src={order.service.imageUrl} alt={order.service.game} className="w-full h-full object-cover" />
                        ) : (
                          <Gamepad2 className="w-7 h-7 text-muted-foreground" />
                        )}
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-3">
                          <h3 className="font-bold text-lg text-white group-hover:text-primary transition-colors">
                            {order.service?.name}
                          </h3>
                          {getStatusBadge(order.status)}
                        </div>
                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                          <span className="font-medium text-accent">{order.service?.game}</span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            {format(new Date(order.createdAt), "dd MMM yyyy", { locale: ar })}
                          </span>
                          <span className="hidden sm:inline">•</span>
                          <span className="hidden sm:inline">طلب #{order.id}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-6 sm:pl-4 sm:border-l sm:border-white/10">
                      <div className="text-right">
                        <div className="text-xs text-muted-foreground mb-1">الإجمالي</div>
                        <div className="font-bold text-lg text-white">${order.totalPrice}</div>
                      </div>
                      <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-primary/20 group-hover:text-primary transition-colors">
                        <ArrowLeft className="w-5 h-5" />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Link>
            </Card>
          ))
        ) : (
          <div className="text-center py-24 bg-card/30 rounded-2xl border border-white/5">
            <ShoppingBag className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">لا توجد طلبات</h3>
            <p className="text-muted-foreground mb-6">لم تقم بأي طلبات بوستنج حتى الآن.</p>
            <Link href="/services">
              <Button className="bg-primary hover:bg-primary/90">
                تصفح الخدمات
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
