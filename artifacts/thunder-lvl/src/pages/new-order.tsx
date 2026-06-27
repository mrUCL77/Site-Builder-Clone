import { useState, useEffect } from "react";
import { useLocation, useSearch } from "wouter";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Gamepad2, ArrowRight, Wallet, Target, User } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useListServices, getListServicesQueryKey, useCreateOrder } from "@workspace/api-client-react";

const formSchema = z.object({
  serviceId: z.string({ required_error: "يرجى اختيار الخدمة" }),
  gameUsername: z.string().min(2, { message: "اسم الحساب في اللعبة مطلوب" }),
  currentRank: z.string().optional(),
  targetRank: z.string().optional(),
  notes: z.string().optional(),
});

export function NewOrder() {
  const [, setLocation] = useLocation();
  const searchString = useSearch();
  const searchParams = new URLSearchParams(searchString);
  const defaultServiceId = searchParams.get("serviceId") || "";
  
  const { toast } = useToast();
  const createOrderMutation = useCreateOrder();
  
  const { data: services, isLoading: servicesLoading } = useListServices({
    query: { queryKey: getListServicesQueryKey() }
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      serviceId: defaultServiceId,
      gameUsername: "",
      currentRank: "",
      targetRank: "",
      notes: "",
    },
  });

  // When services load and there's a default, or when user selects a service
  const selectedServiceId = form.watch("serviceId");
  const selectedService = services?.find(s => s.id.toString() === selectedServiceId);

  useEffect(() => {
    if (defaultServiceId && services?.length) {
      form.setValue("serviceId", defaultServiceId);
    }
  }, [defaultServiceId, services, form]);

  function onSubmit(values: z.infer<typeof formSchema>) {
    createOrderMutation.mutate({ 
      data: {
        ...values,
        serviceId: parseInt(values.serviceId)
      } 
    }, {
      onSuccess: (order) => {
        toast({
          title: "تم تأكيد الطلب بنجاح",
          description: `تم إنشاء طلبك برقم #${order.id}`,
        });
        setLocation(`/orders/${order.id}`);
      },
      onError: (error) => {
        toast({
          variant: "destructive",
          title: "حدث خطأ",
          description: error.data?.error || "لم نتمكن من إنشاء الطلب",
        });
      }
    });
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-4xl mx-auto">
      <Button variant="ghost" className="text-muted-foreground hover:text-white px-0" onClick={() => setLocation('/services')}>
        <ArrowRight className="w-4 h-4 ml-2" />
        العودة للخدمات
      </Button>

      <div>
        <h1 className="text-3xl font-black text-white tracking-tight">إنشاء طلب جديد</h1>
        <p className="text-muted-foreground mt-2">قم بتعبئة بيانات الحساب والرانك المطلوب بدقة.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <Card className="bg-card/50 border-white/5 backdrop-blur-sm">
            <CardContent className="p-8">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  
                  <FormField
                    control={form.control}
                    name="serviceId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-white">الخدمة المطلوبة</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value} disabled={servicesLoading}>
                          <FormControl>
                            <SelectTrigger className="bg-black/40 border-white/10 h-12">
                              <SelectValue placeholder={servicesLoading ? "جاري تحميل الخدمات..." : "اختر الخدمة..."} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="bg-card border-white/10">
                            {services?.filter(s => s.isActive).map(service => (
                              <SelectItem key={service.id} value={service.id.toString()}>
                                {service.game} - {service.name} (${service.price})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="pt-4 border-t border-white/5">
                    <h3 className="font-bold mb-4 flex items-center gap-2">
                      <User className="w-5 h-5 text-primary" />
                      بيانات الحساب
                    </h3>
                    <FormField
                      control={form.control}
                      name="gameUsername"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-white/80">اسم الحساب (ID/Riot/Tag)</FormLabel>
                          <FormControl>
                            <Input placeholder="أدخل اسم الحساب في اللعبة" className="bg-black/40 border-white/10 h-12 focus-visible:ring-primary" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="pt-4 border-t border-white/5">
                    <h3 className="font-bold mb-4 flex items-center gap-2">
                      <Target className="w-5 h-5 text-primary" />
                      تفاصيل الرانك
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="currentRank"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-white/80">الرانك الحالي</FormLabel>
                            <FormControl>
                              <Input placeholder="مثال: Silver 2" className="bg-black/40 border-white/10 h-12" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="targetRank"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-white/80">الرانك المطلوب</FormLabel>
                            <FormControl>
                              <Input placeholder="مثال: Platinum 1" className="bg-black/40 border-white/10 h-12" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>

                  <div className="pt-4 border-t border-white/5">
                    <FormField
                      control={form.control}
                      name="notes"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-white/80">ملاحظات إضافية (اختياري)</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="أي معلومات إضافية للبوستر (مثل: أوقات اللعب المفضلة، أبطال مفضلين...)" 
                              className="bg-black/40 border-white/10 min-h-[100px] resize-y focus-visible:ring-primary" 
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                </form>
              </Form>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-8 space-y-6">
            <Card className="bg-card/80 border-blue-500/20 shadow-[0_0_30px_rgba(59,130,246,0.12)]">
              <CardContent className="p-6">
                <h3 className="font-bold text-lg border-b border-white/10 pb-4 mb-4 flex items-center gap-2">
                  <Wallet className="w-5 h-5 text-accent" />
                  ملخص الطلب
                </h3>
                
                {selectedService ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                       <div className="w-12 h-12 rounded bg-black/50 flex items-center justify-center overflow-hidden border border-white/10">
                         {selectedService.imageUrl ? (
                           <img src={selectedService.imageUrl} alt={selectedService.game} className="w-full h-full object-cover" />
                         ) : (
                           <Gamepad2 className="w-6 h-6 text-muted-foreground" />
                         )}
                       </div>
                       <div>
                         <div className="font-bold">{selectedService.name}</div>
                         <div className="text-sm text-muted-foreground">{selectedService.game}</div>
                       </div>
                    </div>
                    
                    <div className="flex justify-between items-center pt-4 border-t border-white/10">
                      <span className="text-muted-foreground">الإجمالي</span>
                      <span className="text-2xl font-black text-white">${selectedService.price}</span>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-6 text-muted-foreground text-sm">
                    يرجى اختيار خدمة لرؤية الملخص
                  </div>
                )}
                
                <Button 
                  className="w-full mt-6 bg-primary hover:bg-primary/90 h-12 font-bold text-lg"
                  onClick={form.handleSubmit(onSubmit)}
                  disabled={createOrderMutation.isPending || !selectedService}
                >
                  {createOrderMutation.isPending ? "جاري التأكيد..." : "تأكيد الطلب"}
                </Button>
              </CardContent>
            </Card>
            
            <div className="bg-accent/10 border border-accent/20 rounded-xl p-4 text-sm text-accent/90">
              <strong>ملاحظة:</strong> يتم تشفير بيانات حسابك وتكون مرئية فقط للبوستر المخصص لطلبك.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
