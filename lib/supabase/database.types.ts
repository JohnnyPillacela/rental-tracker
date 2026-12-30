export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      monthly_utility_bills: {
        Row: {
          amount: number
          created_at: string
          id: number
          month: string
          notes: string | null
          updated_at: string
          utility_account_id: number
        }
        Insert: {
          amount: number
          created_at?: string
          id?: never
          month: string
          notes?: string | null
          updated_at?: string
          utility_account_id: number
        }
        Update: {
          amount?: number
          created_at?: string
          id?: never
          month?: string
          notes?: string | null
          updated_at?: string
          utility_account_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "monthly_utility_bills_utility_account_id_fkey"
            columns: ["utility_account_id"]
            isOneToOne: false
            referencedRelation: "utility_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      mortgage_periods: {
        Row: {
          created_at: string
          end_month: string | null
          id: number
          interest_rate: number | null
          lender: string | null
          name: string
          notes: string | null
          property_id: number
          scheduled_payment: number
          start_month: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          end_month?: string | null
          id?: never
          interest_rate?: number | null
          lender?: string | null
          name: string
          notes?: string | null
          property_id: number
          scheduled_payment: number
          start_month: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          end_month?: string | null
          id?: never
          interest_rate?: number | null
          lender?: string | null
          name?: string
          notes?: string | null
          property_id?: number
          scheduled_payment?: number
          start_month?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mortgage_periods_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      properties: {
        Row: {
          city: string
          created_at: string
          id: number
          nickname: string
          photo_path: string | null
          purchase_price: number | null
          state: string
          status: Database["public"]["Enums"]["property_status"]
          street_address: string
          updated_at: string
          user_id: string
          zip_code: string
        }
        Insert: {
          city: string
          created_at?: string
          id?: never
          nickname: string
          photo_path?: string | null
          purchase_price?: number | null
          state: string
          status?: Database["public"]["Enums"]["property_status"]
          street_address: string
          updated_at?: string
          user_id?: string
          zip_code: string
        }
        Update: {
          city?: string
          created_at?: string
          id?: never
          nickname?: string
          photo_path?: string | null
          purchase_price?: number | null
          state?: string
          status?: Database["public"]["Enums"]["property_status"]
          street_address?: string
          updated_at?: string
          user_id?: string
          zip_code?: string
        }
        Relationships: []
      }
      rent_payments: {
        Row: {
          amount: number
          created_at: string
          id: number
          method: Database["public"]["Enums"]["payment_method"] | null
          notes: string | null
          paid_on: string
          period_month: string
          tenancy_id: number
          updated_at: string
        }
        Insert: {
          amount: number
          created_at?: string
          id?: never
          method?: Database["public"]["Enums"]["payment_method"] | null
          notes?: string | null
          paid_on: string
          period_month: string
          tenancy_id: number
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: never
          method?: Database["public"]["Enums"]["payment_method"] | null
          notes?: string | null
          paid_on?: string
          period_month?: string
          tenancy_id?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rent_payments_tenancy_id_fkey"
            columns: ["tenancy_id"]
            isOneToOne: false
            referencedRelation: "tenancies"
            referencedColumns: ["id"]
          },
        ]
      }
      tenancies: {
        Row: {
          created_at: string
          end_date: string | null
          id: number
          monthly_rent: number
          notes: string | null
          rent_due_day: number
          room_label: string | null
          start_date: string
          tenant_id: number
          unit_id: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          end_date?: string | null
          id?: never
          monthly_rent: number
          notes?: string | null
          rent_due_day?: number
          room_label?: string | null
          start_date: string
          tenant_id: number
          unit_id: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          end_date?: string | null
          id?: never
          monthly_rent?: number
          notes?: string | null
          rent_due_day?: number
          room_label?: string | null
          start_date?: string
          tenant_id?: number
          unit_id?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tenancies_tenant_id_fkey"
            columns: ["tenant_id"]
            isOneToOne: false
            referencedRelation: "tenants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tenancies_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
      tenants: {
        Row: {
          created_at: string
          email: string | null
          first_name: string
          id: number
          last_name: string
          notes: string | null
          phone: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          first_name: string
          id?: never
          last_name: string
          notes?: string | null
          phone: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          first_name?: string
          id?: never
          last_name?: string
          notes?: string | null
          phone?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      units: {
        Row: {
          created_at: string
          display_order: number
          id: number
          name: string
          property_id: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          display_order?: number
          id?: never
          name: string
          property_id: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_order?: number
          id?: never
          name?: string
          property_id?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "units_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      utility_account_units: {
        Row: {
          created_at: string
          property_id: number
          unit_id: number
          utility_account_id: number
        }
        Insert: {
          created_at?: string
          property_id: number
          unit_id: number
          utility_account_id: number
        }
        Update: {
          created_at?: string
          property_id?: number
          unit_id?: number
          utility_account_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "utility_account_units_account_fk"
            columns: ["utility_account_id", "property_id"]
            isOneToOne: false
            referencedRelation: "utility_accounts"
            referencedColumns: ["id", "property_id"]
          },
          {
            foreignKeyName: "utility_account_units_unit_fk"
            columns: ["unit_id", "property_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id", "property_id"]
          },
        ]
      }
      utility_accounts: {
        Row: {
          created_at: string
          end_month: string | null
          id: number
          name: string
          notes: string | null
          property_id: number
          start_month: string
          updated_at: string
          utility_category_id: number
        }
        Insert: {
          created_at?: string
          end_month?: string | null
          id?: never
          name: string
          notes?: string | null
          property_id: number
          start_month: string
          updated_at?: string
          utility_category_id: number
        }
        Update: {
          created_at?: string
          end_month?: string | null
          id?: never
          name?: string
          notes?: string | null
          property_id?: number
          start_month?: string
          updated_at?: string
          utility_category_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "utility_accounts_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "utility_accounts_utility_category_id_fkey"
            columns: ["utility_category_id"]
            isOneToOne: false
            referencedRelation: "utility_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      utility_categories: {
        Row: {
          code: string
          display_name: string
          display_order: number
          id: number
        }
        Insert: {
          code: string
          display_name: string
          display_order: number
          id?: never
        }
        Update: {
          code?: string
          display_name?: string
          display_order?: number
          id?: never
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      payment_method: "cash" | "check" | "zelle" | "other"
      property_status: "active" | "inactive" | "sold"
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      payment_method: ["cash", "check", "zelle", "other"],
      property_status: ["active", "inactive", "sold"],
    },
  },
} as const

