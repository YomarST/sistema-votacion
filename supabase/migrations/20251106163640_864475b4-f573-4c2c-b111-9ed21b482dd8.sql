-- Crear tabla de perfiles de votantes con DNI único
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  dni VARCHAR(20) UNIQUE NOT NULL,
  nombre VARCHAR(100) NOT NULL,
  apellido VARCHAR(100) NOT NULL,
  direccion TEXT NOT NULL,
  fecha_nacimiento DATE NOT NULL,
  correo VARCHAR(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Habilitar RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para profiles
CREATE POLICY "Los usuarios pueden ver su propio perfil"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Los usuarios pueden crear su propio perfil"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Los usuarios pueden actualizar su propio perfil"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- Función para crear perfil automáticamente al registrarse
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, dni, nombre, apellido, direccion, fecha_nacimiento, correo)
  VALUES (
    new.id,
    new.raw_user_meta_data->>'dni',
    new.raw_user_meta_data->>'nombre',
    new.raw_user_meta_data->>'apellido',
    new.raw_user_meta_data->>'direccion',
    (new.raw_user_meta_data->>'fecha_nacimiento')::DATE,
    new.email
  );
  RETURN new;
END;
$$;

-- Trigger para crear perfil automáticamente
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Crear tipo enum para tipo de elección
CREATE TYPE public.tipo_eleccion AS ENUM ('nacional', 'regional');

-- Crear tabla de candidatos
CREATE TABLE public.candidatos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre VARCHAR(100) NOT NULL,
  partido VARCHAR(100) NOT NULL,
  tipo tipo_eleccion NOT NULL,
  foto_url TEXT,
  descripcion TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Habilitar RLS para candidatos (público para lectura)
ALTER TABLE public.candidatos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Todos pueden ver candidatos"
  ON public.candidatos FOR SELECT
  USING (true);

-- Crear tabla de votos
CREATE TABLE public.votos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  votante_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  candidato_id UUID NOT NULL REFERENCES public.candidatos(id) ON DELETE CASCADE,
  tipo_eleccion tipo_eleccion NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(votante_id, tipo_eleccion)
);

-- Habilitar RLS para votos
ALTER TABLE public.votos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Los usuarios pueden ver sus propios votos"
  ON public.votos FOR SELECT
  USING (auth.uid() = votante_id);

CREATE POLICY "Los usuarios pueden crear sus votos"
  ON public.votos FOR INSERT
  WITH CHECK (auth.uid() = votante_id);

-- Crear tabla para registros de CSV
CREATE TABLE public.resultados_csv (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dni VARCHAR(20) NOT NULL,
  candidato VARCHAR(100) NOT NULL,
  tipo_eleccion tipo_eleccion NOT NULL,
  fecha_voto TIMESTAMP WITH TIME ZONE NOT NULL,
  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Habilitar RLS (todos pueden leer resultados)
ALTER TABLE public.resultados_csv ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Todos pueden ver resultados CSV"
  ON public.resultados_csv FOR SELECT
  USING (true);

-- Insertar candidatos de ejemplo
INSERT INTO public.candidatos (nombre, partido, tipo, descripcion) VALUES
  ('María González', 'Partido Democrático', 'nacional', 'Candidata presidencial con 20 años de experiencia en el sector público'),
  ('Carlos Ramírez', 'Alianza Popular', 'nacional', 'Empresario y ex gobernador comprometido con el desarrollo económico'),
  ('Ana Martínez', 'Frente Progresista', 'nacional', 'Activista social enfocada en educación y salud pública'),
  ('Juan Pérez', 'Movimiento Regional Norte', 'regional', 'Alcalde reelecto con enfoque en infraestructura local'),
  ('Laura Torres', 'Coalición del Sur', 'regional', 'Senadora con experiencia en desarrollo agrícola'),
  ('Roberto Silva', 'Unión Regional', 'regional', 'Líder comunitario enfocado en medio ambiente');

-- Función para actualizar timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;