export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type Relationship = {
  foreignKeyName: string;
  columns: string[];
  isOneToOne: boolean;
  referencedRelation: string;
  referencedColumns: string[];
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string;
          grade: string;
          theme_color: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          display_name: string;
          grade?: string;
          theme_color?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          display_name?: string;
          grade?: string;
          theme_color?: string;
          updated_at?: string;
        };
        Relationships: Relationship[];
      };
      bands: {
        Row: {
          id: string;
          name: string;
          description: string;
          live_name: string | null;
          live_venue: string | null;
          created_by: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string;
          live_name?: string | null;
          live_venue?: string | null;
          created_by: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          name?: string;
          description?: string;
          live_name?: string | null;
          live_venue?: string | null;
          updated_at?: string;
        };
        Relationships: Relationship[];
      };
      band_live_dates: {
        Row: {
          id: string;
          band_id: string;
          live_date: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          band_id: string;
          live_date: string;
          created_at?: string;
        };
        Update: never;
        Relationships: Relationship[];
      };
      band_members: {
        Row: {
          id: string;
          band_id: string;
          user_id: string;
          role: "member" | "representative";
          instrument: string;
          joined_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          band_id: string;
          user_id: string;
          role?: "member" | "representative";
          instrument?: string;
          joined_at?: string;
          updated_at?: string;
        };
        Update: {
          instrument?: string;
          updated_at?: string;
        };
        Relationships: Relationship[];
      };
      band_songs: {
        Row: {
          id: string;
          band_id: string;
          title: string;
          spotify_url: string | null;
          sort_order: number;
          created_by: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          band_id: string;
          title: string;
          spotify_url?: string | null;
          sort_order?: number;
          created_by: string;
          created_at?: string;
        };
        Update: {
          title?: string;
          spotify_url?: string | null;
          sort_order?: number;
        };
        Relationships: Relationship[];
      };
      band_past_lives: {
        Row: {
          id: string;
          band_id: string;
          live_name: string | null;
          live_venue: string | null;
          live_dates: string[];
          archive_key: string;
          archived_at: string;
        };
        Insert: {
          id?: string;
          band_id: string;
          live_name?: string | null;
          live_venue?: string | null;
          live_dates: string[];
          archive_key: string;
          archived_at?: string;
        };
        Update: never;
        Relationships: Relationship[];
      };
      band_past_songs: {
        Row: {
          id: string;
          past_live_id: string;
          title: string;
          spotify_url: string | null;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          past_live_id: string;
          title: string;
          spotify_url?: string | null;
          sort_order?: number;
          created_at?: string;
        };
        Update: never;
        Relationships: Relationship[];
      };
      song_suggestions: {
        Row: {
          id: string;
          band_id: string;
          title: string;
          spotify_url: string | null;
          submitted_by: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          band_id: string;
          title: string;
          spotify_url?: string | null;
          submitted_by: string;
          created_at?: string;
        };
        Update: never;
        Relationships: Relationship[];
      };
      band_invites: {
        Row: {
          id: string;
          band_id: string;
          code_hash: string;
          created_by: string;
          revoked_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          band_id: string;
          code_hash: string;
          created_by: string;
          revoked_at?: string | null;
          created_at?: string;
        };
        Update: {
          revoked_at?: string | null;
        };
        Relationships: Relationship[];
      };
    };
    Views: Record<string, never>;
    Functions: {
      create_band: {
        Args: { p_name: string; p_description?: string };
        Returns: { band_id: string; invite_code: string }[];
      };
      preview_band_by_invite_code: {
        Args: { p_code: string };
        Returns: { band_id: string; band_name: string }[];
      };
      join_band_by_code: {
        Args: { p_code: string; p_instrument?: string };
        Returns: string;
      };
      regenerate_invite_code: {
        Args: { p_band_id: string };
        Returns: string;
      };
      update_band: {
        Args: {
          p_band_id: string;
          p_name: string;
          p_live_name: string | null;
          p_live_venue: string | null;
          p_live_dates: string[];
        };
        Returns: undefined;
      };
      list_song_suggestions: {
        Args: { p_band_id: string };
        Returns: {
          id: string;
          title: string;
          spotify_url: string | null;
          is_mine: boolean;
          created_at: string;
        }[];
      };
      add_song_suggestion: {
        Args: {
          p_band_id: string;
          p_title: string;
          p_spotify_url: string | null;
        };
        Returns: string;
      };
      add_confirmed_song: {
        Args: {
          p_band_id: string;
          p_title: string;
          p_spotify_url: string | null;
        };
        Returns: string;
      };
      reorder_band_songs: {
        Args: { p_band_id: string; p_song_ids: string[] };
        Returns: undefined;
      };
      archive_completed_band_setlist: {
        Args: { p_band_id: string };
        Returns: boolean;
      };
      delete_song_suggestion: {
        Args: { p_suggestion_id: string };
        Returns: undefined;
      };
      remove_band_member: {
        Args: { p_band_id: string; p_member_id: string };
        Returns: undefined;
      };
      leave_band: {
        Args: { p_band_id: string };
        Returns: undefined;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
