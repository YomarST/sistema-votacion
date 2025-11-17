import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Upload, BarChart3 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { toast } from "sonner";
import Papa from "papaparse";

interface VotoStats {
  candidato: string;
  partido: string;
  votos: number;
}

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];

const Resultados = () => {
  const navigate = useNavigate();
  const [statsNacional, setStatsNacional] = useState<VotoStats[]>([]);
  const [statsRegional, setStatsRegional] = useState<VotoStats[]>([]);
  const [csvData, setCsvData] = useState<any[]>([]);
  const [ultimoVoto, setUltimoVoto] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarEstadisticas();
    cargarDatosCSV();
  }, []);

  const cargarEstadisticas = async () => {
    try {
      // Estadísticas nacionales
      const { data: votosNacionales } = await supabase
        .from("votos")
        .select(`
          candidato_id,
          candidatos (nombre, partido)
        `)
        .eq("tipo_eleccion", "nacional");

      // Estadísticas regionales
      const { data: votosRegionales } = await supabase
        .from("votos")
        .select(`
          candidato_id,
          candidatos (nombre, partido)
        `)
        .eq("tipo_eleccion", "regional");

      if (votosNacionales) {
        const stats = procesarVotos(votosNacionales);
        setStatsNacional(stats);
      }

      if (votosRegionales) {
        const stats = procesarVotos(votosRegionales);
        setStatsRegional(stats);
      }
    } catch (error) {
      console.error("Error al cargar estadísticas:", error);
    } finally {
      setLoading(false);
    }
  };

  const procesarVotos = (votos: any[]): VotoStats[] => {
    const conteo: Record<string, { partido: string; votos: number }> = {};

    votos.forEach((voto) => {
      const candidato = voto.candidatos?.nombre || "Desconocido";
      const partido = voto.candidatos?.partido || "Desconocido";

      if (!conteo[candidato]) {
        conteo[candidato] = { partido, votos: 0 };
      }
      conteo[candidato].votos++;
    });

    return Object.entries(conteo)
      .map(([candidato, data]) => ({
        candidato,
        partido: data.partido,
        votos: data.votos,
      }))
      .sort((a, b) => b.votos - a.votos);
  };

  const cargarDatosCSV = async () => {
    const { data } = await supabase
      .from("resultados_csv")
      .select("*")
      .order("uploaded_at", { ascending: false });

    if (data && data.length > 0) {
      setCsvData(data);
      setUltimoVoto(data[0]);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      complete: async (results) => {
        try {
          const registros = results.data
            .filter((row: any) => row.dni && row.candidato && row.tipo_eleccion)
            .map((row: any) => ({
              dni: row.dni,
              candidato: row.candidato,
              tipo_eleccion: row.tipo_eleccion.toLowerCase(),
              fecha_voto: row.fecha_voto || new Date().toISOString(),
            }));

          const { error } = await supabase.from("resultados_csv").insert(registros);

          if (error) throw error;

          toast.success(`${registros.length} registros cargados exitosamente`);
          cargarDatosCSV();
        } catch (error: any) {
          toast.error("Error al procesar el archivo CSV");
          console.error(error);
        }
      },
      error: (error) => {
        toast.error("Error al leer el archivo CSV");
        console.error(error);
      },
    });
  };

  if (loading) {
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

      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-3 bg-gradient-to-br from-primary to-primary/80 rounded-2xl mb-4">
            <BarChart3 className="w-10 h-10 text-primary-foreground" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Resultados Electorales</h1>
          <p className="text-muted-foreground">Estadísticas y análisis de las votaciones</p>
        </div>

        <Tabs defaultValue="nacional" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="nacional">Nacional</TabsTrigger>
            <TabsTrigger value="regional">Regional</TabsTrigger>
            <TabsTrigger value="csv">Cargar CSV</TabsTrigger>
          </TabsList>

          <TabsContent value="nacional" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Votos por Candidato</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={statsNacional}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="candidato" angle={-45} textAnchor="end" height={100} />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="votos" fill="#3b82f6" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Distribución de Votos</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={statsNacional}
                        dataKey="votos"
                        nameKey="candidato"
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        label
                      >
                        {statsNacional.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Tabla de Resultados</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="border-b">
                      <tr>
                        <th className="text-left p-2">Candidato</th>
                        <th className="text-left p-2">Partido</th>
                        <th className="text-right p-2">Votos</th>
                      </tr>
                    </thead>
                    <tbody>
                      {statsNacional.map((stat, index) => (
                        <tr key={index} className="border-b">
                          <td className="p-2 font-medium">{stat.candidato}</td>
                          <td className="p-2 text-muted-foreground">{stat.partido}</td>
                          <td className="p-2 text-right font-semibold">{stat.votos}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="regional" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Votos por Candidato</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={statsRegional}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="candidato" angle={-45} textAnchor="end" height={100} />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="votos" fill="#10b981" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Distribución de Votos</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={statsRegional}
                        dataKey="votos"
                        nameKey="candidato"
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        label
                      >
                        {statsRegional.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Tabla de Resultados</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="border-b">
                      <tr>
                        <th className="text-left p-2">Candidato</th>
                        <th className="text-left p-2">Partido</th>
                        <th className="text-right p-2">Votos</th>
                      </tr>
                    </thead>
                    <tbody>
                      {statsRegional.map((stat, index) => (
                        <tr key={index} className="border-b">
                          <td className="p-2 font-medium">{stat.candidato}</td>
                          <td className="p-2 text-muted-foreground">{stat.partido}</td>
                          <td className="p-2 text-right font-semibold">{stat.votos}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="csv" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Cargar Archivo CSV</CardTitle>
                <CardDescription>
                  Sube un archivo CSV con las columnas: dni, candidato, tipo_eleccion, fecha_voto
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  <input
                    type="file"
                    accept=".csv"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="csv-upload"
                  />
                  <label htmlFor="csv-upload">
                    <Button asChild>
                      <span>
                        <Upload className="w-4 h-4 mr-2" />
                        Seleccionar Archivo
                      </span>
                    </Button>
                  </label>
                </div>
              </CardContent>
            </Card>

            {ultimoVoto && (
              <Card className="bg-gradient-to-br from-accent/10 to-accent/5 border-accent">
                <CardHeader>
                  <CardTitle className="text-accent">Último Voto Registrado</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">DNI</p>
                      <p className="font-semibold">{ultimoVoto.dni}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Candidato</p>
                      <p className="font-semibold">{ultimoVoto.candidato}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Tipo</p>
                      <p className="font-semibold capitalize">{ultimoVoto.tipo_eleccion}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Fecha</p>
                      <p className="font-semibold">
                        {new Date(ultimoVoto.fecha_voto).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {csvData.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Datos Cargados desde CSV ({csvData.length} registros)</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto max-h-96">
                    <table className="w-full">
                      <thead className="border-b sticky top-0 bg-card">
                        <tr>
                          <th className="text-left p-2">DNI</th>
                          <th className="text-left p-2">Candidato</th>
                          <th className="text-left p-2">Tipo</th>
                          <th className="text-left p-2">Fecha</th>
                        </tr>
                      </thead>
                      <tbody>
                        {csvData.slice(0, 50).map((row, index) => (
                          <tr key={index} className="border-b">
                            <td className="p-2">{row.dni}</td>
                            <td className="p-2">{row.candidato}</td>
                            <td className="p-2 capitalize">{row.tipo_eleccion}</td>
                            <td className="p-2">
                              {new Date(row.fecha_voto).toLocaleDateString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Resultados;