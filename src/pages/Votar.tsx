import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { User } from "@supabase/supabase-js";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Vote, ArrowLeft, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

type TipoEleccion = "nacional" | "regional";

interface Candidato {
  id: string;
  nombre: string;
  partido: string;
  tipo: TipoEleccion;
  foto_url: string | null;
  descripcion: string | null;
}

const Votar = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [tipoSeleccionado, setTipoSeleccionado] = useState<TipoEleccion | null>(null);
  const [candidatos, setCandidatos] = useState<Candidato[]>([]);
  const [candidatoSeleccionado, setCandidatoSeleccionado] = useState<string>("");
  const [votosRealizados, setVotosRealizados] = useState<TipoEleccion[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (tipoSeleccionado) {
      cargarCandidatos();
    }
  }, [tipoSeleccionado]);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      toast.error("Debes iniciar sesión para votar");
      navigate("/auth");
      return;
    }
    setUser(session.user);
    await verificarVotosRealizados(session.user.id);
  };

  const verificarVotosRealizados = async (userId: string) => {
    const { data } = await supabase
      .from("votos")
      .select("tipo_eleccion")
      .eq("votante_id", userId);

    if (data) {
      setVotosRealizados(data.map(v => v.tipo_eleccion as TipoEleccion));
    }
  };

  const cargarCandidatos = async () => {
    const { data, error } = await supabase
      .from("candidatos")
      .select("*")
      .eq("tipo", tipoSeleccionado)
      .order("nombre");

    if (error) {
      toast.error("Error al cargar candidatos");
      return;
    }

    setCandidatos(data || []);
  };

  const handleVotar = async () => {
    if (!candidatoSeleccionado || !tipoSeleccionado || !user) return;

    setLoading(true);
    try {
      const { error } = await supabase.from("votos").insert({
        votante_id: user.id,
        candidato_id: candidatoSeleccionado,
        tipo_eleccion: tipoSeleccionado,
      });

      if (error) throw error;

      toast.success(`¡Voto registrado exitosamente en elección ${tipoSeleccionado}!`);
      setVotosRealizados([...votosRealizados, tipoSeleccionado]);
      setTipoSeleccionado(null);
      setCandidatoSeleccionado("");
    } catch (error: any) {
      toast.error(error.message || "Error al registrar el voto");
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <Button variant="ghost" onClick={() => navigate("/")} size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver al Inicio
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-3 bg-gradient-to-br from-primary to-primary/80 rounded-2xl mb-4">
            <Vote className="w-10 h-10 text-primary-foreground" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Emitir Voto</h1>
          <p className="text-muted-foreground">Selecciona el tipo de elección y tu candidato</p>
        </div>

        {!tipoSeleccionado ? (
          <Card className="shadow-[var(--shadow-card-hover)]">
            <CardHeader>
              <CardTitle>Selecciona el Tipo de Elección</CardTitle>
              <CardDescription>Puedes votar una vez en cada tipo de elección</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button
                className="w-full h-24 text-lg"
                variant={votosRealizados.includes("nacional") ? "outline" : "default"}
                disabled={votosRealizados.includes("nacional")}
                onClick={() => setTipoSeleccionado("nacional")}
              >
                {votosRealizados.includes("nacional") && (
                  <CheckCircle2 className="w-5 h-5 mr-2 text-secondary" />
                )}
                Elección Nacional
              </Button>
              <Button
                className="w-full h-24 text-lg"
                variant={votosRealizados.includes("regional") ? "outline" : "default"}
                disabled={votosRealizados.includes("regional")}
                onClick={() => setTipoSeleccionado("regional")}
              >
                {votosRealizados.includes("regional") && (
                  <CheckCircle2 className="w-5 h-5 mr-2 text-secondary" />
                )}
                Elección Regional
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            <Card className="shadow-[var(--shadow-card)]">
              <CardHeader>
                <CardTitle className="capitalize">Candidatos - Elección {tipoSeleccionado}</CardTitle>
                <CardDescription>Selecciona un candidato para emitir tu voto</CardDescription>
              </CardHeader>
              <CardContent>
                <RadioGroup value={candidatoSeleccionado} onValueChange={setCandidatoSeleccionado}>
                  <div className="space-y-4">
                    {candidatos.map((candidato) => (
                      <div
                        key={candidato.id}
                        className="flex items-start space-x-4 border rounded-xl p-4 hover:border-primary transition-all cursor-pointer"
                        onClick={() => setCandidatoSeleccionado(candidato.id)}
                      >
                        <RadioGroupItem value={candidato.id} id={candidato.id} />
                        <div className="flex-1">
                          <Label htmlFor={candidato.id} className="cursor-pointer">
                            <h3 className="font-semibold text-lg">{candidato.nombre}</h3>
                            <p className="text-sm text-primary font-medium">{candidato.partido}</p>
                            {candidato.descripcion && (
                              <p className="text-sm text-muted-foreground mt-2">{candidato.descripcion}</p>
                            )}
                          </Label>
                        </div>
                      </div>
                    ))}
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>

            <div className="flex gap-4">
              <Button
                variant="outline"
                onClick={() => {
                  setTipoSeleccionado(null);
                  setCandidatoSeleccionado("");
                }}
                className="flex-1"
              >
                Cancelar
              </Button>
              <Button
                onClick={handleVotar}
                disabled={!candidatoSeleccionado || loading}
                className="flex-1"
              >
                {loading ? "Procesando..." : "Confirmar Voto"}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Votar;