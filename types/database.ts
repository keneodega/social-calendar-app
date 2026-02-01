/**
 * Supabase database types for Social Calendar app.
 * Generated types matching the schema defined in migrations.
 */
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      categories: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          color: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          color?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          color?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      contacts: {
        Row: {
          id: string;
          user_id: string;
          category_id: string | null;
          name: string;
          preferred_check_in_days: number;
          last_interaction_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          category_id?: string | null;
          name: string;
          preferred_check_in_days?: number;
          last_interaction_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          category_id?: string | null;
          name?: string;
          preferred_check_in_days?: number;
          last_interaction_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      interactions: {
        Row: {
          id: string;
          contact_id: string;
          occurred_at: string;
          type: string;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          contact_id: string;
          occurred_at: string;
          type?: string;
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          contact_id?: string;
          occurred_at?: string;
          type?: string;
          notes?: string | null;
          created_at?: string;
        };
      };
      conversation_summaries: {
        Row: {
          id: string;
          interaction_id: string;
          summary: string;
          topics: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          interaction_id: string;
          summary: string;
          topics?: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          interaction_id?: string;
          summary?: string;
          topics?: Json;
          created_at?: string;
        };
      };
      reminders: {
        Row: {
          id: string;
          contact_id: string;
          user_id: string;
          scheduled_at: string;
          status: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          contact_id: string;
          user_id: string;
          scheduled_at: string;
          status?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          contact_id?: string;
          user_id?: string;
          scheduled_at?: string;
          status?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
}
