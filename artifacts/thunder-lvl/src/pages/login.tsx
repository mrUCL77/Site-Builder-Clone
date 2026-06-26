import { useState } from "react";
import { Link, useLocation } from "wouter";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Zap, Globe } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useLogin } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { ParticleBg } from "@/components/particle-bg";
import { playSuccessSound } from "@/lib/sound";

const formSchema = z.object({
  username: z.string().min(3, { message: "اسم المستخدم يجب أن يكون 3 أحرف على الأقل" }),
  password: z.string().min(6, { message: "كلمة المرور يجب أن تكون 6 أحرف على الأقل" }),
});

const cardVariants = {
  hidden: { opacity: 0, y: 60, scale: 0.92, rotateX: 8 },
  visible: { opacity: 1, y: 0, scale: 1, rotateX: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
};

const fieldVariants = {
  hidden: { opacity: 0, x: 20 },
  visible: (i: number) => ({ opacity: 1, x: 0, transition: { delay: 0.3 + i * 0.12, duration: 0.5, ease: "easeOut" } }),
};

export function Login() {
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const { toast } = useToast();
  const loginMutation = useLogin();
  const [success, setSuccess] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { username: "", password: "" },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    loginMutation.mutate({ data: values }, {
      onSuccess: (response) => {
        setSuccess(true);
        playSuccessSound();
        login(response.token, response.user);
        toast({ title: "⚡ مرحباً بك!", description: "تم تسجيل الدخول بنجاح" });
        setTimeout(() => setLocation("/dashboard"), 600);
      },
      onError: (error) => {
        toast({
          variant: "destructive",
          title: "خطأ في تسجيل الدخول",
          description: (error as any).data?.error || "حدث خطأ غير متوقع",
        });
      }
    });
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#030309] grid-bg relative overflow-hidden scanlines">
      <ParticleBg count={70} />

      {/* Big ambient glows */}
      <div className="absolute top-[-20%] right-[-10%] w-[700px] h-[700px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(168,85,247,0.12) 0%, transparent 70%)" }} />
      <div className="absolute bottom-[-20%] left-[-10%] w-[700px] h-[700px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(251,191,36,0.08) 0%, transparent 70%)" }} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[900px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(168,85,247,0.05) 0%, transparent 65%)" }} />

      {/* Corner decoration lines */}
      <div className="absolute top-0 left-0 w-40 h-40 border-l-2 border-t-2 border-purple-500/20 pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-40 h-40 border-r-2 border-b-2 border-amber-500/20 pointer-events-none" />

      <div className="absolute top-6 right-6 z-20">
        <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-white border border-white/5 bg-white/3">
          <Globe className="h-4 w-4 ml-2" />
          العربية / EN
        </Button>
      </div>

      <motion.div
        className="w-full max-w-[440px] px-4 relative z-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        {/* Logo + Title */}
        <div className="flex flex-col items-center mb-10">
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 18 }}
            className="relative mb-5"
          >
            <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-purple-600 via-purple-500 to-amber-500 flex items-center justify-center"
              style={{ boxShadow: "0 0 40px rgba(168,85,247,0.6), 0 0 80px rgba(168,85,247,0.3), inset 0 1px 0 rgba(255,255,255,0.15)" }}>
              <Zap className="text-white h-10 w-10 drop-shadow-lg" />
            </div>
            {/* Orbit dot */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="h-3 w-3 rounded-full bg-amber-400"
                style={{ animation: "orbit 3s linear infinite", boxShadow: "0 0 8px rgba(251,191,36,0.8)" }} />
            </div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="text-4xl font-black tracking-[0.25em] uppercase glitch-text neon-text-gold"
            data-text="THUNDER LVL"
            style={{ color: "#fbbf24", fontFamily: "var(--app-font-sans)" }}
          >
            THUNDER LVL
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.35 }}
            className="text-muted-foreground mt-2 font-medium text-sm tracking-wider"
          >
            ⚡ بوابة البوستنج الاحترافية
          </motion.p>
        </div>

        {/* Card */}
        <motion.div
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          className="relative border rounded-2xl p-8 overflow-hidden"
          style={{
            background: "rgba(11,10,20,0.85)",
            backdropFilter: "blur(24px)",
            borderColor: "rgba(168,85,247,0.25)",
            boxShadow: "0 0 40px rgba(168,85,247,0.1), 0 0 80px rgba(168,85,247,0.05), inset 0 1px 0 rgba(168,85,247,0.1)",
          }}
        >
          {/* Card inner glow */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-px bg-gradient-to-r from-transparent via-purple-500/50 to-transparent" />

          <AnimatePresence>
            {success && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute inset-0 flex items-center justify-center bg-black/80 z-50 rounded-2xl"
              >
                <div className="text-center">
                  <div className="text-5xl mb-3">⚡</div>
                  <p className="text-white font-bold text-lg neon-text-gold">مرحباً بك!</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              {["username", "password"].map((name, i) => (
                <motion.div key={name} custom={i} variants={fieldVariants} initial="hidden" animate="visible">
                  <FormField
                    control={form.control}
                    name={name as "username" | "password"}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-purple-300/80 tracking-widest text-xs uppercase font-bold">
                          {name === "username" ? "اسم المستخدم" : "كلمة المرور"}
                        </FormLabel>
                        <FormControl>
                          <Input
                            type={name === "password" ? "password" : "text"}
                            placeholder={name === "username" ? "أدخل اسم المستخدم" : "أدخل كلمة المرور"}
                            className="h-12 rounded-xl text-white placeholder:text-muted-foreground/40 transition-all duration-200"
                            style={{
                              background: "rgba(168,85,247,0.06)",
                              border: "1px solid rgba(168,85,247,0.2)",
                            }}
                            onFocus={e => {
                              e.target.style.borderColor = "rgba(168,85,247,0.6)";
                              e.target.style.boxShadow = "0 0 16px rgba(168,85,247,0.2)";
                            }}
                            onBlur={e => {
                              e.target.style.borderColor = "rgba(168,85,247,0.2)";
                              e.target.style.boxShadow = "none";
                            }}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage className="text-red-400 text-xs" />
                      </FormItem>
                    )}
                  />
                </motion.div>
              ))}

              <motion.div
                custom={2}
                variants={fieldVariants}
                initial="hidden"
                animate="visible"
                className="pt-1"
              >
                <Button
                  type="submit"
                  className="w-full h-13 text-base font-black uppercase tracking-wider shimmer-btn rounded-xl border-0 transition-all duration-200 hover:scale-[1.02]"
                  style={{
                    background: "linear-gradient(135deg, #a855f7 0%, #7c3aed 40%, #f59e0b 100%)",
                    boxShadow: loginMutation.isPending
                      ? "none"
                      : "0 0 25px rgba(168,85,247,0.5), 0 0 50px rgba(168,85,247,0.2)",
                    color: "white",
                  }}
                  disabled={loginMutation.isPending}
                >
                  <AnimatePresence mode="wait">
                    {loginMutation.isPending ? (
                      <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2">
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        جاري الدخول...
                      </motion.div>
                    ) : (
                      <motion.span key="text" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        ⚡ تسجيل الدخول
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Button>
              </motion.div>
            </form>
          </Form>

          <motion.div custom={3} variants={fieldVariants} initial="hidden" animate="visible" className="mt-7 text-center text-sm">
            <p className="text-muted-foreground">
              ليس لديك حساب؟{" "}
              <Link href="/register" className="font-black uppercase tracking-wide text-xs hover:opacity-80 transition-opacity"
                style={{ color: "#fbbf24", textShadow: "0 0 10px rgba(251,191,36,0.4)" }}>
                سجل الآن
              </Link>
            </p>
          </motion.div>
        </motion.div>

        {/* Discord link */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }} className="mt-10 text-center">
          <a href="https://discord.gg/QzrNwnUR6j" target="_blank" rel="noopener noreferrer"
            className="text-muted-foreground/60 hover:text-white transition-colors text-sm font-medium flex items-center justify-center gap-2 hover:gap-3 duration-200">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#5865F2] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#5865F2]"></span>
            </span>
            انضم لمجتمعنا على ديسكورد
          </a>
        </motion.div>
      </motion.div>
    </div>
  );
}
