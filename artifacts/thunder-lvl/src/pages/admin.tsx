import { useState } from "react";
import { 
  useAdminGetStats, getAdminGetStatsQueryKey,
  useAdminListOrders, getAdminListOrdersQueryKey,
  useAdminListUsers, getAdminListUsersQueryKey,
  useAdminUpdateOrderStatus
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from "@/components/ui/select";
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from "@/components/ui/table";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { ShieldAlert, Users, ShoppingBag, DollarSign, Activity, CheckCircle2 } from "lucide-react";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "wouter";

export function AdminPanel() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("overview");

  const { data: stats, isLoading: statsLoading } = useAdminGetStats({
    query: { queryKey: getAdminGetStatsQueryKey() }
  });

  const { data: orders, isLoading: ordersLoading } = useAdminListOrders({
    query: { queryKey: getAdminListOrdersQueryKey() }
  });

  const { data: users, isLoading: usersLoading } = useAdminListUsers({
    query: { queryKey: getAdminListUsersQueryKey() }
  });

  const updateStatusMutation = useAdminUpdateOrderStatus();

  const handleStatusChange = (orderId: number, newStatus: any) => {
    updateStatusMutation.mutate({ 
      id: orderId, 
      data: { status: newStatus } 
    }, {
      onSuccess: () => {
        toast({
          title: "تم التحديث",
          description: "تم تحديث حالة الطلب بنجاح",
        });
        queryClient.invalidateQueries({ queryKey: getAdminListOrdersQueryKey() });
        queryClient.invalidateQueries({ queryKey: getAdminGetStatsQueryKey() });
      },
      onError: () => {
        toast({
          variant: "destructive",
          title: "خطأ",
          description: "لم يتم تحديث الحالة",
        });
      }
    });
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'pending': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
      case 'in_progress': return 'bg-primary/10 text-primary border-primary/20';
      case 'completed': return 'bg-green-500/10 text-green-500 border-green-500/20';
      case 'cancelled': return 'bg-red-500/10 text-red-500 border-red-500/20';
      default: return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
          <ShieldAlert className="text-destructive h-8 w-8" />
          لوحة <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">الإدارة</span>
        </h1>
        <p className="text-muted-foreground mt-2">إدارة كاملة للنظام، الطلبات، والمستخدمين.</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
        <TabsList className="bg-card/50 border border-white/5 h-12">
          <TabsTrigger value="overview" className="data-[state=active]:bg-primary data-[state=active]:text-white">نظرة عامة</TabsTrigger>
          <TabsTrigger value="orders" className="data-[state=active]:bg-primary data-[state=active]:text-white">إدارة الطلبات</TabsTrigger>
          <TabsTrigger value="users" className="data-[state=active]:bg-primary data-[state=active]:text-white">المستخدمين</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-8">
          {statsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => <Skeleton key={i} className="h-32 bg-card rounded-xl" />)}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card className="bg-card/50 border-white/5 backdrop-blur-sm">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">إجمالي العوائد</CardTitle>
                  <DollarSign className="h-4 w-4 text-green-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-green-500">${stats?.totalRevenue?.toFixed(2) || '0.00'}</div>
                </CardContent>
              </Card>
              <Card className="bg-card/50 border-white/5 backdrop-blur-sm">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">إجمالي الطلبات</CardTitle>
                  <ShoppingBag className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{stats?.totalOrders || 0}</div>
                </CardContent>
              </Card>
              <Card className="bg-card/50 border-white/5 backdrop-blur-sm">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">المستخدمين</CardTitle>
                  <Users className="h-4 w-4 text-accent" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{stats?.totalUsers || 0}</div>
                </CardContent>
              </Card>
              <Card className="bg-card/50 border-white/5 backdrop-blur-sm">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">طلبات قيد الانتظار</CardTitle>
                  <ShieldAlert className="h-4 w-4 text-yellow-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-yellow-500">{stats?.pendingOrders || 0}</div>
                </CardContent>
              </Card>
              <Card className="bg-card/50 border-white/5 backdrop-blur-sm">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">طلبات جارية</CardTitle>
                  <Activity className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-primary">{stats?.activeOrders || 0}</div>
                </CardContent>
              </Card>
              <Card className="bg-card/50 border-white/5 backdrop-blur-sm">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">طلبات مكتملة</CardTitle>
                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-green-500">{stats?.completedOrders || 0}</div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        <TabsContent value="orders">
          <Card className="bg-card/50 border-white/5 backdrop-blur-sm overflow-hidden">
            {ordersLoading ? (
              <div className="p-6 space-y-4">
                {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-12 w-full bg-white/5" />)}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader className="bg-black/40">
                    <TableRow className="border-white/5 hover:bg-transparent">
                      <TableHead className="text-right">الطلب</TableHead>
                      <TableHead className="text-right">العميل</TableHead>
                      <TableHead className="text-right">الخدمة</TableHead>
                      <TableHead className="text-right">السعر</TableHead>
                      <TableHead className="text-right">التاريخ</TableHead>
                      <TableHead className="text-right">الحالة</TableHead>
                      <TableHead className="text-right">تغيير الحالة</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orders?.map(order => (
                      <TableRow key={order.id} className="border-white/5 hover:bg-white/5">
                        <TableCell className="font-medium">
                          <Link href={`/orders/${order.id}`} className="hover:text-primary transition-colors">
                            #{order.id}
                          </Link>
                        </TableCell>
                        <TableCell>{order.userId}</TableCell>
                        <TableCell>
                          <div className="font-medium text-white">{order.service?.name}</div>
                          <div className="text-xs text-muted-foreground">{order.service?.game}</div>
                        </TableCell>
                        <TableCell className="font-bold text-accent">${order.totalPrice}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {format(new Date(order.createdAt), "dd MMM yyyy", { locale: ar })}
                        </TableCell>
                        <TableCell>
                          <span className={`px-2.5 py-1 text-xs rounded-full border font-medium ${getStatusBadge(order.status)}`}>
                            {order.status === 'pending' ? 'انتظار' : order.status === 'in_progress' ? 'جاري' : order.status === 'completed' ? 'مكتمل' : 'ملغي'}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Select 
                            defaultValue={order.status} 
                            onValueChange={(val) => handleStatusChange(order.id, val)}
                          >
                            <SelectTrigger className="w-[140px] h-8 text-xs bg-black/40 border-white/10">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-card border-white/10">
                              <SelectItem value="pending">قيد الانتظار</SelectItem>
                              <SelectItem value="in_progress">جاري العمل</SelectItem>
                              <SelectItem value="completed">مكتمل</SelectItem>
                              <SelectItem value="cancelled">إلغاء</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                      </TableRow>
                    ))}
                    {(!orders || orders.length === 0) && (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                          لا توجد طلبات.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            )}
          </Card>
        </TabsContent>

        <TabsContent value="users">
          <Card className="bg-card/50 border-white/5 backdrop-blur-sm overflow-hidden">
            {usersLoading ? (
              <div className="p-6 space-y-4">
                {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-12 w-full bg-white/5" />)}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader className="bg-black/40">
                    <TableRow className="border-white/5 hover:bg-transparent">
                      <TableHead className="text-right">ID</TableHead>
                      <TableHead className="text-right">المستخدم</TableHead>
                      <TableHead className="text-right">الرتبة</TableHead>
                      <TableHead className="text-right">ديسكورد</TableHead>
                      <TableHead className="text-right">تاريخ التسجيل</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users?.map(u => (
                      <TableRow key={u.id} className="border-white/5 hover:bg-white/5">
                        <TableCell className="font-medium">#{u.id}</TableCell>
                        <TableCell className="font-bold text-white">{u.username}</TableCell>
                        <TableCell>
                          <span className={`px-2.5 py-1 text-xs rounded-full border font-medium ${
                            u.role === 'admin' ? 'bg-destructive/10 text-destructive border-destructive/20' :
                            u.role === 'booster' ? 'bg-primary/10 text-primary border-primary/20' :
                            'bg-white/5 text-muted-foreground border-white/10'
                          }`}>
                            {u.role === 'admin' ? 'مدير' : u.role === 'booster' ? 'بوستر' : 'عميل'}
                          </span>
                        </TableCell>
                        <TableCell className="text-muted-foreground">{u.discordUsername || '-'}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {format(new Date(u.createdAt), "dd MMM yyyy", { locale: ar })}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
