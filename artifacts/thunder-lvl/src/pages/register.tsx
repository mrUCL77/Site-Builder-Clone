import { Link, useLocation } from "wouter";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Zap } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useRegister } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { ParticleBg } from "@/components/particle-bg";
import { playSuccessSound } from "@/lib/sound";

const formSchema = z.object({
  username: z.string().min(3, { message: "اسم المستخدم يجب أن يكون 3 أحرف على الأقل" }),
  password: z.string().min(6, { message: "كلمة المرور يجب أن تكون 6 أحرف على الأقل" }),
  discordUsername: z.string().optional(),
});

const fieldVariants = {
  hidden: { opacity: 0, x: 20 },
  visible: (i: number) => ({ opacity: 1, x: 0, transition: { delay: 0.25 + i * 0.1, duration: 0.45, ease: "easeOut" } }),
};

const B = "59,130,246";
const G = "34,211,238";

const FIELDS = [
  { name: "username",        label: "اسم المستخدم",           type: "text",     placeholder: "أدخل اسم المستخدم" },
  { name: "password",        label: "كلمة المرور",             type: "password", placeholder: "أدخل كلمة المرور" },
  { name: "discordUsername", label: "حساب ديسكورد (اختياري)", type: "text",     placeholder: "username (بدون @)" },
];

export function Register() {
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const { toast } = useToast();
  const registerMutation = useRegister();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { username: "", password: "", discordUsername: "" },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    registerMutation.mutate({ data: values }, {
      onSuccess: (response) => {
        playSuccessSound();
        login(response.token, response.user);
        toast({ title: "⚡ تم إنشاء الحساب!", description: "مرحباً بك في THUNDER LVL" });
        setLocation("/dashboard");
      },
      onError: (error) => {
        toast({ variant: "destructive", title: "خطأ في التسجيل", description: (error as any).data?.error || "حدث خطأ غير متوقع" });
      }
    });
  }

  return (
    <div className="min-h-screen flex items-center justify-center grid-bg relative overflow-hidden py-12" style={{ background: "#050810" }}>
      <ParticleBg count={55} />

      <div className="absolute top-[-15%] right-[-10%] w-[600px] h-[600px] rounded-full pointer-events-none"
        style={{ background: `radial-gradient(circle, rgba(${B},0.09) 0%, transparent 70%)` }} />
      <div className="absolute bottom-[-15%] left-[-10%] w-[600px] h-[600px] rounded-full pointer-events-none"
        style={{ background: `radial-gradient(circle, rgba(${G},0.06) 0%, transparent 70%)` }} />

      <div className="absolute top-0 left-0 w-32 h-32 border-l-2 border-t-2 pointer-events-none" style={{ borderColor: `rgba(${B},0.2)` }} />
      <div className="absolute bottom-0 right-0 w-32 h-32 border-r-2 border-b-2 pointer-events-none" style={{ borderColor: `rgba(${G},0.2)` }} />

      <motion.div className="w-full max-w-[440px] px-4 relative z-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <motion.div
            initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 18 }}
            className="h-16 w-16 rounded-2xl flex items-center justify-center mb-4"
            style={{
              background: `linear-gradient(135deg, #0369a1, #3b82f6 55%, #22d3ee)`,
              boxShadow: `0 0 40px rgba(${B},0.5), 0 0 80px rgba(${B},0.2)`,
            }}
          >
            <Zap className="text-white h-9 w-9" />
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
            className="text-3xl font-black tracking-[0.22em] uppercase"
            style={{ color: "#22d3ee", textShadow: `0 0 20px rgba(${G},0.5)` }}>
            THUNDER LVL
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }}
            className="text-muted-foreground mt-1.5 text-sm tracking-wider">
            ✨ إنشاء حساب جديد (للأعضاء المدعوين)
          </motion.p>
        </div>

        {/* Card */}
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="relative rounded-2xl p-8 overflow-hidden"
          style={{
            background: "rgba(8,12,26,0.88)", backdropFilter: "blur(24px)",
            border: `1px solid rgba(${B},0.2)`,
            boxShadow: `0 0 50px rgba(${B},0.08), inset 0 1px 0 rgba(${B},0.1)`,
          }}
        >
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-px"
            style={{ background: `linear-gradient(to right, transparent, rgba(${B},0.45), transparent)` }} />

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {FIELDS.map((f, i) => (
                <motion.div key={f.name} custom={i} variants={fieldVariants} initial="hidden" animate="visible">
                  <FormField
                    control={form.control}
                    name={f.name as any}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="tracking-widest text-xs uppercase font-bold" style={{ color: `rgba(${B},0.85)` }}>
                          {f.label}
                        </FormLabel>
                        <FormControl>
                          <Input
                            type={f.type}
                            placeholder={f.placeholder}
                            className="h-12 rounded-xl text-white placeholder:text-muted-foreground/40 transition-all duration-200"
                            style={{ background: `rgba(${B},0.06)`, border: `1px solid rgba(${B},0.2)` }}
                            onFocus={e => { e.target.style.borderColor = `rgba(${B},0.6)`; e.target.style.boxShadow = `0 0 16px rgba(${B},0.2)`; }}
                            onBlur={e =>  { e.target.style.borderColor = `rgba(${B},0.2)`; e.target.style.boxShadow = "none"; }}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage className="text-red-400 text-xs" />
                      </FormItem>
                    )}
                  />
                </motion.div>
              ))}

              <motion.div custom={3} variants={fieldVariants} initial="hidden" animate="visible">
                <div className="rounded-xl p-3 text-xs flex items-start gap-2"
                  style={{ background: "rgba(88,101,242,0.08)", border: "1px solid rgba(88,101,242,0.2)" }}>
                  <span className="text-base">💙</span>
                  <p className="text-muted-foreground leading-relaxed">
                    أدخل يوزر الديسكورد لتلقي إشعارات الطلبات على <span className="text-blue-400 font-bold">THUNDERseller</span>
                  </p>
                </div>
              </motion.div>

              <motion.div custom={4} variants={fieldVariants} initial="hidden" animate="visible" className="pt-1">
                <Button
                  type="submit"
                  className="w-full h-12 text-base font-black uppercase tracking-wider shimmer-btn rounded-xl border-0 hover:scale-[1.02] transition-all duration-200"
                  style={{
                    background: `linear-gradient(135deg, #0369a1 0%, #3b82f6 50%, #22d3ee 100%)`,
                    boxShadow: registerMutation.isPending ? "none" : `0 0 25px rgba(${B},0.4)`,
                    color: "white",
                  }}
                  disabled={registerMutation.isPending}
                >
                  <AnimatePresence mode="wait">
                    {registerMutation.isPending ? (
                      <motion.div key="l" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2">
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        جاري الإنشاء...
                      </motion.div>
                    ) : (
                      <motion.span key="t" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        ⚡ إنشاء الحساب
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Button>
              </motion.div>
            </form>
          </Form>
        </motion.div>
      </motion.div>
    </div>
  );
}
