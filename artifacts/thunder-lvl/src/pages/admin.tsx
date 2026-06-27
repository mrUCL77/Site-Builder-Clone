import { useState, useRef, useEffect } from "react";
import { 
  useAdminGetStats, getAdminGetStatsQueryKey,
  useAdminListOrders, getAdminListOrdersQueryKey,
  useAdminListUsers, getAdminListUsersQueryKey,
  useAdminUpdateOrderStatus, useAdminConfirmPayment,
  useAdminListConversations, getAdminListConversationsQueryKey,
  useAdminGetConversationMessages, getAdminGetConversationMessagesQueryKey,
  useAdminReplyToConversation, useAdminResolveConversation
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
import { 
  ShieldAlert, Users, ShoppingBag, DollarSign, Activity, CheckCircle2, 
  MessageCircle, Send, Bot, User, AlertCircle, CreditCard, Lock
} from "lucide-react";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

// ─────────────────────────────────────────────
// Chat Panel (Admin side)
// ─────────────────────────────────────────────
function AdminChatPanel() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [selectedConvId, setSelectedConvId] = useState<number | null>(null);
  const [replyText, setReplyText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: conversations = [], isLoading: convsLoading } = useAdminListConversations({
    query: { queryKey: getAdminListConversationsQueryKey(), refetchInterval: 8000 }
  });

  const { data: messages = [], isLoading: msgsLoading } = useAdminGetConversationMessages(
    selectedConvId ?? 0,
    {
      query: {
        queryKey: getAdminGetConversationMessagesQueryKey(selectedConvId ?? 0),
        enabled: !!selectedConvId,
        refetchInterval: 5000,
      }
    }
  );

  const replyMutation = useAdminReplyToConversation();
  const resolveMutation = useAdminResolveConversation();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleReply = () => {
    if (!replyText.trim() || !selectedConvId) return;
    const content = replyText.trim();
    setReplyText("");
    replyMutation.mutate(
      { id: selectedConvId, data: { content } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getAdminGetConversationMessagesQueryKey(selectedConvId) });
          queryClient.invalidateQueries({ queryKey: getAdminListConversationsQueryKey() });
        },
        onError: () => toast({ variant: "destructive", title: "خطأ", description: "لم يُرسل الرد" }),
      }
    );
  };

  const handleResolve = (id: number) => {
    resolveMutation.mutate({ id }, {
      onSuccess: () => {
        toast({ title: "تم الإغلاق", description: "تم إغلاق المحادثة" });
        queryClient.invalidateQueries({ queryKey: getAdminListConversationsQueryKey() });
        if (selectedConvId === id) setSelectedConvId(null);
      }
    });
  };

  return (
    <div className="grid grid-cols-[280px_1fr] gap-4 h-[600px]">
      {/* Conversations list */}
      <Card className="bg-card/50 border-white/5 overflow-hidden flex flex-col">
        <CardHeader className="pb-3 border-b border-white/5">
          <CardTitle className="text-sm font-bold text-muted-foreground uppercase tracking-widest">
            المحادثات ({conversations.length})
          </CardTitle>
        </CardHeader>
        <div className="flex-1 overflow-y-auto">
          {convsLoading ? (
            <div className="p-3 space-y-2">
              {[1,2,3].map(i => <Skeleton key={i} className="h-16 bg-white/5 rounded-lg" />)}
            </div>
          ) : conversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-2 text-muted-foreground p-4 text-center">
              <MessageCircle className="h-8 w-8 opacity-30" />
              <p className="text-xs">لا توجد محادثات بعد</p>
            </div>
          ) : (
            <div className="p-2 space-y-1">
              {(conversations as any[]).map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => setSelectedConvId(conv.id)}
                  className={cn(
                    "w-full text-right p-3 rounded-xl transition-all",
                    selectedConvId === conv.id
                      ? "bg-purple-600/20 border border-purple-500/30"
                      : "hover:bg-white/5 border border-transparent"
                  )}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <div className="h-7 w-7 rounded-full bg-blue-900/50 flex items-center justify-center text-blue-400 font-bold text-xs flex-shrink-0">
                      {(conv.username as string)?.charAt(0).toUpperCase()}
                    </div>
                    <span className="font-bold text-white text-sm truncate">{conv.username}</span>
                    {conv.isResolved && (
                      <span className="text-[10px] bg-green-500/10 text-green-400 border border-green-500/20 px-1.5 py-0.5 rounded-full mr-auto">مغلق</span>
                    )}
                  </div>
                  {conv.lastMessage && (
                    <p className="text-xs text-muted-foreground truncate pr-9">{conv.lastMessage}</p>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </Card>

      {/* Message view */}
      <Card className="bg-card/50 border-white/5 overflow-hidden flex flex-col">
        {!selectedConvId ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-3 text-muted-foreground">
            <MessageCircle className="h-12 w-12 opacity-20" />
            <p className="text-sm">اختر محادثة من القائمة</p>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-full bg-blue-900/50 flex items-center justify-center text-blue-400 font-bold text-sm">
                  {(conversations as any[]).find(c => c.id === selectedConvId)?.username?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-bold text-white text-sm">
                    {(conversations as any[]).find(c => c.id === selectedConvId)?.username}
                  </p>
                  <p className="text-[10px] text-muted-foreground">محادثة #{selectedConvId}</p>
                </div>
              </div>
              <button
                onClick={() => handleResolve(selectedConvId)}
                disabled={resolveMutation.isPending || (conversations as any[]).find(c => c.id === selectedConvId)?.isResolved}
                className="text-xs px-3 py-1.5 rounded-lg bg-green-500/10 text-green-400 border border-green-500/20 hover:bg-green-500/20 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                ✓ إغلاق المحادثة
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {msgsLoading ? (
                <div className="space-y-3">
                  {[1,2,3].map(i => <Skeleton key={i} className="h-12 w-3/4 bg-white/5 rounded-xl" />)}
                </div>
              ) : (messages as any[]).length === 0 ? (
                <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
                  لا توجد رسائل
                </div>
              ) : (
                (messages as any[]).map((msg) => (
                  <div
                    key={msg.id}
                    className={cn("flex gap-2", msg.isFromBot || msg.isFromAdmin ? "flex-row" : "flex-row-reverse")}
                  >
                    <div className={cn(
                      "h-7 w-7 rounded-full flex-shrink-0 flex items-center justify-center text-xs",
                      msg.isFromBot ? "bg-purple-900/50 text-purple-400" :
                      msg.isFromAdmin ? "bg-amber-900/50 text-amber-400" :
                      "bg-blue-900/50 text-blue-400"
                    )}>
                      {msg.isFromBot ? <Bot className="h-4 w-4" /> : msg.isFromAdmin ? "⚡" : <User className="h-4 w-4" />}
                    </div>
                    <div className={cn(
                      "max-w-[70%] rounded-2xl px-3 py-2 text-xs leading-relaxed whitespace-pre-wrap",
                      msg.isFromBot ? "bg-purple-900/20 border border-purple-500/10 text-white rounded-tr-sm" :
                      msg.isFromAdmin ? "bg-amber-900/20 border border-amber-500/20 text-amber-100 rounded-tr-sm" :
                      "bg-blue-600/15 border border-blue-500/10 text-white rounded-tl-sm"
                    )}>
                      {msg.isFromBot && <p className="text-purple-400 font-bold text-[10px] mb-1">🤖 بوت</p>}
                      {msg.isFromAdmin && <p className="text-amber-400 font-bold text-[10px] mb-1">⚡ أنت (THUNDER LVL)</p>}
                      {msg.content}
                    </div>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Reply input */}
            {!(conversations as any[]).find(c => c.id === selectedConvId)?.isResolved && (
              <div className="p-3 border-t border-white/5 bg-black/20 flex gap-2 items-end">
                <textarea
                  value={replyText}
                  onChange={e => setReplyText(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleReply(); }}}
                  placeholder="اكتب ردك على العميل..."
                  rows={1}
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white placeholder:text-muted-foreground resize-none outline-none focus:border-amber-500/50 transition-colors"
                  style={{ minHeight: "36px", maxHeight: "100px" }}
                />
                <button
                  onClick={handleReply}
                  disabled={!replyText.trim() || replyMutation.isPending}
                  className="h-9 w-9 rounded-xl bg-gradient-to-br from-amber-500 to-purple-600 flex items-center justify-center text-white disabled:opacity-40 hover:shadow-[0_0_16px_rgba(245,158,11,0.4)] transition-shadow flex-shrink-0"
                >
                  <Send className="h-4 w-4" style={{ transform: "scaleX(-1)" }} />
                </button>
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  );
}

// ─────────────────────────────────────────────
// Payment Methods Info
// ─────────────────────────────────────────────
const PAYMENT_METHODS: Record<string, { label: string; icon: string; instructions: string; region: "egypt" | "intl" }> = {
  vodafone_cash: { label: "فودافون كاش", icon: "📱", instructions: "ابعت المبلغ على الرقم: 01001234567 — واذكر رقم طلبك في الرسالة.", region: "egypt" },
  instapay: { label: "انستاباي", icon: "💸", instructions: "اتحول على الـ IPA: thunderlvl@instapay — واذكر رقم طلبك.", region: "egypt" },
  fawry: { label: "فوري", icon: "🟡", instructions: "ادفع من أي منفذ فوري — كود الدفع: 12345678. احتفظ بإيصال الدفع.", region: "egypt" },
  bank_transfer: { label: "تحويل بنكي", icon: "🏦", instructions: "البنك الأهلي — رقم الحساب: 1234567890 — اسم الحساب: THUNDER LVL.", region: "egypt" },
  paypal: { label: "PayPal", icon: "🅿️", instructions: "ابعت على: thunderlvl@paypal.com — Friends & Family فقط.", region: "intl" },
  wise: { label: "Wise", icon: "🌍", instructions: "ابعت على الـ email: thunderlvl@wise.com — اذكر رقم طلبك.", region: "intl" },
  usdt: { label: "USDT (TRC20)", icon: "₮", instructions: "المحفظة: TxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxR — شبكة TRC20 فقط.", region: "intl" },
  binance: { label: "Binance Pay", icon: "🔶", instructions: "Binance ID: 123456789 — ابعت USDT أو BUSD.", region: "intl" },
};

// ─────────────────────────────────────────────
// Admin Panel
// ─────────────────────────────────────────────
export function AdminPanel() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("overview");
  const [confirmPaymentId, setConfirmPaymentId] = useState<number | null>(null);
  const [accountDetailsInput, setAccountDetailsInput] = useState("");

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
  const confirmPaymentMutation = useAdminConfirmPayment();

  const handleStatusChange = (orderId: number, newStatus: any) => {
    updateStatusMutation.mutate({ id: orderId, data: { status: newStatus } }, {
      onSuccess: () => {
        toast({ title: "تم التحديث", description: "تم تحديث حالة الطلب بنجاح" });
        queryClient.invalidateQueries({ queryKey: getAdminListOrdersQueryKey() });
        queryClient.invalidateQueries({ queryKey: getAdminGetStatsQueryKey() });
      },
      onError: () => toast({ variant: "destructive", title: "خطأ", description: "لم يتم تحديث الحالة" })
    });
  };

  const handleConfirmPayment = (orderId: number) => {
    confirmPaymentMutation.mutate(
      { id: orderId, data: { accountDetails: accountDetailsInput || undefined } },
      {
        onSuccess: () => {
          toast({ title: "✅ تم تأكيد الدفع", description: "سيتم إبلاغ العميل على ديسكورد" });
          queryClient.invalidateQueries({ queryKey: getAdminListOrdersQueryKey() });
          queryClient.invalidateQueries({ queryKey: getAdminGetStatsQueryKey() });
          setConfirmPaymentId(null);
          setAccountDetailsInput("");
        },
        onError: () => toast({ variant: "destructive", title: "خطأ", description: "لم يتم تأكيد الدفع" })
      }
    );
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
      case 'in_progress': return 'bg-primary/10 text-primary border-primary/20';
      case 'completed': return 'bg-green-500/10 text-green-500 border-green-500/20';
      case 'cancelled': return 'bg-red-500/10 text-red-500 border-red-500/20';
      default: return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
    }
  };

  const getPaymentStatusBadge = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-green-500/10 text-green-400 border-green-500/20';
      case 'pending_verification': return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
      case 'unpaid': return 'bg-red-500/10 text-red-400 border-red-500/20';
      default: return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
    }
  };

  const paymentStatusLabel = (s: string) => s === 'paid' ? 'مدفوع' : s === 'pending_verification' ? 'تحقق معلق' : 'غير مدفوع';
  const orderStatusLabel = (s: string) => s === 'pending' ? 'انتظار' : s === 'in_progress' ? 'جاري' : s === 'completed' ? 'مكتمل' : 'ملغي';

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
          <ShieldAlert className="text-destructive h-8 w-8" />
          لوحة <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">الإدارة</span>
        </h1>
        <p className="text-muted-foreground mt-2">إدارة كاملة للنظام، الطلبات، المستخدمين، والمحادثات.</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
        <TabsList className="bg-card/50 border border-white/5 h-12 flex-wrap">
          <TabsTrigger value="overview" className="data-[state=active]:bg-primary data-[state=active]:text-white">نظرة عامة</TabsTrigger>
          <TabsTrigger value="orders" className="data-[state=active]:bg-primary data-[state=active]:text-white">الطلبات</TabsTrigger>
          <TabsTrigger value="payments" className="data-[state=active]:bg-amber-500 data-[state=active]:text-black">
            💰 الدفعات
            {stats?.pendingPayments ? (
              <span className="mr-1.5 bg-amber-500/30 text-amber-300 text-[10px] px-1.5 py-0.5 rounded-full">{stats.pendingPayments}</span>
            ) : null}
          </TabsTrigger>
          <TabsTrigger value="chat" className="data-[state=active]:bg-purple-600 data-[state=active]:text-white">💬 الشات</TabsTrigger>
          <TabsTrigger value="users" className="data-[state=active]:bg-primary data-[state=active]:text-white">المستخدمين</TabsTrigger>
        </TabsList>

        {/* ── Overview ── */}
        <TabsContent value="overview" className="space-y-8">
          {statsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1,2,3,4,5,6].map(i => <Skeleton key={i} className="h-32 bg-card rounded-xl" />)}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { label: "إجمالي العوائد", value: `${stats?.totalRevenue?.toFixed(2) || '0.00'} EGP`, icon: DollarSign, color: "text-green-500" },
                { label: "إجمالي الطلبات", value: stats?.totalOrders || 0, icon: ShoppingBag, color: "text-primary" },
                { label: "المستخدمين", value: stats?.totalUsers || 0, icon: Users, color: "text-accent" },
                { label: "طلبات انتظار", value: stats?.pendingOrders || 0, icon: ShieldAlert, color: "text-yellow-500" },
                { label: "طلبات جارية", value: stats?.activeOrders || 0, icon: Activity, color: "text-primary" },
                { label: "مكتملة", value: stats?.completedOrders || 0, icon: CheckCircle2, color: "text-green-500" },
              ].map(({ label, value, icon: Icon, color }) => (
                <Card key={label} className="bg-card/50 border-white/5 backdrop-blur-sm">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
                    <Icon className={`h-4 w-4 ${color}`} />
                  </CardHeader>
                  <CardContent>
                    <div className={`text-3xl font-bold ${color}`}>{value}</div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* ── Orders ── */}
        <TabsContent value="orders">
          <Card className="bg-card/50 border-white/5 backdrop-blur-sm overflow-hidden">
            {ordersLoading ? (
              <div className="p-6 space-y-4">{[1,2,3,4].map(i => <Skeleton key={i} className="h-12 w-full bg-white/5" />)}</div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader className="bg-black/40">
                    <TableRow className="border-white/5 hover:bg-transparent">
                      <TableHead className="text-right">الطلب</TableHead>
                      <TableHead className="text-right">الخدمة</TableHead>
                      <TableHead className="text-right">السعر</TableHead>
                      <TableHead className="text-right">الحالة</TableHead>
                      <TableHead className="text-right">الدفع</TableHead>
                      <TableHead className="text-right">تغيير الحالة</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(orders || []).map(order => (
                      <TableRow key={order.id} className="border-white/5 hover:bg-white/5">
                        <TableCell className="font-medium">
                          <Link href={`/orders/${order.id}`} className="hover:text-primary transition-colors font-bold">
                            #{order.id}
                          </Link>
                          <div className="text-xs text-muted-foreground">{order.gameUsername}</div>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium text-white">{order.service?.name}</div>
                          <div className="text-xs text-muted-foreground">{order.service?.game}</div>
                        </TableCell>
                        <TableCell className="font-bold text-accent">{order.totalPrice} EGP</TableCell>
                        <TableCell>
                          <span className={`px-2.5 py-1 text-xs rounded-full border font-medium ${getStatusBadge(order.status)}`}>
                            {orderStatusLabel(order.status)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className={`px-2 py-1 text-[10px] rounded-full border font-medium ${getPaymentStatusBadge(order.paymentStatus)}`}>
                            {paymentStatusLabel(order.paymentStatus)}
                          </span>
                          {order.paymentMethod && (
                            <div className="text-[10px] text-muted-foreground mt-0.5">
                              {PAYMENT_METHODS[order.paymentMethod]?.label}
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          <Select defaultValue={order.status} onValueChange={(val) => handleStatusChange(order.id, val)}>
                            <SelectTrigger className="w-[130px] h-8 text-xs bg-black/40 border-white/10">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-card border-white/10">
                              <SelectItem value="pending">انتظار</SelectItem>
                              <SelectItem value="in_progress">جاري</SelectItem>
                              <SelectItem value="completed">مكتمل</SelectItem>
                              <SelectItem value="cancelled">إلغاء</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                      </TableRow>
                    ))}
                    {(!orders || orders.length === 0) && (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">لا توجد طلبات</TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            )}
          </Card>
        </TabsContent>

        {/* ── Payments ── */}
        <TabsContent value="payments" className="space-y-4">
          <div className="text-sm text-muted-foreground mb-2">الطلبات التي بانتظار تأكيد الدفع</div>
          {ordersLoading ? (
            <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-20 bg-card rounded-xl" />)}</div>
          ) : (
            <div className="space-y-3">
              {(orders || []).filter(o => o.paymentStatus === 'pending_verification').map(order => (
                <Card key={order.id} className="bg-card/50 border-yellow-500/20 backdrop-blur-sm">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <AlertCircle className="h-4 w-4 text-yellow-400" />
                          <span className="font-bold text-white">طلب #{order.id}</span>
                          <span className="text-xs text-muted-foreground">— {order.gameUsername}</span>
                          <span className="px-2 py-0.5 text-[10px] bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 rounded-full">بانتظار التحقق</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground mb-3">
                          <div>الخدمة: <span className="text-white">{order.service?.name} ({order.service?.game})</span></div>
                          <div>السعر: <span className="text-amber-400 font-bold">{order.totalPrice} EGP</span></div>
                          <div>طريقة الدفع: <span className="text-white">{PAYMENT_METHODS[order.paymentMethod || '']?.label || order.paymentMethod}</span></div>
                        </div>
                        {order.paymentProof && (
                          <div className="bg-black/30 rounded-lg p-3 mb-3 border border-white/5">
                            <p className="text-[10px] text-muted-foreground mb-1 font-bold">إثبات الدفع:</p>
                            <p className="text-xs text-white whitespace-pre-wrap">{order.paymentProof}</p>
                          </div>
                        )}
                        {confirmPaymentId === order.id ? (
                          <div className="space-y-2">
                            <textarea
                              value={accountDetailsInput}
                              onChange={e => setAccountDetailsInput(e.target.value)}
                              placeholder="تفاصيل الأكونت (اختياري — ستُرسل للعميل على ديسكورد)"
                              rows={2}
                              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder:text-muted-foreground resize-none outline-none focus:border-green-500/50"
                            />
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleConfirmPayment(order.id)}
                                disabled={confirmPaymentMutation.isPending}
                                className="flex-1 py-2 bg-green-500/20 text-green-400 border border-green-500/30 rounded-lg text-xs font-bold hover:bg-green-500/30 transition-colors disabled:opacity-40"
                              >
                                {confirmPaymentMutation.isPending ? "جاري..." : "✓ تأكيد الدفع"}
                              </button>
                              <button
                                onClick={() => { setConfirmPaymentId(null); setAccountDetailsInput(""); }}
                                className="px-4 py-2 bg-white/5 text-muted-foreground rounded-lg text-xs hover:bg-white/10 transition-colors"
                              >
                                إلغاء
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button
                            onClick={() => setConfirmPaymentId(order.id)}
                            className="px-4 py-2 bg-green-500/10 text-green-400 border border-green-500/20 rounded-lg text-xs font-bold hover:bg-green-500/20 transition-colors flex items-center gap-1.5"
                          >
                            <CreditCard className="h-3.5 w-3.5" />
                            تأكيد الدفع وإرسال الأكونت
                          </button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {(orders || []).filter(o => o.paymentStatus === 'pending_verification').length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                  <CheckCircle2 className="h-10 w-10 mx-auto mb-3 opacity-20" />
                  <p>لا توجد دفعات بانتظار التحقق</p>
                </div>
              )}
            </div>
          )}
        </TabsContent>

        {/* ── Chat ── */}
        <TabsContent value="chat">
          <AdminChatPanel />
        </TabsContent>

        {/* ── Users ── */}
        <TabsContent value="users" className="space-y-4">
          {/* Create Account CTA */}
          <div className="flex items-center justify-between p-5 rounded-xl"
            style={{ background: "rgba(34,211,238,0.06)", border: "1px solid rgba(34,211,238,0.2)" }}>
            <div>
              <p className="font-black text-white text-sm">➕ إنشاء حساب لعميل جديد</p>
              <p className="text-xs text-muted-foreground mt-0.5">أنت الوحيد اللي تقدر تضيف عملاء للنظام</p>
            </div>
            <Link href="/register">
              <motion.div
                whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                className="px-5 py-2.5 rounded-xl font-black text-sm cursor-pointer text-black"
                style={{ background: "linear-gradient(135deg, #0369a1, #3b82f6 50%, #22d3ee)", boxShadow: "0 0 20px rgba(59,130,246,0.35)" }}
              >
                إنشاء حساب ⚡
              </motion.div>
            </Link>
          </div>

          <Card className="bg-card/50 border-white/5 backdrop-blur-sm overflow-hidden">
            {usersLoading ? (
              <div className="p-6 space-y-4">{[1,2,3,4].map(i => <Skeleton key={i} className="h-12 w-full bg-white/5" />)}</div>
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
                    {(users || []).map(u => (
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
                        <TableCell className="text-muted-foreground text-xs">
                          {u.discordUsername ? (
                            <span className="text-indigo-400 font-medium">{u.discordUsername}</span>
                          ) : '-'}
                        </TableCell>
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
