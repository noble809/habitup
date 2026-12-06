// Mirrors `supabase gen types typescript --local` output for
// supabase/migrations/20261206120000_init_schema.sql.
// Written by hand because local Supabase (Docker) wasn't available yet:
// regenerate with `npm run db:types` once it is, and after every migration.

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string;
          display_name: string | null;
          avatar_color: string;
          timezone: string;
          created_at: string;
        };
        Insert: {
          id: string;
          username: string;
          display_name?: string | null;
          avatar_color?: string;
          timezone?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          username?: string;
          display_name?: string | null;
          avatar_color?: string;
          timezone?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      habits: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          emoji: string;
          frequency: string;
          days_of_week: number[] | null;
          times_per_week: number | null;
          goal_text: string | null;
          goal_target: number | null;
          goal_unit: string | null;
          goal_period: string | null;
          goal_starts_on: string | null;
          goal_ends_on: string | null;
          amount_per_check_in: number | null;
          reminder_time: string | null;
          is_shared: boolean;
          grace_days: number;
          archived_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          emoji: string;
          frequency: string;
          days_of_week?: number[] | null;
          times_per_week?: number | null;
          goal_text?: string | null;
          goal_target?: number | null;
          goal_unit?: string | null;
          goal_period?: string | null;
          goal_starts_on?: string | null;
          goal_ends_on?: string | null;
          amount_per_check_in?: number | null;
          reminder_time?: string | null;
          is_shared?: boolean;
          grace_days?: number;
          archived_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          emoji?: string;
          frequency?: string;
          days_of_week?: number[] | null;
          times_per_week?: number | null;
          goal_text?: string | null;
          goal_target?: number | null;
          goal_unit?: string | null;
          goal_period?: string | null;
          goal_starts_on?: string | null;
          goal_ends_on?: string | null;
          amount_per_check_in?: number | null;
          reminder_time?: string | null;
          is_shared?: boolean;
          grace_days?: number;
          archived_at?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "habits_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      check_ins: {
        Row: {
          id: string;
          habit_id: string;
          user_id: string;
          date: string;
          amount: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          habit_id: string;
          user_id: string;
          date: string;
          amount?: number | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          habit_id?: string;
          user_id?: string;
          date?: string;
          amount?: number | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "check_ins_habit_id_fkey";
            columns: ["habit_id"];
            isOneToOne: false;
            referencedRelation: "habits";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "check_ins_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      friendships: {
        Row: {
          id: string;
          requester_id: string;
          addressee_id: string;
          status: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          requester_id: string;
          addressee_id: string;
          status?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          requester_id?: string;
          addressee_id?: string;
          status?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "friendships_requester_id_fkey";
            columns: ["requester_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "friendships_addressee_id_fkey";
            columns: ["addressee_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      reactions: {
        Row: {
          id: string;
          from_user: string;
          to_user: string;
          habit_id: string | null;
          kind: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          from_user: string;
          to_user: string;
          habit_id?: string | null;
          kind: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          from_user?: string;
          to_user?: string;
          habit_id?: string | null;
          kind?: string;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      are_friends: { Args: { a: string; b: string }; Returns: boolean };
      username_available: { Args: { name: string }; Returns: boolean };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};

type PublicTables = Database["public"]["Tables"];
export type Tables<T extends keyof PublicTables> = PublicTables[T]["Row"];
export type TablesInsert<T extends keyof PublicTables> = PublicTables[T]["Insert"];
export type TablesUpdate<T extends keyof PublicTables> = PublicTables[T]["Update"];
