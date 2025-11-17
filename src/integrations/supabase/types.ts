export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      candidatos: {
        Row: {
          created_at: string | null
          descripcion: string | null
          foto_url: string | null
          id: string
          nombre: string
          partido: string
          tipo: Database["public"]["Enums"]["tipo_eleccion"]
        }
        Insert: {
          created_at?: string | null
          descripcion?: string | null
          foto_url?: string | null
          id?: string
          nombre: string
          partido: string
          tipo: Database["public"]["Enums"]["tipo_eleccion"]
        }
        Update: {
          created_at?: string | null
          descripcion?: string | null
          foto_url?: string | null
          id?: string
          nombre?: string
          partido?: string
          tipo?: Database["public"]["Enums"]["tipo_eleccion"]
        }
        Relationships: []
      }
      profiles: {
        Row: {
          apellido: string
          correo: string
          created_at: string | null
          direccion: string
          dni: string
          fecha_nacimiento: string
          id: string
          nombre: string
        }
        Insert: {
          apellido: string
          correo: string
          created_at?: string | null
          direccion: string
          dni: string
          fecha_nacimiento: string
          id: string
          nombre: string
        }
        Update: {
          apellido?: string
          correo?: string
          created_at?: string | null
          direccion?: string
          dni?: string
          fecha_nacimiento?: string
          id?: string
          nombre?: string
        }
        Relationships: []
      }
      resultados_csv: {
        Row: {
          candidato: string
          dni: string
          fecha_voto: string
          id: string
          tipo_eleccion: Database["public"]["Enums"]["tipo_eleccion"]
          uploaded_at: string | null
        }
        Insert: {
          candidato: string
          dni: string
          fecha_voto: string
          id?: string
          tipo_eleccion: Database["public"]["Enums"]["tipo_eleccion"]
          uploaded_at?: string | null
        }
        Update: {
          candidato?: string
          dni?: string
          fecha_voto?: string
          id?: string
          tipo_eleccion?: Database["public"]["Enums"]["tipo_eleccion"]
          uploaded_at?: string | null
        }
        Relationships: []
      }
      votos: {
        Row: {
          candidato_id: string
          created_at: string | null
          id: string
          tipo_eleccion: Database["public"]["Enums"]["tipo_eleccion"]
          votante_id: string
        }
        Insert: {
          candidato_id: string
          created_at?: string | null
          id?: string
          tipo_eleccion: Database["public"]["Enums"]["tipo_eleccion"]
          votante_id: string
        }
        Update: {
          candidato_id?: string
          created_at?: string | null
          id?: string
          tipo_eleccion?: Database["public"]["Enums"]["tipo_eleccion"]
          votante_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "votos_candidato_id_fkey"
            columns: ["candidato_id"]
            isOneToOne: false
            referencedRelation: "candidatos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "votos_votante_id_fkey"
            columns: ["votante_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      tipo_eleccion: "nacional" | "regional"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      tipo_eleccion: ["nacional", "regional"],
    },
  },
} as const
