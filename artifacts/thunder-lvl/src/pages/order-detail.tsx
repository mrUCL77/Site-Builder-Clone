import { useGetOrder, getGetOrderQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocation, useParams } from "wouter";
import { ArrowRight, Clock, Gamepad2, Info, User, Target, ChevronDown } from "lucide-react";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { Button } from "@/components/ui/button";

export function OrderDetail() {
  const params = useParams<{ id: string }>();
  const orderId = parseInt(params.id || "0");
  const [, setLocation] = useLocation();

  const { data: order, isLoading } = useGetOrder(orderId, {
    query: { 
      queryKey: getGetOrderQueryKey(orderId),
      enabled: !!orderId 
    }
  });

  const getStatusDisplay = (status: string) => {
    switch(status) {
      case 'pending': return { label: 'قيد الانتظار', color: 'text-yellow-500', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20', step: 1 };
      case 'in_progress': return { label: 'جاري العمل', color: 'text-primary', bg: 'bg-primary/10', border: 'border-primary/20', step: 2 };
      case 'completed': return { label: 'مكتمل', color: 'text-green-500', bg: 'bg-green-500/10', border: 'border-green-500/20', step: 3 };
      case 'cancelled': return { label: 'ملغي', color: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500/20', step: 0 };
      default: return { label: 'غير معروف', color: 'text-gray-400', bg: 'bg-gray-500/10', border: 'border-gray-500/20', step: 0 };
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-32" />
        <Skeleton className="h-40 w-full" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-60 w-full" />
          <Skeleton className="h-60 w-full" />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold mb-4">الطلب غير موجود</h2>
        <Button onClick={() => setLocation('/orders')}>العودة للطلبات</Button>
      </div>
    );
  }

  const statusInfo = getStatusDisplay(order.status);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <Button variant="ghost" className="text-muted-foreground hover:text-white px-0" onClick={() => setLocation('/orders')}>
        <ArrowRight className="w-4 h-4 ml-2" />
        العودة للطلبات
      </Button>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
            طلب #{order.id}
            <span className={`text-sm px-3 py-1 rounded-full border font-medium ${statusInfo.bg} ${statusInfo.color} ${statusInfo.border}`}>
              {statusInfo.label}
            </span>
          </h1>
          <p className="text-muted-foreground mt-1 flex items-center gap-2">
            <Clock className="w-4 h-4" />
            {format(new Date(order.createdAt), "dd MMMM yyyy, h:mm a", { locale: ar })}
          </p>
        </div>
        <div className="text-right">
          <div className="text-sm text-muted-foreground">الإجمالي</div>
          <div className="text-3xl font-bold text-accent">${order.totalPrice}</div>
        </div>
      </div>

      {/* Progress Timeline */}
      {order.status !== 'cancelled' && (
        <Card className="bg-card/50 border-white/5 backdrop-blur-sm overflow-hidden">
          <CardContent className="p-8">
            <div className="relative">
              <div className="absolute top-1/2 left-0 right-0 h-1 bg-white/5 -translate-y-1/2 rounded-full"></div>
              <div 
                className="absolute top-1/2 right-0 h-1 bg-primary -translate-y-1/2 rounded-full transition-all duration-1000"
                style={{ width: statusInfo.step === 1 ? '10%' : statusInfo.step === 2 ? '50%' : '100%' }}
              ></div>
              
              <div className="relative flex justify-between">
                <div className="flex flex-col items-center gap-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 z-10 ${statusInfo.step >= 1 ? 'bg-primary border-primary text-white' : 'bg-card border-white/20 text-muted-foreground'}`}>
                    1
                  </div>
                  <span className={`text-sm font-medium ${statusInfo.step >= 1 ? 'text-white' : 'text-muted-foreground'}`}>تم الاستلام</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 z-10 ${statusInfo.step >= 2 ? 'bg-primary border-primary text-white' : 'bg-card border-white/20 text-muted-foreground'}`}>
                    2
                  </div>
                  <span className={`text-sm font-medium ${statusInfo.step >= 2 ? 'text-white' : 'text-muted-foreground'}`}>جاري العمل</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 z-10 ${statusInfo.step >= 3 ? 'bg-primary border-primary text-white' : 'bg-card border-white/20 text-muted-foreground'}`}>
                    3
                  </div>
                  <span className={`text-sm font-medium ${statusInfo.step >= 3 ? 'text-white' : 'text-muted-foreground'}`}>مكتمل</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-card/50 border-white/5 backdrop-blur-sm">
          <CardHeader className="border-b border-white/5 pb-4">
            <CardTitle className="text-lg flex items-center gap-2">
              <Gamepad2 className="w-5 h-5 text-primary" />
              تفاصيل الخدمة
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            <div className="flex items-center gap-4 p-3 bg-white/5 rounded-lg border border-white/5">
               {order.service?.imageUrl ? (
                  <img src={order.service.imageUrl} alt={order.service.game} className="w-12 h-12 rounded bg-black/50 object-cover" />
                ) : (
                  <div className="w-12 h-12 rounded bg-black/50 flex items-center justify-center">
                    <Gamepad2 className="w-6 h-6 text-muted-foreground" />
                  </div>
                )}
                <div>
                  <div className="font-bold text-white">{order.service?.name}</div>
                  <div className="text-sm text-accent">{order.service?.game}</div>
                </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div>
                <div className="text-xs text-muted-foreground mb-1">الرانك الحالي</div>
                <div className="font-medium bg-black/30 p-2 rounded border border-white/5 flex items-center gap-2">
                  <ChevronDown className="w-4 h-4 text-muted-foreground" />
                  {order.currentRank || 'غير محدد'}
                </div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">الرانك المستهدف</div>
                <div className="font-medium bg-black/30 p-2 rounded border border-white/5 flex items-center gap-2">
                  <Target className="w-4 h-4 text-primary" />
                  {order.targetRank || 'غير محدد'}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-white/5 backdrop-blur-sm">
          <CardHeader className="border-b border-white/5 pb-4">
            <CardTitle className="text-lg flex items-center gap-2">
              <User className="w-5 h-5 text-primary" />
              بيانات الحساب
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            <div>
              <div className="text-sm text-muted-foreground mb-1">اسم الحساب في اللعبة</div>
              <div className="font-medium text-white bg-black/30 p-3 rounded-lg border border-white/5">
                {order.gameUsername}
              </div>
            </div>
            
            {order.notes && (
              <div>
                <div className="text-sm text-muted-foreground mb-1 flex items-center gap-1">
                  <Info className="w-4 h-4" />
                  ملاحظات
                </div>
                <div className="text-sm text-white bg-black/30 p-4 rounded-lg border border-white/5 leading-relaxed whitespace-pre-wrap">
                  {order.notes}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
