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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      activities: {
        Row: {
          created_at: string
          id: string
          message: string
          product_id: string | null
          product_name: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message?: string
          product_id?: string | null
          product_name?: string
          type: string
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          product_id?: string | null
          product_name?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      listing_messages: {
        Row: {
          amount: number | null
          created_at: string
          id: string
          kind: string
          listing_id: string
          listing_name: string
          message: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          created_at?: string
          id?: string
          kind?: string
          listing_id: string
          listing_name?: string
          message?: string
          user_id?: string
        }
        Update: {
          amount?: number | null
          created_at?: string
          id?: string
          kind?: string
          listing_id?: string
          listing_name?: string
          message?: string
          user_id?: string
        }
        Relationships: []
      }
      listings: {
        Row: {
          category: string
          condition: string
          created_at: string
          description: string
          has_passport: boolean
          id: string
          image_url: string | null
          location: string
          name: string
          price: number
          product_id: string | null
          seller_name: string
          share_id: string | null
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          condition?: string
          created_at?: string
          description?: string
          has_passport?: boolean
          id?: string
          image_url?: string | null
          location?: string
          name: string
          price?: number
          product_id?: string | null
          seller_name?: string
          share_id?: string | null
          type?: string
          user_id?: string
        }
        Update: {
          category?: string
          condition?: string
          created_at?: string
          description?: string
          has_passport?: boolean
          id?: string
          image_url?: string | null
          location?: string
          name?: string
          price?: number
          product_id?: string | null
          seller_name?: string
          share_id?: string | null
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      passport_records: {
        Row: {
          cost: number | null
          created_at: string
          details: string
          file_name: string | null
          file_path: string | null
          id: string
          product_id: string
          record_date: string
          title: string
          type: string
          user_id: string
          verified: boolean
        }
        ComputedFields: never
        Insert: {
          cost?: number | null
          created_at?: string
          details?: string
          file_name?: string | null
          file_path?: string | null
          id?: string
          product_id: string
          record_date?: string
          title?: string
          type: string
          user_id?: string
          verified?: boolean
        }
        Update: {
          cost?: number | null
          created_at?: string
          details?: string
          file_name?: string | null
          file_path?: string | null
          id?: string
          product_id?: string
          record_date?: string
          title?: string
          type?: string
          user_id?: string
          verified?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "passport_records_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          age_years: number
          brand: string
          category: string
          condition: string
          created_at: string
          has_bill: boolean
          has_warranty: boolean
          id: string
          image_url: string | null
          is_draft: boolean
          is_sample: boolean
          is_working: boolean
          location: string
          model: string
          name: string
          needs_repair: boolean
          purchase_date: string | null
          purchase_year: number | null
          recommendation: string | null
          recommendation_saved_at: string | null
          recommendation_score: number | null
          repair_cost: number
          resale_value: number
          share_id: string
          status: string
          updated_at: string
          user_id: string
          visible_damage: string
          warranty_details: string
        }
        ComputedFields: never
        Insert: {
          age_years?: number
          brand?: string
          category?: string
          condition?: string
          created_at?: string
          has_bill?: boolean
          has_warranty?: boolean
          id?: string
          image_url?: string | null
          is_draft?: boolean
          is_sample?: boolean
          is_working?: boolean
          location?: string
          model?: string
          name?: string
          needs_repair?: boolean
          purchase_date?: string | null
          purchase_year?: number | null
          recommendation?: string | null
          recommendation_saved_at?: string | null
          recommendation_score?: number | null
          repair_cost?: number
          resale_value?: number
          share_id?: string
          status?: string
          updated_at?: string
          user_id?: string
          visible_damage?: string
          warranty_details?: string
        }
        Update: {
          age_years?: number
          brand?: string
          category?: string
          condition?: string
          created_at?: string
          has_bill?: boolean
          has_warranty?: boolean
          id?: string
          image_url?: string | null
          is_draft?: boolean
          is_sample?: boolean
          is_working?: boolean
          location?: string
          model?: string
          name?: string
          needs_repair?: boolean
          purchase_date?: string | null
          purchase_year?: number | null
          recommendation?: string | null
          recommendation_saved_at?: string | null
          recommendation_score?: number | null
          repair_cost?: number
          resale_value?: number
          share_id?: string
          status?: string
          updated_at?: string
          user_id?: string
          visible_damage?: string
          warranty_details?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string
          id: string
          location: string
          notify_marketplace: boolean
          notify_recommendations: boolean
          notify_requests: boolean
          public_passports: boolean
          show_location: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string
          id: string
          location?: string
          notify_marketplace?: boolean
          notify_recommendations?: boolean
          notify_requests?: boolean
          public_passports?: boolean
          show_location?: boolean
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string
          id?: string
          location?: string
          notify_marketplace?: boolean
          notify_recommendations?: boolean
          notify_requests?: boolean
          public_passports?: boolean
          show_location?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      requests: {
        Row: {
          contact_phone: string
          created_at: string
          details: string
          id: string
          kind: string
          preferred_date: string | null
          product_id: string | null
          product_name: string
          provider_id: string
          provider_name: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          contact_phone?: string
          created_at?: string
          details?: string
          id?: string
          kind: string
          preferred_date?: string | null
          product_id?: string | null
          product_name?: string
          provider_id?: string
          provider_name?: string
          status?: string
          user_id?: string
        }
        Update: {
          contact_phone?: string
          created_at?: string
          details?: string
          id?: string
          kind?: string
          preferred_date?: string | null
          product_id?: string | null
          product_name?: string
          provider_id?: string
          provider_name?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      saved_listings: {
        Row: {
          created_at: string
          id: string
          listing_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          listing_id: string
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          listing_id?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_public_passport: { Args: { _share_id: string }; Returns: Json }
    }
    Enums: {
      [_ in never]: never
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
