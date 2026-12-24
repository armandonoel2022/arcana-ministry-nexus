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
    PostgrestVersion: "12.2.3"
  }
  public: {
    Tables: {
      bible_verses: {
        Row: {
          book: string
          chapter: number
          created_at: string
          id: string
          text: string
          updated_at: string
          verse: number
          version: string | null
        }
        ComputedFields: never
        Insert: {
          book: string
          chapter: number
          created_at?: string
          id?: string
          text: string
          updated_at?: string
          verse: number
          version?: string | null
        }
        Update: {
          book?: string
          chapter?: number
          created_at?: string
          id?: string
          text?: string
          updated_at?: string
          verse?: number
          version?: string | null
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          actions: Json | null
          created_at: string | null
          id: string
          is_bot: boolean | null
          is_deleted: boolean | null
          media_type: string | null
          media_url: string | null
          message: string
          message_type: string | null
          room_id: string
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          actions?: Json | null
          created_at?: string | null
          id?: string
          is_bot?: boolean | null
          is_deleted?: boolean | null
          media_type?: string | null
          media_url?: string | null
          message: string
          message_type?: string | null
          room_id: string
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          actions?: Json | null
          created_at?: string | null
          id?: string
          is_bot?: boolean | null
          is_deleted?: boolean | null
          media_type?: string | null
          media_url?: string | null
          message?: string
          message_type?: string | null
          room_id?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "chat_rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_room_join_requests: {
        Row: {
          id: string
          requested_at: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          room_id: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          requested_at?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          room_id: string
          status?: string
          user_id: string
        }
        Update: {
          id?: string
          requested_at?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          room_id?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      chat_room_members: {
        Row: {
          can_leave: boolean | null
          id: string
          joined_at: string | null
          last_read_at: string | null
          role: string | null
          room_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          can_leave?: boolean | null
          id?: string
          joined_at?: string | null
          last_read_at?: string | null
          role?: string | null
          room_id: string
          user_id: string
        }
        Update: {
          can_leave?: boolean | null
          id?: string
          joined_at?: string | null
          last_read_at?: string | null
          role?: string | null
          room_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_room_members_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "chat_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_rooms: {
        Row: {
          created_at: string | null
          department: string | null
          description: string | null
          id: string
          is_active: boolean | null
          is_moderated: boolean | null
          moderator_id: string | null
          name: string
          room_type: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          department?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          is_moderated?: boolean | null
          moderator_id?: string | null
          name: string
          room_type: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          department?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          is_moderated?: boolean | null
          moderator_id?: string | null
          name?: string
          room_type?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "chat_rooms_moderator_id_fkey"
            columns: ["moderator_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_rooms_moderator_id_fkey"
            columns: ["moderator_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_advice: {
        Row: {
          category: string | null
          created_at: string | null
          created_by: string | null
          id: string
          is_active: boolean | null
          message: string
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string | null
          created_by?: string | null
          id?: string
          is_active?: boolean | null
          message: string
          title: string
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          created_at?: string | null
          created_by?: string | null
          id?: string
          is_active?: boolean | null
          message?: string
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      daily_verses: {
        Row: {
          created_at: string
          created_by: string | null
          date: string
          id: string
          reflection: string | null
          updated_at: string
          verse_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          date: string
          id?: string
          reflection?: string | null
          updated_at?: string
          verse_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          date?: string
          id?: string
          reflection?: string | null
          updated_at?: string
          verse_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_verses_verse_id_fkey"
            columns: ["verse_id"]
            isOneToOne: false
            referencedRelation: "bible_verses"
            referencedColumns: ["id"]
          },
        ]
      }
      dance_training: {
        Row: {
          completed_at: string | null
          created_at: string
          dance_style: string
          difficulty_level: number | null
          duration_minutes: number | null
          formation_type: string | null
          id: string
          instructor_feedback: string | null
          is_completed: boolean | null
          music_url: string | null
          notes: string | null
          performance_score: number | null
          routine_description: string | null
          routine_name: string
          target_movements: string[] | null
          updated_at: string
          user_id: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          dance_style: string
          difficulty_level?: number | null
          duration_minutes?: number | null
          formation_type?: string | null
          id?: string
          instructor_feedback?: string | null
          is_completed?: boolean | null
          music_url?: string | null
          notes?: string | null
          performance_score?: number | null
          routine_description?: string | null
          routine_name: string
          target_movements?: string[] | null
          updated_at?: string
          user_id: string
          video_url?: string | null
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          dance_style?: string
          difficulty_level?: number | null
          duration_minutes?: number | null
          formation_type?: string | null
          id?: string
          instructor_feedback?: string | null
          is_completed?: boolean | null
          music_url?: string | null
          notes?: string | null
          performance_score?: number | null
          routine_description?: string | null
          routine_name?: string
          target_movements?: string[] | null
          updated_at?: string
          user_id?: string
          video_url?: string | null
        }
        Relationships: []
      }
      department_leaders: {
        Row: {
          created_at: string
          department: Database["public"]["Enums"]["inventory_department"]
          id: string
          leader_user_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          department: Database["public"]["Enums"]["inventory_department"]
          id?: string
          leader_user_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          department?: Database["public"]["Enums"]["inventory_department"]
          id?: string
          leader_user_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      direct_messages: {
        Row: {
          created_at: string | null
          id: string
          is_deleted: boolean | null
          is_read: boolean | null
          media_type: string | null
          media_url: string | null
          message: string
          receiver_id: string
          sender_id: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          is_deleted?: boolean | null
          is_read?: boolean | null
          media_type?: string | null
          media_url?: string | null
          message: string
          receiver_id: string
          sender_id: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          is_deleted?: boolean | null
          is_read?: boolean | null
          media_type?: string | null
          media_url?: string | null
          message?: string
          receiver_id?: string
          sender_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "direct_messages_receiver_id_fkey"
            columns: ["receiver_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "direct_messages_receiver_id_fkey"
            columns: ["receiver_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "direct_messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "direct_messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      director_replacement_requests: {
        Row: {
          created_at: string
          expires_at: string | null
          id: string
          notes: string | null
          original_director_id: string
          reason: string | null
          replacement_director_id: string
          requested_at: string
          responded_at: string | null
          service_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string | null
          id?: string
          notes?: string | null
          original_director_id: string
          reason?: string | null
          replacement_director_id: string
          requested_at?: string
          responded_at?: string | null
          service_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          expires_at?: string | null
          id?: string
          notes?: string | null
          original_director_id?: string
          reason?: string | null
          replacement_director_id?: string
          requested_at?: string
          responded_at?: string | null
          service_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "director_replacement_requests_original_director_id_fkey"
            columns: ["original_director_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "director_replacement_requests_original_director_id_fkey"
            columns: ["original_director_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "director_replacement_requests_replacement_director_id_fkey"
            columns: ["replacement_director_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "director_replacement_requests_replacement_director_id_fkey"
            columns: ["replacement_director_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "director_replacement_requests_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      director_replacements: {
        Row: {
          created_at: string
          expires_at: string | null
          id: string
          original_director_id: string | null
          reason: string | null
          replacement_director_id: string | null
          requested_at: string
          responded_at: string | null
          service_id: string | null
          status: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string | null
          id?: string
          original_director_id?: string | null
          reason?: string | null
          replacement_director_id?: string | null
          requested_at?: string
          responded_at?: string | null
          service_id?: string | null
          status?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          expires_at?: string | null
          id?: string
          original_director_id?: string | null
          reason?: string | null
          replacement_director_id?: string | null
          requested_at?: string
          responded_at?: string | null
          service_id?: string | null
          status?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "director_replacements_original_director_id_fkey"
            columns: ["original_director_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "director_replacements_original_director_id_fkey"
            columns: ["original_director_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "director_replacements_replacement_director_id_fkey"
            columns: ["replacement_director_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "director_replacements_replacement_director_id_fkey"
            columns: ["replacement_director_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "director_replacements_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      director_song_keys: {
        Row: {
          created_at: string
          director_id: string
          id: string
          notes: string | null
          preferred_key: string
          song_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          director_id: string
          id?: string
          notes?: string | null
          preferred_key: string
          song_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          director_id?: string
          id?: string
          notes?: string | null
          preferred_key?: string
          song_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "director_song_keys_song_id_fkey"
            columns: ["song_id"]
            isOneToOne: false
            referencedRelation: "songs"
            referencedColumns: ["id"]
          },
        ]
      }
      event_program_items: {
        Row: {
          created_at: string | null
          description: string | null
          duration_minutes: number | null
          event_id: string
          highlight_color: string | null
          id: string
          item_order: number | null
          notes: string | null
          responsible_person: string | null
          time_slot: string | null
          title: string
          updated_at: string | null
          worship_set_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          duration_minutes?: number | null
          event_id: string
          highlight_color?: string | null
          id?: string
          item_order?: number | null
          notes?: string | null
          responsible_person?: string | null
          time_slot?: string | null
          title: string
          updated_at?: string | null
          worship_set_id?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          duration_minutes?: number | null
          event_id?: string
          highlight_color?: string | null
          id?: string
          item_order?: number | null
          notes?: string | null
          responsible_person?: string | null
          time_slot?: string | null
          title?: string
          updated_at?: string | null
          worship_set_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_program_items_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "special_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_program_items_worship_set_id_fkey"
            columns: ["worship_set_id"]
            isOneToOne: false
            referencedRelation: "event_worship_sets"
            referencedColumns: ["id"]
          },
        ]
      }
      event_set_songs: {
        Row: {
          created_at: string | null
          id: string
          notes: string | null
          responsible_id: string | null
          responsible_person: string | null
          set_id: string
          song_id: string | null
          song_order: number
          song_title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          notes?: string | null
          responsible_id?: string | null
          responsible_person?: string | null
          set_id: string
          song_id?: string | null
          song_order?: number
          song_title: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          notes?: string | null
          responsible_id?: string | null
          responsible_person?: string | null
          set_id?: string
          song_id?: string | null
          song_order?: number
          song_title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_set_songs_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_set_songs_responsible_id_fkey"
            columns: ["responsible_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_set_songs_set_id_fkey"
            columns: ["set_id"]
            isOneToOne: false
            referencedRelation: "event_worship_sets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_set_songs_song_id_fkey"
            columns: ["song_id"]
            isOneToOne: false
            referencedRelation: "songs"
            referencedColumns: ["id"]
          },
        ]
      }
      event_statistics: {
        Row: {
          completed_at: string
          created_at: string
          created_by: string | null
          event_id: string
          id: string
          item_stats: NonNullable<Json>
          recommendations: string[] | null
          total_actual_duration: number
          total_planned_duration: number
          total_preparation_time: number
        }
        ComputedFields: never
        Insert: {
          completed_at?: string
          created_at?: string
          created_by?: string | null
          event_id: string
          id?: string
          item_stats?: NonNullable<Json>
          recommendations?: string[] | null
          total_actual_duration: number
          total_planned_duration: number
          total_preparation_time: number
        }
        Update: {
          completed_at?: string
          created_at?: string
          created_by?: string | null
          event_id?: string
          id?: string
          item_stats?: NonNullable<Json>
          recommendations?: string[] | null
          total_actual_duration?: number
          total_planned_duration?: number
          total_preparation_time?: number
        }
        Relationships: [
          {
            foreignKeyName: "event_statistics_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "special_events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_worship_sets: {
        Row: {
          created_at: string | null
          duration_minutes: number | null
          event_id: string
          id: string
          notes: string | null
          set_name: string
          set_order: number
          set_type: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          duration_minutes?: number | null
          event_id: string
          id?: string
          notes?: string | null
          set_name: string
          set_order?: number
          set_type?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          duration_minutes?: number | null
          event_id?: string
          id?: string
          notes?: string | null
          set_name?: string
          set_order?: number
          set_type?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "event_worship_sets_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "special_events"
            referencedColumns: ["id"]
          },
        ]
      }
      finance_campaigns: {
        Row: {
          created_at: string
          created_by: string
          deadline: string | null
          department: Database["public"]["Enums"]["inventory_department"] | null
          description: string | null
          goal_amount: number
          id: string
          is_active: boolean
          scope: Database["public"]["Enums"]["campaign_scope"]
          title: string
          updated_at: string
          worship_group_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          deadline?: string | null
          department?:
            | Database["public"]["Enums"]["inventory_department"]
            | null
          description?: string | null
          goal_amount: number
          id?: string
          is_active?: boolean
          scope?: Database["public"]["Enums"]["campaign_scope"]
          title: string
          updated_at?: string
          worship_group_id?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string
          deadline?: string | null
          department?:
            | Database["public"]["Enums"]["inventory_department"]
            | null
          description?: string | null
          goal_amount?: number
          id?: string
          is_active?: boolean
          scope?: Database["public"]["Enums"]["campaign_scope"]
          title?: string
          updated_at?: string
          worship_group_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "finance_campaigns_worship_group_id_fkey"
            columns: ["worship_group_id"]
            isOneToOne: false
            referencedRelation: "worship_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      finance_contributions: {
        Row: {
          amount: number
          campaign_id: string
          contribution_date: string
          contributor_name: string | null
          created_at: string
          id: string
          member_id: string | null
          method: Database["public"]["Enums"]["finance_method"]
          note: string | null
          receipt_url: string | null
          recorded_by: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          campaign_id: string
          contribution_date?: string
          contributor_name?: string | null
          created_at?: string
          id?: string
          member_id?: string | null
          method?: Database["public"]["Enums"]["finance_method"]
          note?: string | null
          receipt_url?: string | null
          recorded_by: string
          updated_at?: string
        }
        Update: {
          amount?: number
          campaign_id?: string
          contribution_date?: string
          contributor_name?: string | null
          created_at?: string
          id?: string
          member_id?: string | null
          method?: Database["public"]["Enums"]["finance_method"]
          note?: string | null
          receipt_url?: string | null
          recorded_by?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "finance_contributions_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "finance_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "finance_contributions_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "finance_contributions_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members_basic"
            referencedColumns: ["id"]
          },
        ]
      }
      finance_income: {
        Row: {
          amount: number
          category: string | null
          created_at: string
          description: string | null
          donor: string | null
          id: string
          income_date: string
          method: Database["public"]["Enums"]["finance_method"]
          receipt_url: string | null
          recorded_by: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          category?: string | null
          created_at?: string
          description?: string | null
          donor?: string | null
          id?: string
          income_date?: string
          method?: Database["public"]["Enums"]["finance_method"]
          receipt_url?: string | null
          recorded_by?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          category?: string | null
          created_at?: string
          description?: string | null
          donor?: string | null
          id?: string
          income_date?: string
          method?: Database["public"]["Enums"]["finance_method"]
          receipt_url?: string | null
          recorded_by?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      floor_replacement_requests: {
        Row: {
          created_at: string
          id: string
          original_member_id: string
          reason: string | null
          replacement_member_id: string
          requested_by: string
          responded_at: string | null
          responded_by: string | null
          service_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          original_member_id: string
          reason?: string | null
          replacement_member_id: string
          requested_by?: string
          responded_at?: string | null
          responded_by?: string | null
          service_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          original_member_id?: string
          reason?: string | null
          replacement_member_id?: string
          requested_by?: string
          responded_at?: string | null
          responded_by?: string | null
          service_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "floor_replacement_requests_original_member_id_fkey"
            columns: ["original_member_id"]
            isOneToOne: false
            referencedRelation: "floor_team_members"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "floor_replacement_requests_replacement_member_id_fkey"
            columns: ["replacement_member_id"]
            isOneToOne: false
            referencedRelation: "floor_team_members"
            referencedColumns: ["member_id"]
          },
          {
            foreignKeyName: "floor_replacement_requests_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      floor_team_members: {
        Row: {
          created_at: string
          manager_user_id: string | null
          member_id: string
          team_role: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          manager_user_id?: string | null
          member_id: string
          team_role: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          manager_user_id?: string | null
          member_id?: string
          team_role?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "floor_team_members_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: true
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "floor_team_members_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: true
            referencedRelation: "members_basic"
            referencedColumns: ["id"]
          },
        ]
      }
      frequent_contacts: {
        Row: {
          contact_id: string
          id: string
          interaction_count: number | null
          last_interaction_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          contact_id: string
          id?: string
          interaction_count?: number | null
          last_interaction_at?: string | null
          user_id: string
        }
        Update: {
          contact_id?: string
          id?: string
          interaction_count?: number | null
          last_interaction_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "frequent_contacts_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "frequent_contacts_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "frequent_contacts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "frequent_contacts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      group_members: {
        Row: {
          created_at: string | null
          group_id: string | null
          id: string
          instrument: Database["public"]["Enums"]["instrument_type"]
          is_active: boolean | null
          is_leader: boolean | null
          joined_date: string | null
          mic_order: number | null
          notes: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          group_id?: string | null
          id?: string
          instrument: Database["public"]["Enums"]["instrument_type"]
          is_active?: boolean | null
          is_leader?: boolean | null
          joined_date?: string | null
          mic_order?: number | null
          notes?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          group_id?: string | null
          id?: string
          instrument?: Database["public"]["Enums"]["instrument_type"]
          is_active?: boolean | null
          is_leader?: boolean | null
          joined_date?: string | null
          mic_order?: number | null
          notes?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "group_members_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "worship_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "members_basic"
            referencedColumns: ["id"]
          },
        ]
      }
      instrument_training: {
        Row: {
          audio_url: string | null
          completed_at: string | null
          created_at: string
          difficulty_level: number | null
          duration_minutes: number | null
          exercise_description: string | null
          exercise_name: string
          id: string
          instrument: string
          is_completed: boolean | null
          key_signature: string | null
          notes: string | null
          practice_score: number | null
          sheet_music_url: string | null
          target_techniques: string[] | null
          tempo: number | null
          updated_at: string
          user_id: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          audio_url?: string | null
          completed_at?: string | null
          created_at?: string
          difficulty_level?: number | null
          duration_minutes?: number | null
          exercise_description?: string | null
          exercise_name: string
          id?: string
          instrument: string
          is_completed?: boolean | null
          key_signature?: string | null
          notes?: string | null
          practice_score?: number | null
          sheet_music_url?: string | null
          target_techniques?: string[] | null
          tempo?: number | null
          updated_at?: string
          user_id: string
          video_url?: string | null
        }
        Update: {
          audio_url?: string | null
          completed_at?: string | null
          created_at?: string
          difficulty_level?: number | null
          duration_minutes?: number | null
          exercise_description?: string | null
          exercise_name?: string
          id?: string
          instrument?: string
          is_completed?: boolean | null
          key_signature?: string | null
          notes?: string | null
          practice_score?: number | null
          sheet_music_url?: string | null
          target_techniques?: string[] | null
          tempo?: number | null
          updated_at?: string
          user_id?: string
          video_url?: string | null
        }
        Relationships: []
      }
      inventory_items: {
        Row: {
          acquisition_cost: number | null
          acquisition_date: string | null
          assigned_member_id: string | null
          created_at: string
          created_by: string | null
          department: Database["public"]["Enums"]["inventory_department"]
          id: string
          loaned_to: string | null
          name: string
          notes: string | null
          photo_url: string | null
          serial_number: string | null
          status: Database["public"]["Enums"]["inventory_status"]
          subcategory: string | null
          updated_at: string
          useful_life_months: number | null
        }
        ComputedFields: never
        Insert: {
          acquisition_cost?: number | null
          acquisition_date?: string | null
          assigned_member_id?: string | null
          created_at?: string
          created_by?: string | null
          department: Database["public"]["Enums"]["inventory_department"]
          id?: string
          loaned_to?: string | null
          name: string
          notes?: string | null
          photo_url?: string | null
          serial_number?: string | null
          status?: Database["public"]["Enums"]["inventory_status"]
          subcategory?: string | null
          updated_at?: string
          useful_life_months?: number | null
        }
        Update: {
          acquisition_cost?: number | null
          acquisition_date?: string | null
          assigned_member_id?: string | null
          created_at?: string
          created_by?: string | null
          department?: Database["public"]["Enums"]["inventory_department"]
          id?: string
          loaned_to?: string | null
          name?: string
          notes?: string | null
          photo_url?: string | null
          serial_number?: string | null
          status?: Database["public"]["Enums"]["inventory_status"]
          subcategory?: string | null
          updated_at?: string
          useful_life_months?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "inventory_items_assigned_member_id_fkey"
            columns: ["assigned_member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_items_assigned_member_id_fkey"
            columns: ["assigned_member_id"]
            isOneToOne: false
            referencedRelation: "members_basic"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_replacement_requests: {
        Row: {
          admin_response: string | null
          created_at: string
          id: string
          item_id: string
          priority: string
          reason: string
          requested_by: string
          responded_at: string | null
          responded_by: string | null
          status: Database["public"]["Enums"]["replacement_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_response?: string | null
          created_at?: string
          id?: string
          item_id: string
          priority?: string
          reason: string
          requested_by: string
          responded_at?: string | null
          responded_by?: string | null
          status?: Database["public"]["Enums"]["replacement_status"]
          updated_at?: string
        }
        Update: {
          admin_response?: string | null
          created_at?: string
          id?: string
          item_id?: string
          priority?: string
          reason?: string
          requested_by?: string
          responded_at?: string | null
          responded_by?: string | null
          status?: Database["public"]["Enums"]["replacement_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_replacement_requests_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          },
        ]
      }
      live_event_sessions: {
        Row: {
          completed_items: number[]
          created_at: string
          current_item_index: number
          elapsed_seconds: number
          event_end_time: string | null
          event_id: string
          event_start_time: string | null
          id: string
          is_paused: boolean
          is_preparation_phase: boolean
          is_running: boolean
          item_actual_times: NonNullable<Json>
          last_updated_at: string
          last_updated_by: string | null
          preparation_seconds: number
        }
        ComputedFields: never
        Insert: {
          completed_items?: number[]
          created_at?: string
          current_item_index?: number
          elapsed_seconds?: number
          event_end_time?: string | null
          event_id: string
          event_start_time?: string | null
          id?: string
          is_paused?: boolean
          is_preparation_phase?: boolean
          is_running?: boolean
          item_actual_times?: NonNullable<Json>
          last_updated_at?: string
          last_updated_by?: string | null
          preparation_seconds?: number
        }
        Update: {
          completed_items?: number[]
          created_at?: string
          current_item_index?: number
          elapsed_seconds?: number
          event_end_time?: string | null
          event_id?: string
          event_start_time?: string | null
          id?: string
          is_paused?: boolean
          is_preparation_phase?: boolean
          is_running?: boolean
          item_actual_times?: NonNullable<Json>
          last_updated_at?: string
          last_updated_by?: string | null
          preparation_seconds?: number
        }
        Relationships: [
          {
            foreignKeyName: "live_event_sessions_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "special_events"
            referencedColumns: ["id"]
          },
        ]
      }
      member_aliases: {
        Row: {
          alias: string
          created_at: string
          created_by: string
          id: string
          is_active: boolean | null
          profile_id: string
        }
        ComputedFields: never
        Insert: {
          alias: string
          created_at?: string
          created_by: string
          id?: string
          is_active?: boolean | null
          profile_id: string
        }
        Update: {
          alias?: string
          created_at?: string
          created_by?: string
          id?: string
          is_active?: boolean | null
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "member_aliases_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "member_aliases_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      member_leaves: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          end_date: string | null
          id: string
          is_indefinite: boolean
          leave_type: Database["public"]["Enums"]["leave_type"]
          member_id: string
          notes: string | null
          reason: string | null
          reason_visible: boolean
          rejection_reason: string | null
          requested_by: string | null
          start_date: string
          status: Database["public"]["Enums"]["leave_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          end_date?: string | null
          id?: string
          is_indefinite?: boolean
          leave_type: Database["public"]["Enums"]["leave_type"]
          member_id: string
          notes?: string | null
          reason?: string | null
          reason_visible?: boolean
          rejection_reason?: string | null
          requested_by?: string | null
          start_date?: string
          status?: Database["public"]["Enums"]["leave_status"]
          updated_at?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          end_date?: string | null
          id?: string
          is_indefinite?: boolean
          leave_type?: Database["public"]["Enums"]["leave_type"]
          member_id?: string
          notes?: string | null
          reason?: string | null
          reason_visible?: boolean
          rejection_reason?: string | null
          requested_by?: string | null
          start_date?: string
          status?: Database["public"]["Enums"]["leave_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "member_leaves_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "member_leaves_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "member_leaves_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "member_leaves_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members_basic"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "member_leaves_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "member_leaves_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      member_ministry_roles: {
        Row: {
          created_at: string
          member_id: string
          ministry_role: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          member_id: string
          ministry_role: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          member_id?: string
          ministry_role?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "member_ministry_roles_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "member_ministry_roles_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members_basic"
            referencedColumns: ["id"]
          },
        ]
      }
      members: {
        Row: {
          apellidos: string
          cargo: Database["public"]["Enums"]["member_role"]
          celular: string | null
          contacto_emergencia: string | null
          created_at: string | null
          direccion: string | null
          email: string | null
          fecha_nacimiento: string | null
          grupo: Database["public"]["Enums"]["member_group"] | null
          id: string
          is_active: boolean | null
          nombres: string
          persona_reporte: string | null
          photo_url: string | null
          referencias: string | null
          telefono: string | null
          tipo_sangre: Database["public"]["Enums"]["blood_type"] | null
          updated_at: string | null
          voz_instrumento: string | null
        }
        ComputedFields: never
        Insert: {
          apellidos: string
          cargo: Database["public"]["Enums"]["member_role"]
          celular?: string | null
          contacto_emergencia?: string | null
          created_at?: string | null
          direccion?: string | null
          email?: string | null
          fecha_nacimiento?: string | null
          grupo?: Database["public"]["Enums"]["member_group"] | null
          id?: string
          is_active?: boolean | null
          nombres: string
          persona_reporte?: string | null
          photo_url?: string | null
          referencias?: string | null
          telefono?: string | null
          tipo_sangre?: Database["public"]["Enums"]["blood_type"] | null
          updated_at?: string | null
          voz_instrumento?: string | null
        }
        Update: {
          apellidos?: string
          cargo?: Database["public"]["Enums"]["member_role"]
          celular?: string | null
          contacto_emergencia?: string | null
          created_at?: string | null
          direccion?: string | null
          email?: string | null
          fecha_nacimiento?: string | null
          grupo?: Database["public"]["Enums"]["member_group"] | null
          id?: string
          is_active?: boolean | null
          nombres?: string
          persona_reporte?: string | null
          photo_url?: string | null
          referencias?: string | null
          telefono?: string | null
          tipo_sangre?: Database["public"]["Enums"]["blood_type"] | null
          updated_at?: string | null
          voz_instrumento?: string | null
        }
        Relationships: []
      }
      ministry_members: {
        Row: {
          created_at: string | null
          department: string | null
          id: string
          is_exempt_from_subscription: boolean | null
          notes: string | null
          position: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          department?: string | null
          id?: string
          is_exempt_from_subscription?: boolean | null
          notes?: string | null
          position: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          department?: string | null
          id?: string
          is_exempt_from_subscription?: boolean | null
          notes?: string | null
          position?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      multimedia_replacement_requests: {
        Row: {
          created_at: string
          expires_at: string | null
          id: string
          notes: string | null
          original_member_id: string
          reason: string | null
          replacement_member_id: string
          requested_at: string
          responded_at: string | null
          role: string
          service_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string | null
          id?: string
          notes?: string | null
          original_member_id: string
          reason?: string | null
          replacement_member_id: string
          requested_at?: string
          responded_at?: string | null
          role: string
          service_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          expires_at?: string | null
          id?: string
          notes?: string | null
          original_member_id?: string
          reason?: string | null
          replacement_member_id?: string
          requested_at?: string
          responded_at?: string | null
          role?: string
          service_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "multimedia_replacement_requests_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      musician_replacement_requests: {
        Row: {
          created_at: string
          expires_at: string | null
          id: string
          instrument: string
          notes: string | null
          original_member_id: string
          reason: string | null
          replacement_member_id: string
          requested_at: string
          responded_at: string | null
          service_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string | null
          id?: string
          instrument: string
          notes?: string | null
          original_member_id: string
          reason?: string | null
          replacement_member_id: string
          requested_at?: string
          responded_at?: string | null
          service_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          expires_at?: string | null
          id?: string
          instrument?: string
          notes?: string | null
          original_member_id?: string
          reason?: string | null
          replacement_member_id?: string
          requested_at?: string
          responded_at?: string | null
          service_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "musician_replacement_requests_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_daily_locks: {
        Row: {
          created_at: string
          id: string
          lock_date: string
          notification_type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          lock_date: string
          notification_type: string
        }
        Update: {
          created_at?: string
          id?: string
          lock_date?: string
          notification_type?: string
        }
        Relationships: []
      }
      notification_settings: {
        Row: {
          agenda_notifications: boolean | null
          created_at: string
          director_replacement_notifications: boolean | null
          email_notifications: boolean | null
          id: string
          repertory_notifications: boolean | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          agenda_notifications?: boolean | null
          created_at?: string
          director_replacement_notifications?: boolean | null
          email_notifications?: boolean | null
          id?: string
          repertory_notifications?: boolean | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          agenda_notifications?: boolean | null
          created_at?: string
          director_replacement_notifications?: boolean | null
          email_notifications?: boolean | null
          id?: string
          repertory_notifications?: boolean | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "notification_settings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notification_settings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      outfit_photos: {
        Row: {
          created_at: string
          id: string
          notes: string | null
          photo_date: string
          photo_url: string
          service_id: string | null
          storage_path: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          notes?: string | null
          photo_date?: string
          photo_url: string
          service_id?: string | null
          storage_path: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          notes?: string | null
          photo_date?: string
          photo_url?: string
          service_id?: string | null
          storage_path?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "outfit_photos_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "outfit_photos_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "outfit_photos_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      password_reset_requests: {
        Row: {
          admin_notified: boolean | null
          created_at: string
          expires_at: string | null
          id: string
          requested_by: string | null
          status: string | null
          user_email: string
        }
        ComputedFields: never
        Insert: {
          admin_notified?: boolean | null
          created_at?: string
          expires_at?: string | null
          id?: string
          requested_by?: string | null
          status?: string | null
          user_email: string
        }
        Update: {
          admin_notified?: boolean | null
          created_at?: string
          expires_at?: string | null
          id?: string
          requested_by?: string | null
          status?: string | null
          user_email?: string
        }
        Relationships: []
      }
      personal_assistant_config: {
        Row: {
          created_at: string
          expense_categories: string[] | null
          id: string
          monthly_budget: number | null
          preferred_voice: string | null
          reminder_preferences: Json | null
          savings_goal: number | null
          updated_at: string
          user_id: string
          voice_commands_enabled: boolean | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expense_categories?: string[] | null
          id?: string
          monthly_budget?: number | null
          preferred_voice?: string | null
          reminder_preferences?: Json | null
          savings_goal?: number | null
          updated_at?: string
          user_id: string
          voice_commands_enabled?: boolean | null
        }
        Update: {
          created_at?: string
          expense_categories?: string[] | null
          id?: string
          monthly_budget?: number | null
          preferred_voice?: string | null
          reminder_preferences?: Json | null
          savings_goal?: number | null
          updated_at?: string
          user_id?: string
          voice_commands_enabled?: boolean | null
        }
        Relationships: []
      }
      personal_expenses: {
        Row: {
          amount: number
          category: string
          created_at: string
          description: string | null
          encrypted_notes: string | null
          expense_date: string
          expense_type: string
          id: string
          is_recurring: boolean | null
          recurring_frequency: string | null
          tags: string[] | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          category: string
          created_at?: string
          description?: string | null
          encrypted_notes?: string | null
          expense_date?: string
          expense_type: string
          id?: string
          is_recurring?: boolean | null
          recurring_frequency?: string | null
          tags?: string[] | null
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          category?: string
          created_at?: string
          description?: string | null
          encrypted_notes?: string | null
          expense_date?: string
          expense_type?: string
          id?: string
          is_recurring?: boolean | null
          recurring_frequency?: string | null
          tags?: string[] | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      poll_options: {
        Row: {
          color: string | null
          created_at: string
          id: string
          label: string
          member_id: string | null
          photo_url: string | null
          poll_id: string
          sort_order: number
          style: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string
          id?: string
          label: string
          member_id?: string | null
          photo_url?: string | null
          poll_id: string
          sort_order?: number
          style?: string | null
          updated_at?: string
        }
        Update: {
          color?: string | null
          created_at?: string
          id?: string
          label?: string
          member_id?: string | null
          photo_url?: string | null
          poll_id?: string
          sort_order?: number
          style?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "poll_options_poll_id_fkey"
            columns: ["poll_id"]
            isOneToOne: false
            referencedRelation: "polls"
            referencedColumns: ["id"]
          },
        ]
      }
      poll_participants: {
        Row: {
          created_at: string
          id: string
          poll_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          poll_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          poll_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "poll_participants_poll_id_fkey"
            columns: ["poll_id"]
            isOneToOne: false
            referencedRelation: "polls"
            referencedColumns: ["id"]
          },
        ]
      }
      poll_votes: {
        Row: {
          created_at: string
          id: string
          option_id: string
          poll_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          option_id: string
          poll_id: string
        }
        Update: {
          created_at?: string
          id?: string
          option_id?: string
          poll_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "poll_votes_option_id_fkey"
            columns: ["option_id"]
            isOneToOne: false
            referencedRelation: "poll_options"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "poll_votes_poll_id_fkey"
            columns: ["poll_id"]
            isOneToOne: false
            referencedRelation: "polls"
            referencedColumns: ["id"]
          },
        ]
      }
      polls: {
        Row: {
          category: string | null
          closes_at: string | null
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          kind: Database["public"]["Enums"]["poll_kind"]
          multiple_choice: boolean
          position_title: string | null
          status: Database["public"]["Enums"]["poll_status"]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          closes_at?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          kind?: Database["public"]["Enums"]["poll_kind"]
          multiple_choice?: boolean
          position_title?: string | null
          status?: Database["public"]["Enums"]["poll_status"]
          title: string
          updated_at?: string
        }
        Update: {
          category?: string | null
          closes_at?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          kind?: Database["public"]["Enums"]["poll_kind"]
          multiple_choice?: boolean
          position_title?: string | null
          status?: Database["public"]["Enums"]["poll_status"]
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          address: string | null
          approved_at: string | null
          approved_by: string | null
          birthdate: string | null
          created_at: string | null
          email: string | null
          emergency_contact: string | null
          emergency_phone: string | null
          full_name: string
          id: string
          is_active: boolean | null
          is_approved: boolean | null
          joined_date: string | null
          needs_password_change: boolean | null
          notes: string | null
          phone: string | null
          photo_url: string | null
          repertory_view_preference: string | null
          role: Database["public"]["Enums"]["user_role"] | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          approved_at?: string | null
          approved_by?: string | null
          birthdate?: string | null
          created_at?: string | null
          email?: string | null
          emergency_contact?: string | null
          emergency_phone?: string | null
          full_name: string
          id: string
          is_active?: boolean | null
          is_approved?: boolean | null
          joined_date?: string | null
          needs_password_change?: boolean | null
          notes?: string | null
          phone?: string | null
          photo_url?: string | null
          repertory_view_preference?: string | null
          role?: Database["public"]["Enums"]["user_role"] | null
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          approved_at?: string | null
          approved_by?: string | null
          birthdate?: string | null
          created_at?: string | null
          email?: string | null
          emergency_contact?: string | null
          emergency_phone?: string | null
          full_name?: string
          id?: string
          is_active?: boolean | null
          is_approved?: boolean | null
          joined_date?: string | null
          needs_password_change?: boolean | null
          notes?: string | null
          phone?: string | null
          photo_url?: string | null
          repertory_view_preference?: string | null
          role?: Database["public"]["Enums"]["user_role"] | null
          updated_at?: string | null
        }
        Relationships: []
      }
      push_notification_logs: {
        Row: {
          created_at: string | null
          device_token: string | null
          id: string
          message: string | null
          sent_at: string | null
          status: string | null
          title: string | null
          type: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          device_token?: string | null
          id?: string
          message?: string | null
          sent_at?: string | null
          status?: string | null
          title?: string | null
          type?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          device_token?: string | null
          id?: string
          message?: string | null
          sent_at?: string | null
          status?: string | null
          title?: string | null
          type?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      rehearsal_participants: {
        Row: {
          id: string
          invitation_status: string | null
          invited_by: string | null
          joined_at: string | null
          role: string
          session_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          invitation_status?: string | null
          invited_by?: string | null
          joined_at?: string | null
          role?: string
          session_id: string
          user_id: string
        }
        Update: {
          id?: string
          invitation_status?: string | null
          invited_by?: string | null
          joined_at?: string | null
          role?: string
          session_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "rehearsal_participants_invited_by_fk"
            columns: ["invited_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rehearsal_participants_invited_by_fk"
            columns: ["invited_by"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rehearsal_participants_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "rehearsal_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rehearsal_participants_user_id_fk"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rehearsal_participants_user_id_fk"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      rehearsal_sessions: {
        Row: {
          backing_track_url: string | null
          created_at: string
          created_by: string
          description: string | null
          group_id: string
          id: string
          is_published: boolean | null
          session_name: string | null
          song_id: string | null
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          backing_track_url?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          group_id: string
          id?: string
          is_published?: boolean | null
          session_name?: string | null
          song_id?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          backing_track_url?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          group_id?: string
          id?: string
          is_published?: boolean | null
          session_name?: string | null
          song_id?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rehearsal_sessions_created_by_fk"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rehearsal_sessions_created_by_fk"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rehearsal_sessions_song_id_fkey"
            columns: ["song_id"]
            isOneToOne: false
            referencedRelation: "songs"
            referencedColumns: ["id"]
          },
        ]
      }
      rehearsal_tracks: {
        Row: {
          audio_url: string | null
          created_at: string
          duration_seconds: number | null
          id: string
          is_backing_track: boolean | null
          is_muted: boolean | null
          is_published: boolean | null
          participant_id: string | null
          session_id: string
          start_offset: number
          track_name: string | null
          track_type: string
          updated_at: string
          user_id: string
          video_url: string | null
          volume_level: number | null
        }
        ComputedFields: never
        Insert: {
          audio_url?: string | null
          created_at?: string
          duration_seconds?: number | null
          id?: string
          is_backing_track?: boolean | null
          is_muted?: boolean | null
          is_published?: boolean | null
          participant_id?: string | null
          session_id: string
          start_offset?: number
          track_name?: string | null
          track_type: string
          updated_at?: string
          user_id: string
          video_url?: string | null
          volume_level?: number | null
        }
        Update: {
          audio_url?: string | null
          created_at?: string
          duration_seconds?: number | null
          id?: string
          is_backing_track?: boolean | null
          is_muted?: boolean | null
          is_published?: boolean | null
          participant_id?: string | null
          session_id?: string
          start_offset?: number
          track_name?: string | null
          track_type?: string
          updated_at?: string
          user_id?: string
          video_url?: string | null
          volume_level?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "rehearsal_tracks_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "rehearsal_participants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rehearsal_tracks_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "rehearsal_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rehearsal_tracks_user_id_fk"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rehearsal_tracks_user_id_fk"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      scheduled_notifications: {
        Row: {
          created_at: string
          created_by: string | null
          days_of_week: number[]
          description: string | null
          id: string
          is_active: boolean
          metadata: Json | null
          name: string
          notification_type: string
          target_audience: string | null
          time: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          days_of_week?: number[]
          description?: string | null
          id?: string
          is_active?: boolean
          metadata?: Json | null
          name: string
          notification_type?: string
          target_audience?: string | null
          time: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          days_of_week?: number[]
          description?: string | null
          id?: string
          is_active?: boolean
          metadata?: Json | null
          name?: string
          notification_type?: string
          target_audience?: string | null
          time?: string
          updated_at?: string
        }
        Relationships: []
      }
      screen_permissions: {
        Row: {
          can_edit: boolean | null
          can_view: boolean | null
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          screen_category: string
          screen_name: string
          screen_path: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          can_edit?: boolean | null
          can_view?: boolean | null
          created_at?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          screen_category: string
          screen_name: string
          screen_path: string
          updated_at?: string | null
        }
        Update: {
          can_edit?: boolean | null
          can_view?: boolean | null
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          screen_category?: string
          screen_name?: string
          screen_path?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      service_songs: {
        Row: {
          created_at: string
          id: string
          notes: string | null
          service_id: string
          song_id: string
          song_order: number | null
          song_purpose: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          notes?: string | null
          service_id: string
          song_id: string
          song_order?: number | null
          song_purpose?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          notes?: string | null
          service_id?: string
          song_id?: string
          song_order?: number | null
          song_purpose?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_songs_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_songs_song_id_fkey"
            columns: ["song_id"]
            isOneToOne: false
            referencedRelation: "songs"
            referencedColumns: ["id"]
          },
        ]
      }
      services: {
        Row: {
          all_groups: boolean
          assigned_group_id: string | null
          choir_breaks: string | null
          created_at: string | null
          created_by: string | null
          description: string | null
          id: string
          is_confirmed: boolean | null
          leader: string | null
          location: string | null
          month_name: string | null
          month_order: number | null
          notes: string | null
          service_date: string
          service_type: string | null
          special_activity: string | null
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          all_groups?: boolean
          assigned_group_id?: string | null
          choir_breaks?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          is_confirmed?: boolean | null
          leader?: string | null
          location?: string | null
          month_name?: string | null
          month_order?: number | null
          notes?: string | null
          service_date: string
          service_type?: string | null
          special_activity?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          all_groups?: boolean
          assigned_group_id?: string | null
          choir_breaks?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          is_confirmed?: boolean | null
          leader?: string | null
          location?: string | null
          month_name?: string | null
          month_order?: number | null
          notes?: string | null
          service_date?: string
          service_type?: string | null
          special_activity?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "services_assigned_group_id_fkey"
            columns: ["assigned_group_id"]
            isOneToOne: false
            referencedRelation: "worship_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "services_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "services_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      song_selections: {
        Row: {
          created_at: string
          id: string
          notification_sent: boolean | null
          preferred_key: string | null
          selected_by: string
          selection_reason: string | null
          service_id: string
          song_id: string
          song_purpose: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          notification_sent?: boolean | null
          preferred_key?: string | null
          selected_by: string
          selection_reason?: string | null
          service_id: string
          song_id: string
          song_purpose?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          notification_sent?: boolean | null
          preferred_key?: string | null
          selected_by?: string
          selection_reason?: string | null
          service_id?: string
          song_id?: string
          song_purpose?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "song_selections_selected_by_fkey"
            columns: ["selected_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "song_selections_selected_by_fkey"
            columns: ["selected_by"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "song_selections_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "song_selections_song_id_fkey"
            columns: ["song_id"]
            isOneToOne: false
            referencedRelation: "songs"
            referencedColumns: ["id"]
          },
        ]
      }
      songs: {
        Row: {
          album: string | null
          artist: string | null
          bpm: number | null
          capo: number | null
          category: string | null
          ccli: string | null
          chords: string | null
          composer: string | null
          cover_image_url: string | null
          created_at: string | null
          created_by: string | null
          difficulty_level: number | null
          director_notes: string | null
          duration: string | null
          genre: string | null
          id: string
          is_active: boolean | null
          key_signature: string | null
          language: string | null
          last_used_date: string | null
          lyrics: string | null
          lyrics_format: NonNullable<Json>
          mood: string | null
          sheet_music_url: string | null
          song_type: string | null
          spotify_link: string | null
          tags: string[] | null
          tempo: string | null
          theme: string | null
          time_signature: string | null
          title: string
          tuning: string | null
          updated_at: string | null
          usage_count: number | null
          vocal_range: string | null
          year: number | null
          youtube_link: string | null
        }
        ComputedFields: never
        Insert: {
          album?: string | null
          artist?: string | null
          bpm?: number | null
          capo?: number | null
          category?: string | null
          ccli?: string | null
          chords?: string | null
          composer?: string | null
          cover_image_url?: string | null
          created_at?: string | null
          created_by?: string | null
          difficulty_level?: number | null
          director_notes?: string | null
          duration?: string | null
          genre?: string | null
          id?: string
          is_active?: boolean | null
          key_signature?: string | null
          language?: string | null
          last_used_date?: string | null
          lyrics?: string | null
          lyrics_format?: NonNullable<Json>
          mood?: string | null
          sheet_music_url?: string | null
          song_type?: string | null
          spotify_link?: string | null
          tags?: string[] | null
          tempo?: string | null
          theme?: string | null
          time_signature?: string | null
          title: string
          tuning?: string | null
          updated_at?: string | null
          usage_count?: number | null
          vocal_range?: string | null
          year?: number | null
          youtube_link?: string | null
        }
        Update: {
          album?: string | null
          artist?: string | null
          bpm?: number | null
          capo?: number | null
          category?: string | null
          ccli?: string | null
          chords?: string | null
          composer?: string | null
          cover_image_url?: string | null
          created_at?: string | null
          created_by?: string | null
          difficulty_level?: number | null
          director_notes?: string | null
          duration?: string | null
          genre?: string | null
          id?: string
          is_active?: boolean | null
          key_signature?: string | null
          language?: string | null
          last_used_date?: string | null
          lyrics?: string | null
          lyrics_format?: NonNullable<Json>
          mood?: string | null
          sheet_music_url?: string | null
          song_type?: string | null
          spotify_link?: string | null
          tags?: string[] | null
          tempo?: string | null
          theme?: string | null
          time_signature?: string | null
          title?: string
          tuning?: string | null
          updated_at?: string | null
          usage_count?: number | null
          vocal_range?: string | null
          year?: number | null
          youtube_link?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "songs_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "songs_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      special_events: {
        Row: {
          created_at: string | null
          created_by: string | null
          description: string | null
          event_date: string
          event_type: string | null
          id: string
          location: string | null
          objectives: string | null
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          event_date: string
          event_type?: string | null
          id?: string
          location?: string | null
          objectives?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          event_date?: string
          event_type?: string | null
          id?: string
          location?: string | null
          objectives?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      system_notifications: {
        Row: {
          created_at: string
          id: string
          is_read: boolean | null
          message: string
          metadata: Json | null
          notification_category: string | null
          priority: number | null
          recipient_id: string | null
          scheduled_for: string | null
          sender_id: string | null
          title: string
          type: Database["public"]["Enums"]["notification_type"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_read?: boolean | null
          message: string
          metadata?: Json | null
          notification_category?: string | null
          priority?: number | null
          recipient_id?: string | null
          scheduled_for?: string | null
          sender_id?: string | null
          title: string
          type: Database["public"]["Enums"]["notification_type"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_read?: boolean | null
          message?: string
          metadata?: Json | null
          notification_category?: string | null
          priority?: number | null
          recipient_id?: string | null
          scheduled_for?: string | null
          sender_id?: string | null
          title?: string
          type?: Database["public"]["Enums"]["notification_type"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "system_notifications_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "system_notifications_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "system_notifications_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "system_notifications_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      training_progress: {
        Row: {
          areas_to_improve: string[] | null
          created_at: string
          id: string
          instructor_notes: string | null
          performance_score: number | null
          session_date: string
          session_duration_minutes: number | null
          strengths: string[] | null
          training_id: string
          training_type: string
          user_id: string
          user_reflection: string | null
        }
        ComputedFields: never
        Insert: {
          areas_to_improve?: string[] | null
          created_at?: string
          id?: string
          instructor_notes?: string | null
          performance_score?: number | null
          session_date?: string
          session_duration_minutes?: number | null
          strengths?: string[] | null
          training_id: string
          training_type: string
          user_id: string
          user_reflection?: string | null
        }
        Update: {
          areas_to_improve?: string[] | null
          created_at?: string
          id?: string
          instructor_notes?: string | null
          performance_score?: number | null
          session_date?: string
          session_duration_minutes?: number | null
          strengths?: string[] | null
          training_id?: string
          training_type?: string
          user_id?: string
          user_reflection?: string | null
        }
        Relationships: []
      }
      user_buzzes: {
        Row: {
          buzz_type: string
          created_at: string
          id: string
          is_read: boolean
          message: string | null
          recipient_id: string
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          buzz_type?: string
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string | null
          recipient_id: string
          sender_id: string
        }
        Update: {
          buzz_type?: string
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string | null
          recipient_id?: string
          sender_id?: string
        }
        Relationships: []
      }
      user_devices: {
        Row: {
          created_at: string
          device_token: string
          id: string
          is_active: boolean | null
          last_active: string | null
          platform: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device_token: string
          id?: string
          is_active?: boolean | null
          last_active?: string | null
          platform?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          device_token?: string
          id?: string
          is_active?: boolean | null
          last_active?: string | null
          platform?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      user_musical_training: {
        Row: {
          created_at: string
          current_level: string
          exercises_completed: number
          id: string
          instrument: string
          streak_days: number
          updated_at: string
          user_id: string
          weekly_goal: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          current_level?: string
          exercises_completed?: number
          id?: string
          instrument: string
          streak_days?: number
          updated_at?: string
          user_id: string
          weekly_goal?: number
        }
        Update: {
          created_at?: string
          current_level?: string
          exercises_completed?: number
          id?: string
          instrument?: string
          streak_days?: number
          updated_at?: string
          user_id?: string
          weekly_goal?: number
        }
        Relationships: []
      }
      user_push_subscriptions: {
        Row: {
          created_at: string
          id: string
          subscription: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          subscription: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          subscription?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_song_knowledge: {
        Row: {
          id: string
          knowledge_level: Database["public"]["Enums"]["song_knowledge"] | null
          last_updated: string | null
          notes: string | null
          song_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          knowledge_level?: Database["public"]["Enums"]["song_knowledge"] | null
          last_updated?: string | null
          notes?: string | null
          song_id?: string | null
          user_id?: string | null
        }
        Update: {
          id?: string
          knowledge_level?: Database["public"]["Enums"]["song_knowledge"] | null
          last_updated?: string | null
          notes?: string | null
          song_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_song_knowledge_song_id_fkey"
            columns: ["song_id"]
            isOneToOne: false
            referencedRelation: "songs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_song_knowledge_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_song_knowledge_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      verse_themes: {
        Row: {
          created_at: string | null
          id: string
          reflection: string | null
          theme_name: string
          updated_at: string | null
          verse_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          reflection?: string | null
          theme_name: string
          updated_at?: string | null
          verse_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          reflection?: string | null
          theme_name?: string
          updated_at?: string | null
          verse_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "verse_themes_verse_id_fkey"
            columns: ["verse_id"]
            isOneToOne: false
            referencedRelation: "bible_verses"
            referencedColumns: ["id"]
          },
        ]
      }
      vocal_training: {
        Row: {
          audio_url: string | null
          completed_at: string | null
          created_at: string
          difficulty_level: number | null
          duration_minutes: number | null
          exercise_description: string | null
          exercise_name: string
          id: string
          is_completed: boolean | null
          progress_notes: string | null
          target_skills: string[] | null
          updated_at: string
          user_id: string
          video_url: string | null
          voice_type: string
        }
        ComputedFields: never
        Insert: {
          audio_url?: string | null
          completed_at?: string | null
          created_at?: string
          difficulty_level?: number | null
          duration_minutes?: number | null
          exercise_description?: string | null
          exercise_name: string
          id?: string
          is_completed?: boolean | null
          progress_notes?: string | null
          target_skills?: string[] | null
          updated_at?: string
          user_id: string
          video_url?: string | null
          voice_type: string
        }
        Update: {
          audio_url?: string | null
          completed_at?: string | null
          created_at?: string
          difficulty_level?: number | null
          duration_minutes?: number | null
          exercise_description?: string | null
          exercise_name?: string
          id?: string
          is_completed?: boolean | null
          progress_notes?: string | null
          target_skills?: string[] | null
          updated_at?: string
          user_id?: string
          video_url?: string | null
          voice_type?: string
        }
        Relationships: []
      }
      voice_replacement_requests: {
        Row: {
          created_at: string
          expires_at: string | null
          group_name: string
          id: string
          mic_position: number | null
          notes: string | null
          original_member_id: string
          reason: string | null
          replacement_member_id: string
          requested_at: string
          responded_at: string | null
          service_id: string
          status: string
          updated_at: string
          voice_type: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string | null
          group_name: string
          id?: string
          mic_position?: number | null
          notes?: string | null
          original_member_id: string
          reason?: string | null
          replacement_member_id: string
          requested_at?: string
          responded_at?: string | null
          service_id: string
          status?: string
          updated_at?: string
          voice_type?: string | null
        }
        Update: {
          created_at?: string
          expires_at?: string | null
          group_name?: string
          id?: string
          mic_position?: number | null
          notes?: string | null
          original_member_id?: string
          reason?: string | null
          replacement_member_id?: string
          requested_at?: string
          responded_at?: string | null
          service_id?: string
          status?: string
          updated_at?: string
          voice_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "voice_replacement_requests_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      walkie_talkie_channels: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          is_active: boolean | null
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          name: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
        }
        Relationships: []
      }
      walkie_talkie_transmissions: {
        Row: {
          audio_url: string | null
          channel_id: string
          created_at: string | null
          duration_seconds: number | null
          id: string
          transmission_type: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          audio_url?: string | null
          channel_id: string
          created_at?: string | null
          duration_seconds?: number | null
          id?: string
          transmission_type?: string | null
          user_id: string
        }
        Update: {
          audio_url?: string | null
          channel_id?: string
          created_at?: string | null
          duration_seconds?: number | null
          id?: string
          transmission_type?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "walkie_talkie_transmissions_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "walkie_talkie_channels"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "walkie_talkie_transmissions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "walkie_talkie_transmissions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      worship_groups: {
        Row: {
          color_theme: string | null
          created_at: string | null
          description: string | null
          id: string
          is_active: boolean | null
          name: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          color_theme?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          updated_at?: string | null
        }
        Update: {
          color_theme?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          updated_at?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      dm_conversations: {
        Row: {
          conversation_partner: string | null
          id: string | null
          is_read: boolean | null
          last_message: string | null
          last_message_at: string | null
          partner_name: string | null
          partner_photo: string | null
          unread_count: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      members_basic: {
        Row: {
          apellidos: string | null
          cargo: Database["public"]["Enums"]["member_role"] | null
          grupo: Database["public"]["Enums"]["member_group"] | null
          id: string | null
          is_active: boolean | null
          nombres: string | null
          photo_url: string | null
        }
        ComputedFields: never
        Insert: {
          apellidos?: string | null
          cargo?: Database["public"]["Enums"]["member_role"] | null
          grupo?: Database["public"]["Enums"]["member_group"] | null
          id?: string | null
          is_active?: boolean | null
          nombres?: string | null
          photo_url?: string | null
        }
        Update: {
          apellidos?: string | null
          cargo?: Database["public"]["Enums"]["member_role"] | null
          grupo?: Database["public"]["Enums"]["member_group"] | null
          id?: string | null
          is_active?: boolean | null
          nombres?: string | null
          photo_url?: string | null
        }
        Relationships: []
      }
      profiles_public: {
        Row: {
          full_name: string | null
          id: string | null
          is_active: boolean | null
          photo_url: string | null
          role: Database["public"]["Enums"]["user_role"] | null
        }
        ComputedFields: never
        Insert: {
          full_name?: string | null
          id?: string | null
          is_active?: boolean | null
          photo_url?: string | null
          role?: Database["public"]["Enums"]["user_role"] | null
        }
        Update: {
          full_name?: string | null
          id?: string | null
          is_active?: boolean | null
          photo_url?: string | null
          role?: Database["public"]["Enums"]["user_role"] | null
        }
        Relationships: []
      }
      service_selected_songs: {
        Row: {
          artist: string | null
          category: string | null
          difficulty_level: number | null
          key_signature: string | null
          preferred_key: string | null
          selected_at: string | null
          selected_by: string | null
          selected_by_name: string | null
          selection_reason: string | null
          service_date: string | null
          service_id: string | null
          service_leader: string | null
          service_title: string | null
          song_id: string | null
          song_title: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "song_selections_selected_by_fkey"
            columns: ["selected_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "song_selections_selected_by_fkey"
            columns: ["selected_by"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "song_selections_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "song_selections_song_id_fkey"
            columns: ["song_id"]
            isOneToOne: false
            referencedRelation: "songs"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      bytea_to_text: { Args: { data: string }; Returns: string }
      can_access_rehearsal_file: {
        Args: { object_name: string }
        Returns: boolean
      }
      can_manage_campaign: {
        Args: { _campaign_id: string; _user_id: string }
        Returns: boolean
      }
      can_manage_floor: { Args: Record<PropertyKey, never>; Returns: boolean }
      can_manage_rehearsal_file: {
        Args: { object_name: string }
        Returns: boolean
      }
      expire_pending_replacements: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      get_available_directors: {
        Args: { exclude_director_id: string }
        Returns: {
          email: string
          full_name: string
          id: string
          phone: string
        }[]
      }
      get_current_user_role: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_inactive_member_ids: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      get_member_directory: {
        Args: Record<PropertyKey, never>
        Returns: {
          apellidos: string
          cargo: string
          grupo: string
          id: string
          is_active: boolean
          leave_type: string
          nombres: string
          on_leave: boolean
          photo_url: string
          voz_instrumento: string
        }[]
      }
      get_member_directory_with_roles: {
        Args: Record<PropertyKey, never>
        Returns: {
          apellidos: string
          cargo: string
          cargos: string[]
          grupo: string
          id: string
          is_active: boolean
          leave_type: string
          nombres: string
          on_leave: boolean
          photo_url: string
          voz_instrumento: string
        }[]
      }
      get_spanish_month_name: { Args: { date_input: string }; Returns: string }
      get_user_roles: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"][]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      http: {
        Args: { request: Database["public"]["CompositeTypes"]["http_request"] }
        Returns: Database["public"]["CompositeTypes"]["http_response"]
        SetofOptions: {
          from: "http_request"
          to: "http_response"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      http_delete:
        | {
            Args: { uri: string }
            Returns: Database["public"]["CompositeTypes"]["http_response"]
            SetofOptions: {
              from: "*"
              to: "http_response"
              isOneToOne: true
              isSetofReturn: false
            }
          }
        | {
            Args: { content: string; content_type: string; uri: string }
            Returns: Database["public"]["CompositeTypes"]["http_response"]
            SetofOptions: {
              from: "*"
              to: "http_response"
              isOneToOne: true
              isSetofReturn: false
            }
          }
      http_get:
        | {
            Args: { uri: string }
            Returns: Database["public"]["CompositeTypes"]["http_response"]
            SetofOptions: {
              from: "*"
              to: "http_response"
              isOneToOne: true
              isSetofReturn: false
            }
          }
        | {
            Args: { data: Json; uri: string }
            Returns: Database["public"]["CompositeTypes"]["http_response"]
            SetofOptions: {
              from: "*"
              to: "http_response"
              isOneToOne: true
              isSetofReturn: false
            }
          }
      http_head: {
        Args: { uri: string }
        Returns: Database["public"]["CompositeTypes"]["http_response"]
        SetofOptions: {
          from: "*"
          to: "http_response"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      http_header: {
        Args: { field: string; value: string }
        Returns: Database["public"]["CompositeTypes"]["http_header"]
        SetofOptions: {
          from: "*"
          to: "http_header"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      http_list_curlopt: {
        Args: Record<PropertyKey, never>
        Returns: {
          curlopt: string
          value: string
        }[]
      }
      http_patch: {
        Args: { content: string; content_type: string; uri: string }
        Returns: Database["public"]["CompositeTypes"]["http_response"]
        SetofOptions: {
          from: "*"
          to: "http_response"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      http_post:
        | {
            Args: { content: string; content_type: string; uri: string }
            Returns: Database["public"]["CompositeTypes"]["http_response"]
            SetofOptions: {
              from: "*"
              to: "http_response"
              isOneToOne: true
              isSetofReturn: false
            }
          }
        | {
            Args: { data: Json; uri: string }
            Returns: Database["public"]["CompositeTypes"]["http_response"]
            SetofOptions: {
              from: "*"
              to: "http_response"
              isOneToOne: true
              isSetofReturn: false
            }
          }
      http_put: {
        Args: { content: string; content_type: string; uri: string }
        Returns: Database["public"]["CompositeTypes"]["http_response"]
        SetofOptions: {
          from: "*"
          to: "http_response"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      http_reset_curlopt: { Args: Record<PropertyKey, never>; Returns: boolean }
      http_set_curlopt: {
        Args: { curlopt: string; value: string }
        Returns: boolean
      }
      is_administrator: { Args: { _user_id: string }; Returns: boolean }
      is_department_leader: {
        Args: {
          _department: Database["public"]["Enums"]["inventory_department"]
          _user_id: string
        }
        Returns: boolean
      }
      is_member_available: { Args: { p_member_id: string }; Returns: boolean }
      is_member_discharged: { Args: { p_member_id: string }; Returns: boolean }
      is_member_of_room: {
        Args: { _room_id: string; _user_id: string }
        Returns: boolean
      }
      is_participant_in_session: {
        Args: { _session_id: string; _user_id: string }
        Returns: boolean
      }
      is_room_moderator: {
        Args: { _room_id: string; _user_id: string }
        Returns: boolean
      }
      process_scheduled_notifications: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      process_service_notifications: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      save_member_with_roles: {
        Args: { p_details: Json; p_member_id: string; p_roles: string[] }
        Returns: string
      }
      send_push_notification: {
        Args: {
          p_message: string
          p_title: string
          p_type?: string
          p_user_id: string
        }
        Returns: Json
      }
      send_push_notification_compat: {
        Args: {
          message: string
          notification_type?: string
          title: string
          user_id: string
        }
        Returns: Json
      }
      text_to_bytea: { Args: { data: string }; Returns: string }
      urlencode:
        | { Args: { data: Json }; Returns: string }
        | {
            Args: { string: string }
            Returns: {
              error: true
            } & "Could not choose the best candidate function between: public.urlencode(string => bytea), public.urlencode(string => varchar). Try renaming the parameters or the function itself in the database so function overloading can be resolved"
          }
        | {
            Args: { string: string }
            Returns: {
              error: true
            } & "Could not choose the best candidate function between: public.urlencode(string => bytea), public.urlencode(string => varchar). Try renaming the parameters or the function itself in the database so function overloading can be resolved"
          }
    }
    Enums: {
      app_role: "admin" | "lider" | "vocal" | "musico" | "miembro"
      blood_type: "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-"
      campaign_scope:
        | "todos"
        | "sin_directiva"
        | "por_grupo"
        | "por_departamento"
      finance_method: "efectivo" | "transferencia" | "electronico" | "otro"
      instrument_type:
        | "vocals"
        | "piano"
        | "guitar"
        | "bass"
        | "drums"
        | "percussion"
        | "saxophone"
        | "trumpet"
        | "violin"
        | "other"
      inventory_department:
        | "voces_sonido"
        | "instrumentos"
        | "multimedia"
        | "danza"
      inventory_status:
        | "in_stock"
        | "assigned"
        | "loaned"
        | "damaged"
        | "retired"
      leave_status:
        | "pendiente"
        | "aprobada"
        | "rechazada"
        | "cancelada"
        | "finalizada"
      leave_type:
        | "enfermedad"
        | "maternidad"
        | "estudios"
        | "trabajo"
        | "vacaciones"
        | "disciplina"
        | "suspension"
        | "baja_definitiva"
        | "otra"
        | "permiso"
        | "expulsion"
      member_group:
        | "directiva"
        | "directores_alabanza"
        | "coristas"
        | "multimedia"
        | "danza"
        | "teatro"
        | "piso"
        | "grupo_massy"
        | "grupo_aleida"
        | "grupo_keyla"
        | "musicos"
      member_role:
        | "pastor"
        | "pastora"
        | "director_alabanza"
        | "directora_alabanza"
        | "corista"
        | "directora_danza"
        | "director_multimedia"
        | "camarografo"
        | "camarógrafa"
        | "encargado_piso"
        | "encargada_piso"
        | "musico"
        | "sonidista"
        | "encargado_luces"
        | "encargado_proyeccion"
        | "encargado_streaming"
        | "director_musical"
        | "danzarina"
      notification_type:
        | "general"
        | "agenda"
        | "repertory"
        | "director_replacement"
        | "song_selection"
        | "daily_verse"
        | "system"
        | "birthday_daily"
        | "birthday_monthly"
        | "director_replacement_request"
        | "director_replacement_response"
        | "director_change"
        | "daily_advice"
        | "service_program"
        | "special_event"
        | "service_overlay"
        | "death_announcement"
        | "meeting_announcement"
        | "special_service"
        | "prayer_request"
        | "blood_donation"
        | "extraordinary_rehearsal"
        | "ministry_instructions"
        | "birthday"
        | "agenda_notification"
        | "pregnancy_reveal"
        | "birth_announcement"
        | "voice_replacement"
      poll_kind: "encuesta" | "votacion"
      poll_status: "open" | "closed"
      replacement_category: "voice" | "musician" | "multimedia"
      replacement_status: "pending" | "approved" | "rejected" | "completed"
      song_knowledge: "unknown" | "learning" | "known" | "expert"
      user_role:
        | "admin"
        | "leader"
        | "musician"
        | "vocalist"
        | "member"
        | "administrator"
    }
    CompositeTypes: {
      http_header: {
        field: string | null
        value: string | null
      }
      http_request: {
        method: unknown
        uri: string | null
        headers: Database["public"]["CompositeTypes"]["http_header"][] | null
        content_type: string | null
        content: string | null
      }
      http_response: {
        status: number | null
        content_type: string | null
        headers: Database["public"]["CompositeTypes"]["http_header"][] | null
        content: string | null
      }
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
    Enums: {
      app_role: ["admin", "lider", "vocal", "musico", "miembro"],
      blood_type: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
      campaign_scope: [
        "todos",
        "sin_directiva",
        "por_grupo",
        "por_departamento",
      ],
      finance_method: ["efectivo", "transferencia", "electronico", "otro"],
      instrument_type: [
        "vocals",
        "piano",
        "guitar",
        "bass",
        "drums",
        "percussion",
        "saxophone",
        "trumpet",
        "violin",
        "other",
      ],
      inventory_department: [
        "voces_sonido",
        "instrumentos",
        "multimedia",
        "danza",
      ],
      inventory_status: [
        "in_stock",
        "assigned",
        "loaned",
        "damaged",
        "retired",
      ],
      leave_status: [
        "pendiente",
        "aprobada",
        "rechazada",
        "cancelada",
        "finalizada",
      ],
      leave_type: [
        "enfermedad",
        "maternidad",
        "estudios",
        "trabajo",
        "vacaciones",
        "disciplina",
        "suspension",
        "baja_definitiva",
        "otra",
        "permiso",
        "expulsion",
      ],
      member_group: [
        "directiva",
        "directores_alabanza",
        "coristas",
        "multimedia",
        "danza",
        "teatro",
        "piso",
        "grupo_massy",
        "grupo_aleida",
        "grupo_keyla",
        "musicos",
      ],
      member_role: [
        "pastor",
        "pastora",
        "director_alabanza",
        "directora_alabanza",
        "corista",
        "directora_danza",
        "director_multimedia",
        "camarografo",
        "camarógrafa",
        "encargado_piso",
        "encargada_piso",
        "musico",
        "sonidista",
        "encargado_luces",
        "encargado_proyeccion",
        "encargado_streaming",
        "director_musical",
        "danzarina",
      ],
      notification_type: [
        "general",
        "agenda",
        "repertory",
        "director_replacement",
        "song_selection",
        "daily_verse",
        "system",
        "birthday_daily",
        "birthday_monthly",
        "director_replacement_request",
        "director_replacement_response",
        "director_change",
        "daily_advice",
        "service_program",
        "special_event",
        "service_overlay",
        "death_announcement",
        "meeting_announcement",
        "special_service",
        "prayer_request",
        "blood_donation",
        "extraordinary_rehearsal",
        "ministry_instructions",
        "birthday",
        "agenda_notification",
        "pregnancy_reveal",
        "birth_announcement",
        "voice_replacement",
      ],
      poll_kind: ["encuesta", "votacion"],
      poll_status: ["open", "closed"],
      replacement_category: ["voice", "musician", "multimedia"],
      replacement_status: ["pending", "approved", "rejected", "completed"],
      song_knowledge: ["unknown", "learning", "known", "expert"],
      user_role: [
        "admin",
        "leader",
        "musician",
        "vocalist",
        "member",
        "administrator",
      ],
    },
  },
} as const
