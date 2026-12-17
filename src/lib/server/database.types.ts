/**
 * Database types for supabase-js, written by hand to match supabase/migrations.
 * Same shape as `supabase gen types typescript` output. Keep in sync when the schema changes.
 */
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      employees: {
        Row: {
          id: string;
          username: string;
          name: string;
          role: string;
          department: string;
          is_manager: boolean;
          manager_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          username: string;
          name: string;
          role: string;
          department: string;
          is_manager?: boolean;
          manager_id?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["employees"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "employees_manager_id_fkey";
            columns: ["manager_id"];
            isOneToOne: false;
            referencedRelation: "employees";
            referencedColumns: ["id"];
          },
        ];
      };
      reviews: {
        Row: {
          id: string;
          employee_id: string;
          manager_id: string;
          review_month: string;
          output_quality: number;
          attendance: number;
          teamwork: number;
          comment: string;
          ai_check: Json | null;
          ai_check_status: string | null;
          ai_flags_initial: number | null;
          ai_growth_steps: Json | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          employee_id: string;
          manager_id: string;
          review_month: string;
          output_quality: number;
          attendance: number;
          teamwork: number;
          comment: string;
          ai_check?: Json | null;
          ai_check_status?: string | null;
          ai_flags_initial?: number | null;
          ai_growth_steps?: Json | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["reviews"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "reviews_employee_id_fkey";
            columns: ["employee_id"];
            isOneToOne: false;
            referencedRelation: "employees";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reviews_manager_id_fkey";
            columns: ["manager_id"];
            isOneToOne: false;
            referencedRelation: "employees";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};

export type EmployeeRow = Database["public"]["Tables"]["employees"]["Row"];
export type ReviewRow = Database["public"]["Tables"]["reviews"]["Row"];
