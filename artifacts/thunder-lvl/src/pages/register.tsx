import { Link, useLocation } from "wouter";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Zap, Globe } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useRegister } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  username: z.string().min(3, { message: "اسم المستخدم يجب أن يكون 3 أحرف على الأقل" }),
  password: z.string().min(6, { message: "كلمة المرور يجب أن تكون 6 أحرف على الأقل" }),
  discordUsername: z.string().optional(),
});

export function Register() {
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const { toast } = useToast();
  const registerMutation = useRegister();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: "",
      password: "",
      discordUsername: "",
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    registerMutation.mutate({ data: values }, {
      onSuccess: (response) => {
        login(response.token, response.user);
        toast({
          title: "تم إنشاء الحساب",
          description: "مرحباً بك في THUNDER LVL",
        });
        setLocation("/dashboard");
      },
      onError: (error) => {
        toast({
          variant: "destructive",
          title: "خطأ في التسجيل",
          description: error.data?.error || "حدث خطأ غير متوقع",
        });
      }
    });
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#08080f] grid-bg relative overflow-hidden py-12">
      {/* Background Effects */}
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-purple-600/10 blur-[150px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-amber-500/10 blur-[150px] rounded-full pointer-events-none"></div>
      
      <div className="absolute top-6 right-6 z-20">
        <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-white">
          <Globe className="h-4 w-4 ml-2" />
          العربية / EN
        </Button>
      </div>

      <motion.div 
        className="w-full max-w-[420px] p-8 relative z-10"
        style={{ animation: 'float 6s ease-in-out infinite' }}
      >
        <div className="flex flex-col items-center mb-8">
          <motion.div 
            className="h-16 w-16 rounded-2xl bg-gradient-to-br from-purple-600 to-amber-500 flex items-center justify-center mb-4"
            animate={{ boxShadow: ["0 0 20px rgba(124,58,237,0.5)", "0 0 40px rgba(245,158,11,0.6)", "0 0 20px rgba(124,58,237,0.5)"] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <Zap className="text-white h-8 w-8" />
          </motion.div>
          <h1 className="text-3xl font-black text-amber-500 tracking-[0.2em] uppercase">THUNDER LVL</h1>
          <p className="text-muted-foreground mt-2 font-medium text-sm">بوابة البوستنج الاحترافية</p>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 40, scale: 0.97 }} 
          animate={{ opacity: 1, y: 0, scale: 1 }} 
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="bg-[#0d0d18]/80 backdrop-blur-xl border border-amber-500/20 rounded-2xl p-8 glow-gold"
        >
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
                <FormField
                  control={form.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-amber-400/80 tracking-widest text-xs uppercase">اسم المستخدم</FormLabel>
                      <FormControl>
                        <Input placeholder="أدخل اسم المستخدم" className="bg-black/60 border-amber-900/30 focus-visible:border-amber-500/50 focus-visible:ring-amber-500/20 h-12 rounded-xl text-white placeholder:text-muted-foreground/50" {...field} />
                      </FormControl>
                      <FormMessage className="text-red-400" />
                    </FormItem>
                  )}
                />
              </motion.div>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-amber-400/80 tracking-widest text-xs uppercase">كلمة المرور</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="أدخل كلمة المرور" className="bg-black/60 border-amber-900/30 focus-visible:border-amber-500/50 focus-visible:ring-amber-500/20 h-12 rounded-xl text-white placeholder:text-muted-foreground/50" {...field} />
                      </FormControl>
                      <FormMessage className="text-red-400" />
                    </FormItem>
                  )}
                />
              </motion.div>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
                <FormField
                  control={form.control}
                  name="discordUsername"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-amber-400/80 tracking-widest text-xs uppercase">حساب ديسكورد (اختياري)</FormLabel>
                      <FormControl>
                        <Input placeholder="User#1234" className="bg-black/60 border-amber-900/30 focus-visible:border-amber-500/50 focus-visible:ring-amber-500/20 h-12 rounded-xl text-white placeholder:text-muted-foreground/50" {...field} />
                      </FormControl>
                      <FormMessage className="text-red-400" />
                    </FormItem>
                  )}
                />
              </motion.div>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
                <Button 
                  type="submit" 
                  className="w-full h-12 text-md font-bold bg-gradient-to-r from-amber-500 to-amber-600 text-black shimmer-btn rounded-xl shadow-[0_0_20px_rgba(245,158,11,0.3)] transition-all hover:scale-[1.02]"
                  disabled={registerMutation.isPending}
                >
                  <AnimatePresence mode="wait">
                    {registerMutation.isPending ? (
                      <motion.div
                        key="loading"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex items-center justify-center"
                      >
                        <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin"></div>
                      </motion.div>
                    ) : (
                      <motion.span
                        key="text"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                      >
                        إنشاء حساب
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Button>
              </motion.div>
            </form>
          </Form>

          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            transition={{ delay: 0.5 }}
            className="mt-8 text-center text-sm"
          >
            <p className="text-muted-foreground">
              لديك حساب بالفعل؟{" "}
              <Link href="/login" className="text-amber-500 font-bold hover:text-amber-400 transition-colors uppercase tracking-wide text-xs ml-1">
                تسجيل الدخول
              </Link>
            </p>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}
