import { useListServices, getListServicesQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { Gamepad2, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Services() {
  const { data: services, isLoading } = useListServices({
    query: { queryKey: getListServicesQueryKey() }
  });

  const games = Array.from(new Set(services?.map(s => s.game) || []));

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-black text-white tracking-tight">خدمات <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">البوستنج</span></h1>
        <p className="text-muted-foreground mt-2">اختر اللعبة والخدمة التي تناسب طموحك.</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <Skeleton key={i} className="h-80 bg-card rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="space-y-12">
          {games.map(game => (
            <div key={game} className="space-y-6">
              <h2 className="text-2xl font-bold border-b border-white/10 pb-2 inline-flex items-center gap-3">
                <Gamepad2 className="w-6 h-6 text-accent" />
                {game}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {services?.filter(s => s.game === game && s.isActive).map(service => (
                  <Card key={service.id} className="bg-card/50 border-white/5 backdrop-blur-sm hover:border-primary/50 transition-all duration-300 overflow-hidden group flex flex-col h-full">
                    {service.imageUrl && (
                      <div className="h-40 overflow-hidden relative">
                        <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent z-10"></div>
                        <img 
                          src={service.imageUrl} 
                          alt={service.name} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                    )}
                    <CardHeader className={service.imageUrl ? "pt-2 relative z-20" : ""}>
                      <div className="flex justify-between items-start">
                        <h3 className="font-bold text-lg text-white group-hover:text-primary transition-colors">{service.name}</h3>
                        <div className="px-3 py-1 bg-accent/10 text-accent rounded-full text-sm font-bold border border-accent/20 flex items-center gap-1">
                          <Zap className="w-3 h-3" />
                          {service.price} {service.currency}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="flex-1">
                      <p className="text-muted-foreground text-sm leading-relaxed">{service.description}</p>
                    </CardContent>
                    <CardFooter>
                      <Link href={`/new-order?serviceId=${service.id}`} className="w-full">
                        <Button className="w-full bg-primary hover:bg-primary/90 text-white font-bold h-11">
                          اطلب الآن
                        </Button>
                      </Link>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            </div>
          ))}
          {(!services || services.length === 0) && (
            <div className="text-center py-20 bg-card/30 rounded-2xl border border-white/5">
              <Gamepad2 className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">لا توجد خدمات متاحة</h3>
              <p className="text-muted-foreground">يرجى المحاولة لاحقاً.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
