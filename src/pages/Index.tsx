import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { User } from "@supabase/supabase-js";
import { Button } from "@/components/ui/button";
import { Vote, UserCheck, BarChart3, LogOut, Users } from "lucide-react";
import { toast } from "sonner";

const Index = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast.success("Sesión cerrada exitosamente");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Cargando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-br from-primary to-primary/80 p-2 rounded-lg">
              <Vote className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="font-bold text-xl">Sistema Electoral</span>
          </div>
          {user && (
            <Button variant="outline" onClick={handleLogout} size="sm">
              <LogOut className="w-4 h-4 mr-2" />
              Salir
            </Button>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 md:py-24">
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center justify-center p-4 bg-gradient-to-br from-primary to-primary/80 rounded-3xl mb-6 shadow-lg">
            <Vote className="w-16 h-16 text-primary-foreground" />
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 bg-gradient-to-r from-primary via-primary/80 to-secondary bg-clip-text text-transparent">
            Sistema de Votación Digital
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mb-8 leading-relaxed">
            Plataforma segura y transparente para ejercer tu derecho al voto. 
            Participa en las elecciones nacionales y regionales de manera fácil y confiable.
          </p>
          {!user ? (
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                onClick={() => navigate("/auth")}
                className="text-lg px-8 shadow-lg hover:shadow-xl transition-all"
              >
                <UserCheck className="w-5 h-5 mr-2" />
                Iniciar Sesión
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => navigate("/auth")}
                className="text-lg px-8"
              >
                Registrarse
              </Button>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                onClick={() => navigate("/votar")}
                className="text-lg px-8 shadow-lg hover:shadow-xl transition-all"
              >
                <Vote className="w-5 h-5 mr-2" />
                Ir a Votar
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => navigate("/resultados")}
                className="text-lg px-8"
              >
                <BarChart3 className="w-5 h-5 mr-2" />
                Ver Resultados
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16 bg-card/30 rounded-3xl my-12">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
          Características del Sistema
        </h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-card rounded-2xl p-6 shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-card-hover)] transition-all">
            <div className="bg-primary/10 w-12 h-12 rounded-xl flex items-center justify-center mb-4">
              <UserCheck className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-3">Registro Seguro</h3>
            <p className="text-muted-foreground">
              Sistema de registro con validación de DNI para garantizar la identidad única de cada votante.
            </p>
          </div>
          <div className="bg-card rounded-2xl p-6 shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-card-hover)] transition-all">
            <div className="bg-secondary/10 w-12 h-12 rounded-xl flex items-center justify-center mb-4">
              <Users className="w-6 h-6 text-secondary" />
            </div>
            <h3 className="text-xl font-semibold mb-3">Múltiples Candidatos</h3>
            <p className="text-muted-foreground">
              Consulta información detallada de candidatos nacionales y regionales antes de votar.
            </p>
          </div>
          <div className="bg-card rounded-2xl p-6 shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-card-hover)] transition-all">
            <div className="bg-accent/10 w-12 h-12 rounded-xl flex items-center justify-center mb-4">
              <BarChart3 className="w-6 h-6 text-accent" />
            </div>
            <h3 className="text-xl font-semibold mb-3">Resultados en Tiempo Real</h3>
            <p className="text-muted-foreground">
              Visualiza estadísticas y gráficos actualizados con los resultados de las votaciones.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t mt-16">
        <div className="container mx-auto px-4 py-8 text-center text-muted-foreground">
          <p>© 2025 Sistema Electoral Digital. Todos los derechos reservados.</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;