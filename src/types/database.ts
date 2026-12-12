export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1";
  };
  public: {
    Tables: {
      agreement_amendments: {
        Row: {
          agreement_id: string;
          brand_accepted_at: string | null;
          created_at: string;
          creator_accepted_at: string | null;
          id: string;
          proposed_by: string;
          status: string;
          summary: string;
          terms: NonNullable<Json>;
          updated_at: string;
        };
        Insert: {
          agreement_id: string;
          brand_accepted_at?: string | null;
          created_at?: string;
          creator_accepted_at?: string | null;
          id?: string;
          proposed_by: string;
          status?: string;
          summary: string;
          terms?: NonNullable<Json>;
          updated_at?: string;
        };
        Update: {
          agreement_id?: string;
          brand_accepted_at?: string | null;
          created_at?: string;
          creator_accepted_at?: string | null;
          id?: string;
          proposed_by?: string;
          status?: string;
          summary?: string;
          terms?: NonNullable<Json>;
          updated_at?: string;
        };
        Relationships: [];
        ComputedFields: never;
      };
      account_suspensions: {
        Row: {
          created_at: string;
          created_by: string;
          ends_at: string | null;
          evidence_reference: string | null;
          id: string;
          profile_id: string;
          reason: string;
          revoked_at: string | null;
          revoked_by: string | null;
          starts_at: string;
          status: Database["public"]["Enums"]["suspension_status"];
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          created_by: string;
          ends_at?: string | null;
          evidence_reference?: string | null;
          id?: string;
          profile_id: string;
          reason: string;
          revoked_at?: string | null;
          revoked_by?: string | null;
          starts_at?: string;
          status?: Database["public"]["Enums"]["suspension_status"];
        };
        Update: {
          created_at?: string;
          created_by?: string;
          ends_at?: string | null;
          evidence_reference?: string | null;
          id?: string;
          profile_id?: string;
          reason?: string;
          revoked_at?: string | null;
          revoked_by?: string | null;
          starts_at?: string;
          status?: Database["public"]["Enums"]["suspension_status"];
        };
        Relationships: [
          {
            foreignKeyName: "account_suspensions_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "account_suspensions_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "account_suspensions_revoked_by_fkey";
            columns: ["revoked_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      admin_audit_logs: {
        Row: {
          action: string;
          actor_id: string;
          after_state: Json | null;
          before_state: Json | null;
          created_at: string;
          id: string;
          reason: string;
          target_id: string | null;
          target_type: string;
        };
        ComputedFields: never;
        Insert: {
          action: string;
          actor_id: string;
          after_state?: Json | null;
          before_state?: Json | null;
          created_at?: string;
          id?: string;
          reason: string;
          target_id?: string | null;
          target_type: string;
        };
        Update: {
          action?: string;
          actor_id?: string;
          after_state?: Json | null;
          before_state?: Json | null;
          created_at?: string;
          id?: string;
          reason?: string;
          target_id?: string | null;
          target_type?: string;
        };
        Relationships: [
          {
            foreignKeyName: "admin_audit_logs_actor_id_fkey";
            columns: ["actor_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      agreements: {
        Row: {
          agreement_summary: string | null;
          brand_accepted_at: string | null;
          campaign_id: string;
          created_at: string;
          creator_accepted_at: string | null;
          creator_profile_id: string;
          electronic_acceptance_notice: string;
          id: string;
          offer_id: string | null;
          signed_at: string | null;
          status: Database["public"]["Enums"]["agreement_status"];
          terms: NonNullable<Json>;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          agreement_summary?: string | null;
          brand_accepted_at?: string | null;
          campaign_id: string;
          created_at?: string;
          creator_accepted_at?: string | null;
          creator_profile_id: string;
          electronic_acceptance_notice?: string;
          id?: string;
          offer_id?: string | null;
          signed_at?: string | null;
          status?: Database["public"]["Enums"]["agreement_status"];
          terms?: NonNullable<Json>;
          updated_at?: string;
        };
        Update: {
          agreement_summary?: string | null;
          brand_accepted_at?: string | null;
          campaign_id?: string;
          created_at?: string;
          creator_accepted_at?: string | null;
          creator_profile_id?: string;
          electronic_acceptance_notice?: string;
          id?: string;
          offer_id?: string | null;
          signed_at?: string | null;
          status?: Database["public"]["Enums"]["agreement_status"];
          terms?: NonNullable<Json>;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "agreements_campaign_id_fkey";
            columns: ["campaign_id"];
            isOneToOne: false;
            referencedRelation: "campaigns";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "agreements_creator_profile_id_fkey";
            columns: ["creator_profile_id"];
            isOneToOne: false;
            referencedRelation: "creator_profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "agreements_creator_profile_id_fkey";
            columns: ["creator_profile_id"];
            isOneToOne: false;
            referencedRelation: "creator_trust_summaries";
            referencedColumns: ["creator_profile_id"];
          },
          {
            foreignKeyName: "agreements_offer_id_fkey";
            columns: ["offer_id"];
            isOneToOne: true;
            referencedRelation: "collaboration_offers";
            referencedColumns: ["id"];
          },
        ];
      };
      brands: {
        Row: {
          company_name: string;
          company_size: string | null;
          created_at: string;
          id: string;
          industry: string | null;
          profile_id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          company_name: string;
          company_size?: string | null;
          created_at?: string;
          id?: string;
          industry?: string | null;
          profile_id: string;
          updated_at?: string;
        };
        Update: {
          company_name?: string;
          company_size?: string | null;
          created_at?: string;
          id?: string;
          industry?: string | null;
          profile_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "brands_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      campaign_applications: {
        Row: {
          campaign_id: string;
          created_at: string;
          creator_profile_id: string;
          id: string;
          pitch: string;
          proposed_rate: number | null;
          status: Database["public"]["Enums"]["application_status"];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          campaign_id: string;
          created_at?: string;
          creator_profile_id: string;
          id?: string;
          pitch: string;
          proposed_rate?: number | null;
          status?: Database["public"]["Enums"]["application_status"];
          updated_at?: string;
        };
        Update: {
          campaign_id?: string;
          created_at?: string;
          creator_profile_id?: string;
          id?: string;
          pitch?: string;
          proposed_rate?: number | null;
          status?: Database["public"]["Enums"]["application_status"];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "campaign_applications_campaign_id_fkey";
            columns: ["campaign_id"];
            isOneToOne: false;
            referencedRelation: "campaigns";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "campaign_applications_creator_profile_id_fkey";
            columns: ["creator_profile_id"];
            isOneToOne: false;
            referencedRelation: "creator_profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "campaign_applications_creator_profile_id_fkey";
            columns: ["creator_profile_id"];
            isOneToOne: false;
            referencedRelation: "creator_trust_summaries";
            referencedColumns: ["creator_profile_id"];
          },
        ];
      };
      campaign_categories: {
        Row: {
          created_at: string;
          id: string;
          name: string;
          slug: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          name: string;
          slug: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          name?: string;
          slug?: string;
        };
        Relationships: [];
      };
      campaign_eligibility: {
        Row: {
          campaign_id: string;
          content_formats: string[];
          created_at: string;
          locations: string[];
          max_followers: number | null;
          min_engagement_rate: number | null;
          min_followers: number | null;
          niches: string[];
          platforms: string[];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          campaign_id: string;
          content_formats?: string[];
          created_at?: string;
          locations?: string[];
          max_followers?: number | null;
          min_engagement_rate?: number | null;
          min_followers?: number | null;
          niches?: string[];
          platforms?: string[];
          updated_at?: string;
        };
        Update: {
          campaign_id?: string;
          content_formats?: string[];
          created_at?: string;
          locations?: string[];
          max_followers?: number | null;
          min_engagement_rate?: number | null;
          min_followers?: number | null;
          niches?: string[];
          platforms?: string[];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "campaign_eligibility_campaign_id_fkey";
            columns: ["campaign_id"];
            isOneToOne: true;
            referencedRelation: "campaigns";
            referencedColumns: ["id"];
          },
        ];
      };
      campaign_invitations: {
        Row: {
          campaign_id: string;
          created_at: string;
          creator_profile_id: string;
          expires_at: string | null;
          id: string;
          message: string | null;
          status: Database["public"]["Enums"]["invitation_status"];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          campaign_id: string;
          created_at?: string;
          creator_profile_id: string;
          expires_at?: string | null;
          id?: string;
          message?: string | null;
          status?: Database["public"]["Enums"]["invitation_status"];
          updated_at?: string;
        };
        Update: {
          campaign_id?: string;
          created_at?: string;
          creator_profile_id?: string;
          expires_at?: string | null;
          id?: string;
          message?: string | null;
          status?: Database["public"]["Enums"]["invitation_status"];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "campaign_invitations_campaign_id_fkey";
            columns: ["campaign_id"];
            isOneToOne: false;
            referencedRelation: "campaigns";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "campaign_invitations_creator_profile_id_fkey";
            columns: ["creator_profile_id"];
            isOneToOne: false;
            referencedRelation: "creator_profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "campaign_invitations_creator_profile_id_fkey";
            columns: ["creator_profile_id"];
            isOneToOne: false;
            referencedRelation: "creator_trust_summaries";
            referencedColumns: ["creator_profile_id"];
          },
        ];
      };
      campaign_metrics: {
        Row: {
          campaign_id: string;
          clicks: number | null;
          conversions: number | null;
          created_at: string;
          engagements: number | null;
          id: string;
          impressions: number | null;
          metric_date: string;
          reach: number | null;
          source: string;
          source_type: Database["public"]["Enums"]["verification_source"];
          verified_at: string | null;
          verified_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          campaign_id: string;
          clicks?: number | null;
          conversions?: number | null;
          created_at?: string;
          engagements?: number | null;
          id?: string;
          impressions?: number | null;
          metric_date: string;
          reach?: number | null;
          source?: string;
          source_type?: Database["public"]["Enums"]["verification_source"];
          verified_at?: string | null;
          verified_by?: string | null;
        };
        Update: {
          campaign_id?: string;
          clicks?: number | null;
          conversions?: number | null;
          created_at?: string;
          engagements?: number | null;
          id?: string;
          impressions?: number | null;
          metric_date?: string;
          reach?: number | null;
          source?: string;
          source_type?: Database["public"]["Enums"]["verification_source"];
          verified_at?: string | null;
          verified_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "campaign_metrics_campaign_id_fkey";
            columns: ["campaign_id"];
            isOneToOne: false;
            referencedRelation: "campaigns";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "campaign_metrics_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      campaigns: {
        Row: {
          ai_generated: boolean;
          ai_reviewed_at: string | null;
          ai_reviewed_by: string | null;
          application_deadline: string | null;
          brand_id: string;
          brief: string;
          budget_max: number | null;
          budget_min: number | null;
          campaign_end: string | null;
          campaign_start: string | null;
          category_id: string | null;
          created_at: string;
          currency: string;
          id: string;
          name: string;
          status: Database["public"]["Enums"]["campaign_status"];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          ai_generated?: boolean;
          ai_reviewed_at?: string | null;
          ai_reviewed_by?: string | null;
          application_deadline?: string | null;
          brand_id: string;
          brief: string;
          budget_max?: number | null;
          budget_min?: number | null;
          campaign_end?: string | null;
          campaign_start?: string | null;
          category_id?: string | null;
          created_at?: string;
          currency?: string;
          id?: string;
          name: string;
          status?: Database["public"]["Enums"]["campaign_status"];
          updated_at?: string;
        };
        Update: {
          ai_generated?: boolean;
          ai_reviewed_at?: string | null;
          ai_reviewed_by?: string | null;
          application_deadline?: string | null;
          brand_id?: string;
          brief?: string;
          budget_max?: number | null;
          budget_min?: number | null;
          campaign_end?: string | null;
          campaign_start?: string | null;
          category_id?: string | null;
          created_at?: string;
          currency?: string;
          id?: string;
          name?: string;
          status?: Database["public"]["Enums"]["campaign_status"];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "campaigns_ai_reviewed_by_fkey";
            columns: ["ai_reviewed_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "campaigns_brand_id_fkey";
            columns: ["brand_id"];
            isOneToOne: false;
            referencedRelation: "brands";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "campaigns_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "campaign_categories";
            referencedColumns: ["id"];
          },
        ];
      };
      collaboration_offers: {
        Row: {
          amount: number;
          campaign_id: string;
          created_at: string;
          created_by: string;
          creator_profile_id: string;
          currency: string;
          id: string;
          parent_offer_id: string | null;
          responded_at: string | null;
          responded_by: string | null;
          status: Database["public"]["Enums"]["offer_status"];
          terms: NonNullable<Json>;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          amount: number;
          campaign_id: string;
          created_at?: string;
          created_by: string;
          creator_profile_id: string;
          currency?: string;
          id?: string;
          parent_offer_id?: string | null;
          responded_at?: string | null;
          responded_by?: string | null;
          status?: Database["public"]["Enums"]["offer_status"];
          terms?: NonNullable<Json>;
          updated_at?: string;
        };
        Update: {
          amount?: number;
          campaign_id?: string;
          created_at?: string;
          created_by?: string;
          creator_profile_id?: string;
          currency?: string;
          id?: string;
          parent_offer_id?: string | null;
          responded_at?: string | null;
          responded_by?: string | null;
          status?: Database["public"]["Enums"]["offer_status"];
          terms?: NonNullable<Json>;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "collaboration_offers_campaign_id_fkey";
            columns: ["campaign_id"];
            isOneToOne: false;
            referencedRelation: "campaigns";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "collaboration_offers_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "collaboration_offers_creator_profile_id_fkey";
            columns: ["creator_profile_id"];
            isOneToOne: false;
            referencedRelation: "creator_profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "collaboration_offers_creator_profile_id_fkey";
            columns: ["creator_profile_id"];
            isOneToOne: false;
            referencedRelation: "creator_trust_summaries";
            referencedColumns: ["creator_profile_id"];
          },
          {
            foreignKeyName: "collaboration_offers_parent_offer_id_fkey";
            columns: ["parent_offer_id"];
            isOneToOne: false;
            referencedRelation: "collaboration_offers";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "collaboration_offers_responded_by_fkey";
            columns: ["responded_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      content_reviews: {
        Row: {
          created_at: string;
          deliverable_id: string;
          feedback: string | null;
          id: string;
          reviewer_id: string;
          status: Database["public"]["Enums"]["deliverable_status"];
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          deliverable_id: string;
          feedback?: string | null;
          id?: string;
          reviewer_id: string;
          status: Database["public"]["Enums"]["deliverable_status"];
        };
        Update: {
          created_at?: string;
          deliverable_id?: string;
          feedback?: string | null;
          id?: string;
          reviewer_id?: string;
          status?: Database["public"]["Enums"]["deliverable_status"];
        };
        Relationships: [
          {
            foreignKeyName: "content_reviews_deliverable_id_fkey";
            columns: ["deliverable_id"];
            isOneToOne: false;
            referencedRelation: "deliverables";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "content_reviews_reviewer_id_fkey";
            columns: ["reviewer_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      creator_portfolio_items: {
        Row: {
          created_at: string;
          creator_profile_id: string;
          description: string | null;
          external_url: string | null;
          id: string;
          is_public: boolean;
          media_path: string;
          media_type: string;
          sort_order: number;
          title: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          creator_profile_id: string;
          description?: string | null;
          external_url?: string | null;
          id?: string;
          is_public?: boolean;
          media_path: string;
          media_type?: string;
          sort_order?: number;
          title: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          creator_profile_id?: string;
          description?: string | null;
          external_url?: string | null;
          id?: string;
          is_public?: boolean;
          media_path?: string;
          media_type?: string;
          sort_order?: number;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "creator_portfolio_items_creator_profile_id_fkey";
            columns: ["creator_profile_id"];
            isOneToOne: false;
            referencedRelation: "creator_profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "creator_portfolio_items_creator_profile_id_fkey";
            columns: ["creator_profile_id"];
            isOneToOne: false;
            referencedRelation: "creator_trust_summaries";
            referencedColumns: ["creator_profile_id"];
          },
        ];
      };
      creator_profiles: {
        Row: {
          audience_summary: string | null;
          base_rate: number | null;
          created_at: string;
          currency: string;
          engagement_rate: number | null;
          follower_count: number | null;
          id: string;
          is_available: boolean;
          niche: string;
          profile_id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          audience_summary?: string | null;
          base_rate?: number | null;
          created_at?: string;
          currency?: string;
          engagement_rate?: number | null;
          follower_count?: number | null;
          id?: string;
          is_available?: boolean;
          niche: string;
          profile_id: string;
          updated_at?: string;
        };
        Update: {
          audience_summary?: string | null;
          base_rate?: number | null;
          created_at?: string;
          currency?: string;
          engagement_rate?: number | null;
          follower_count?: number | null;
          id?: string;
          is_available?: boolean;
          niche?: string;
          profile_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "creator_profiles_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      creator_social_accounts: {
        Row: {
          created_at: string;
          creator_profile_id: string;
          follower_count: number | null;
          handle: string;
          id: string;
          is_verified: boolean;
          platform: string;
          profile_url: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          creator_profile_id: string;
          follower_count?: number | null;
          handle: string;
          id?: string;
          is_verified?: boolean;
          platform: string;
          profile_url?: string | null;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          creator_profile_id?: string;
          follower_count?: number | null;
          handle?: string;
          id?: string;
          is_verified?: boolean;
          platform?: string;
          profile_url?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "creator_social_accounts_creator_profile_id_fkey";
            columns: ["creator_profile_id"];
            isOneToOne: false;
            referencedRelation: "creator_profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "creator_social_accounts_creator_profile_id_fkey";
            columns: ["creator_profile_id"];
            isOneToOne: false;
            referencedRelation: "creator_trust_summaries";
            referencedColumns: ["creator_profile_id"];
          },
        ];
      };
      deliverable_revisions: {
        Row: {
          created_at: string;
          deliverable_id: string;
          id: string;
          media_path: string | null;
          revision_number: number;
          submission_notes: string | null;
          submitted_by: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          deliverable_id: string;
          id?: string;
          media_path?: string | null;
          revision_number: number;
          submission_notes?: string | null;
          submitted_by: string;
        };
        Update: {
          created_at?: string;
          deliverable_id?: string;
          id?: string;
          media_path?: string | null;
          revision_number?: number;
          submission_notes?: string | null;
          submitted_by?: string;
        };
        Relationships: [
          {
            foreignKeyName: "deliverable_revisions_deliverable_id_fkey";
            columns: ["deliverable_id"];
            isOneToOne: false;
            referencedRelation: "deliverables";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "deliverable_revisions_submitted_by_fkey";
            columns: ["submitted_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      deliverables: {
        Row: {
          agreement_id: string;
          created_at: string;
          description: string | null;
          due_at: string | null;
          external_url: string | null;
          final_delivery_at: string | null;
          id: string;
          media_path: string | null;
          revision_number: number;
          status: Database["public"]["Enums"]["deliverable_status"];
          submission_notes: string | null;
          submitted_by: string;
          title: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          agreement_id: string;
          created_at?: string;
          description?: string | null;
          due_at?: string | null;
          external_url?: string | null;
          final_delivery_at?: string | null;
          id?: string;
          media_path?: string | null;
          revision_number?: number;
          status?: Database["public"]["Enums"]["deliverable_status"];
          submission_notes?: string | null;
          submitted_by: string;
          title: string;
          updated_at?: string;
        };
        Update: {
          agreement_id?: string;
          created_at?: string;
          description?: string | null;
          due_at?: string | null;
          external_url?: string | null;
          final_delivery_at?: string | null;
          id?: string;
          media_path?: string | null;
          revision_number?: number;
          status?: Database["public"]["Enums"]["deliverable_status"];
          submission_notes?: string | null;
          submitted_by?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "deliverables_agreement_id_fkey";
            columns: ["agreement_id"];
            isOneToOne: false;
            referencedRelation: "agreements";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "deliverables_submitted_by_fkey";
            columns: ["submitted_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      disputes: {
        Row: {
          campaign_id: string;
          created_at: string;
          description: string;
          id: string;
          opened_by: string;
          resolution: string | null;
          resolved_at: string | null;
          resolved_by: string | null;
          status: Database["public"]["Enums"]["dispute_status"];
          subject: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          campaign_id: string;
          created_at?: string;
          description: string;
          id?: string;
          opened_by: string;
          resolution?: string | null;
          resolved_at?: string | null;
          resolved_by?: string | null;
          status?: Database["public"]["Enums"]["dispute_status"];
          subject: string;
          updated_at?: string;
        };
        Update: {
          campaign_id?: string;
          created_at?: string;
          description?: string;
          id?: string;
          opened_by?: string;
          resolution?: string | null;
          resolved_at?: string | null;
          resolved_by?: string | null;
          status?: Database["public"]["Enums"]["dispute_status"];
          subject?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "disputes_campaign_id_fkey";
            columns: ["campaign_id"];
            isOneToOne: false;
            referencedRelation: "campaigns";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "disputes_opened_by_fkey";
            columns: ["opened_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "disputes_resolved_by_fkey";
            columns: ["resolved_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      messages: {
        Row: {
          agreement_id: string | null;
          body: string;
          campaign_id: string;
          created_at: string;
          id: string;
          read_at: string | null;
          sender_id: string;
        };
        ComputedFields: never;
        Insert: {
          agreement_id?: string | null;
          body: string;
          campaign_id: string;
          created_at?: string;
          id?: string;
          read_at?: string | null;
          sender_id: string;
        };
        Update: {
          agreement_id?: string | null;
          body?: string;
          campaign_id?: string;
          created_at?: string;
          id?: string;
          read_at?: string | null;
          sender_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "messages_agreement_id_fkey";
            columns: ["agreement_id"];
            isOneToOne: false;
            referencedRelation: "agreements";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "messages_campaign_id_fkey";
            columns: ["campaign_id"];
            isOneToOne: false;
            referencedRelation: "campaigns";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "messages_sender_id_fkey";
            columns: ["sender_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      notifications: {
        Row: {
          body: string | null;
          created_at: string;
          id: string;
          profile_id: string;
          read_at: string | null;
          title: string;
          type: string;
        };
        ComputedFields: never;
        Insert: {
          body?: string | null;
          created_at?: string;
          id?: string;
          profile_id: string;
          read_at?: string | null;
          title: string;
          type: string;
        };
        Update: {
          body?: string | null;
          created_at?: string;
          id?: string;
          profile_id?: string;
          read_at?: string | null;
          title?: string;
          type?: string;
        };
        Relationships: [
          {
            foreignKeyName: "notifications_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      profile_trust_indicators: {
        Row: {
          created_at: string;
          evidence_reference: string | null;
          id: string;
          indicator_type: string;
          is_public: boolean;
          profile_id: string;
          source: Database["public"]["Enums"]["verification_source"];
          updated_at: string;
          value_numeric: number | null;
          value_text: string | null;
          verified_at: string | null;
          verified_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          evidence_reference?: string | null;
          id?: string;
          indicator_type: string;
          is_public?: boolean;
          profile_id: string;
          source?: Database["public"]["Enums"]["verification_source"];
          updated_at?: string;
          value_numeric?: number | null;
          value_text?: string | null;
          verified_at?: string | null;
          verified_by?: string | null;
        };
        Update: {
          created_at?: string;
          evidence_reference?: string | null;
          id?: string;
          indicator_type?: string;
          is_public?: boolean;
          profile_id?: string;
          source?: Database["public"]["Enums"]["verification_source"];
          updated_at?: string;
          value_numeric?: number | null;
          value_text?: string | null;
          verified_at?: string | null;
          verified_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "profile_trust_indicators_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "profile_trust_indicators_verified_by_fkey";
            columns: ["verified_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          account_type: Database["public"]["Enums"]["account_type"];
          avatar_path: string | null;
          bio: string | null;
          created_at: string;
          display_name: string;
          id: string;
          is_public: boolean;
          location: string | null;
          updated_at: string;
          website_url: string | null;
        };
        ComputedFields: never;
        Insert: {
          account_type: Database["public"]["Enums"]["account_type"];
          avatar_path?: string | null;
          bio?: string | null;
          created_at?: string;
          display_name: string;
          id: string;
          is_public?: boolean;
          location?: string | null;
          updated_at?: string;
          website_url?: string | null;
        };
        Update: {
          account_type?: Database["public"]["Enums"]["account_type"];
          avatar_path?: string | null;
          bio?: string | null;
          created_at?: string;
          display_name?: string;
          id?: string;
          is_public?: boolean;
          location?: string | null;
          updated_at?: string;
          website_url?: string | null;
        };
        Relationships: [];
      };
      reports: {
        Row: {
          category: string;
          created_at: string;
          description: string;
          id: string;
          reporter_id: string;
          resolution: string | null;
          resolved_at: string | null;
          resolved_by: string | null;
          status: Database["public"]["Enums"]["report_status"];
          target_campaign_id: string | null;
          target_deliverable_id: string | null;
          target_profile_id: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          category: string;
          created_at?: string;
          description: string;
          id?: string;
          reporter_id: string;
          resolution?: string | null;
          resolved_at?: string | null;
          resolved_by?: string | null;
          status?: Database["public"]["Enums"]["report_status"];
          target_campaign_id?: string | null;
          target_deliverable_id?: string | null;
          target_profile_id?: string | null;
          updated_at?: string;
        };
        Update: {
          category?: string;
          created_at?: string;
          description?: string;
          id?: string;
          reporter_id?: string;
          resolution?: string | null;
          resolved_at?: string | null;
          resolved_by?: string | null;
          status?: Database["public"]["Enums"]["report_status"];
          target_campaign_id?: string | null;
          target_deliverable_id?: string | null;
          target_profile_id?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "reports_reporter_id_fkey";
            columns: ["reporter_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reports_resolved_by_fkey";
            columns: ["resolved_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reports_target_campaign_id_fkey";
            columns: ["target_campaign_id"];
            isOneToOne: false;
            referencedRelation: "campaigns";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reports_target_deliverable_id_fkey";
            columns: ["target_deliverable_id"];
            isOneToOne: false;
            referencedRelation: "deliverables";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reports_target_profile_id_fkey";
            columns: ["target_profile_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      reviews: {
        Row: {
          body: string | null;
          campaign_id: string;
          created_at: string;
          id: string;
          rating: number;
          reviewee_id: string;
          reviewer_id: string;
          status: Database["public"]["Enums"]["review_status"];
        };
        ComputedFields: never;
        Insert: {
          body?: string | null;
          campaign_id: string;
          created_at?: string;
          id?: string;
          rating: number;
          reviewee_id: string;
          reviewer_id: string;
          status?: Database["public"]["Enums"]["review_status"];
        };
        Update: {
          body?: string | null;
          campaign_id?: string;
          created_at?: string;
          id?: string;
          rating?: number;
          reviewee_id?: string;
          reviewer_id?: string;
          status?: Database["public"]["Enums"]["review_status"];
        };
        Relationships: [
          {
            foreignKeyName: "reviews_campaign_id_fkey";
            columns: ["campaign_id"];
            isOneToOne: false;
            referencedRelation: "campaigns";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reviews_reviewee_id_fkey";
            columns: ["reviewee_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reviews_reviewer_id_fkey";
            columns: ["reviewer_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      creator_trust_summaries: {
        Row: {
          completed_collaborations: number | null;
          creator_profile_id: string | null;
          display_name: string | null;
          indicators: Json | null;
          on_time_delivery_percent: number | null;
          profile_id: string | null;
        };
        ComputedFields: never;
        Relationships: [
          {
            foreignKeyName: "creator_profiles_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Functions: {
      accept_agreement: {
        Args: { target_agreement_id: string };
        Returns: {
          agreement_summary: string | null;
          brand_accepted_at: string | null;
          campaign_id: string;
          created_at: string;
          creator_accepted_at: string | null;
          creator_profile_id: string;
          electronic_acceptance_notice: string;
          id: string;
          offer_id: string | null;
          signed_at: string | null;
          status: Database["public"]["Enums"]["agreement_status"];
          terms: NonNullable<Json>;
          updated_at: string;
        };
        SetofOptions: {
          from: "*";
          to: "agreements";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      admin_moderate_campaign: {
        Args: {
          moderation_reason: string;
          next_status: Database["public"]["Enums"]["campaign_status"];
          target_campaign_id: string;
        };
        Returns: {
          ai_generated: boolean;
          ai_reviewed_at: string | null;
          ai_reviewed_by: string | null;
          application_deadline: string | null;
          brand_id: string;
          brief: string;
          budget_max: number | null;
          budget_min: number | null;
          campaign_end: string | null;
          campaign_start: string | null;
          category_id: string | null;
          created_at: string;
          currency: string;
          id: string;
          name: string;
          status: Database["public"]["Enums"]["campaign_status"];
          updated_at: string;
        };
        SetofOptions: {
          from: "*";
          to: "campaigns";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      admin_resolve_report: {
        Args: {
          next_status: Database["public"]["Enums"]["report_status"];
          resolution_text: string;
          target_report_id: string;
        };
        Returns: {
          category: string;
          created_at: string;
          description: string;
          id: string;
          reporter_id: string;
          resolution: string | null;
          resolved_at: string | null;
          resolved_by: string | null;
          status: Database["public"]["Enums"]["report_status"];
          target_campaign_id: string | null;
          target_deliverable_id: string | null;
          target_profile_id: string | null;
          updated_at: string;
        };
        SetofOptions: {
          from: "*";
          to: "reports";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      admin_resolve_dispute: {
        Args: {
          next_status: Database["public"]["Enums"]["dispute_status"];
          resolution_text: string;
          target_dispute_id: string;
        };
        Returns: {
          campaign_id: string;
          created_at: string;
          description: string;
          id: string;
          opened_by: string;
          resolution: string | null;
          resolved_at: string | null;
          resolved_by: string | null;
          status: Database["public"]["Enums"]["dispute_status"];
          subject: string;
          updated_at: string;
        };
        SetofOptions: { from: "*"; to: "disputes"; isOneToOne: true; isSetofReturn: false };
      };
      admin_suspend_account: {
        Args: {
          ends_at_value?: string;
          evidence?: string;
          suspension_reason: string;
          target_profile_id: string;
        };
        Returns: {
          created_at: string;
          created_by: string;
          ends_at: string | null;
          evidence_reference: string | null;
          id: string;
          profile_id: string;
          reason: string;
          revoked_at: string | null;
          revoked_by: string | null;
          starts_at: string;
          status: Database["public"]["Enums"]["suspension_status"];
        };
        SetofOptions: {
          from: "*";
          to: "account_suspensions";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      admin_verify_indicator: {
        Args: {
          evidence?: string;
          make_public?: boolean;
          numeric_value?: number;
          target_indicator_type: string;
          target_profile_id: string;
          text_value?: string;
        };
        Returns: {
          created_at: string;
          evidence_reference: string | null;
          id: string;
          indicator_type: string;
          is_public: boolean;
          profile_id: string;
          source: Database["public"]["Enums"]["verification_source"];
          updated_at: string;
          value_numeric: number | null;
          value_text: string | null;
          verified_at: string | null;
          verified_by: string | null;
        };
        SetofOptions: {
          from: "*";
          to: "profile_trust_indicators";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      apply_to_campaign: {
        Args: {
          application_pitch: string;
          application_rate: number;
          target_campaign_id: string;
        };
        Returns: {
          campaign_id: string;
          created_at: string;
          creator_profile_id: string;
          id: string;
          pitch: string;
          proposed_rate: number | null;
          status: Database["public"]["Enums"]["application_status"];
          updated_at: string;
        };
        SetofOptions: {
          from: "*";
          to: "campaign_applications";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      approve_ai_campaign: {
        Args: { target_campaign_id: string };
        Returns: {
          ai_generated: boolean;
          ai_reviewed_at: string | null;
          ai_reviewed_by: string | null;
          application_deadline: string | null;
          brand_id: string;
          brief: string;
          budget_max: number | null;
          budget_min: number | null;
          campaign_end: string | null;
          campaign_start: string | null;
          category_id: string | null;
          created_at: string;
          currency: string;
          id: string;
          name: string;
          status: Database["public"]["Enums"]["campaign_status"];
          updated_at: string;
        };
        SetofOptions: {
          from: "*";
          to: "campaigns";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      complete_onboarding: {
        Args: {
          input_account_type: Database["public"]["Enums"]["account_type"];
          input_company_name?: string;
          input_display_name: string;
          input_niche?: string;
        };
        Returns: string;
      };
      invite_creator: {
        Args: {
          invitation_message: string;
          target_campaign_id: string;
          target_creator_profile_id: string;
        };
        Returns: {
          campaign_id: string;
          created_at: string;
          creator_profile_id: string;
          expires_at: string | null;
          id: string;
          message: string | null;
          status: Database["public"]["Enums"]["invitation_status"];
          updated_at: string;
        };
        SetofOptions: {
          from: "*";
          to: "campaign_invitations";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      is_agreement_brand: {
        Args: { target_agreement_id: string };
        Returns: boolean;
      };
      is_agreement_creator: {
        Args: { target_agreement_id: string };
        Returns: boolean;
      };
      is_agreement_participant: {
        Args: { target_agreement_id: string };
        Returns: boolean;
      };
      is_campaign_brand: {
        Args: { target_campaign_id: string };
        Returns: boolean;
      };
      is_campaign_creator: {
        Args: { target_campaign_id: string };
        Returns: boolean;
      };
      mark_message_read: {
        Args: { target_message_id: string };
        Returns: {
          agreement_id: string | null;
          body: string;
          campaign_id: string;
          created_at: string;
          id: string;
          read_at: string | null;
          sender_id: string;
        };
        SetofOptions: {
          from: "*";
          to: "messages";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      publish_campaign: {
        Args: { target_campaign_id: string };
        Returns: {
          ai_generated: boolean;
          ai_reviewed_at: string | null;
          ai_reviewed_by: string | null;
          application_deadline: string | null;
          brand_id: string;
          brief: string;
          budget_max: number | null;
          budget_min: number | null;
          campaign_end: string | null;
          campaign_start: string | null;
          category_id: string | null;
          created_at: string;
          currency: string;
          id: string;
          name: string;
          status: Database["public"]["Enums"]["campaign_status"];
          updated_at: string;
        };
        SetofOptions: {
          from: "*";
          to: "campaigns";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      process_upcoming_deadline_notifications: {
        Args: Record<PropertyKey, never>;
        Returns: number;
      };
      propose_agreement_amendment: {
        Args: { amendment_summary: string; amendment_terms: Json; target_agreement_id: string };
        Returns: {
          agreement_id: string;
          brand_accepted_at: string | null;
          created_at: string;
          creator_accepted_at: string | null;
          id: string;
          proposed_by: string;
          status: string;
          summary: string;
          terms: NonNullable<Json>;
          updated_at: string;
        };
        SetofOptions: {
          from: "*";
          to: "agreement_amendments";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      respond_to_agreement_amendment: {
        Args: { accept_amendment: boolean; target_amendment_id: string };
        Returns: {
          agreement_id: string;
          brand_accepted_at: string | null;
          created_at: string;
          creator_accepted_at: string | null;
          id: string;
          proposed_by: string;
          status: string;
          summary: string;
          terms: NonNullable<Json>;
          updated_at: string;
        };
        SetofOptions: {
          from: "*";
          to: "agreement_amendments";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      respond_to_invitation: {
        Args: {
          next_status: Database["public"]["Enums"]["invitation_status"];
          target_invitation_id: string;
        };
        Returns: {
          campaign_id: string;
          created_at: string;
          creator_profile_id: string;
          expires_at: string | null;
          id: string;
          message: string | null;
          status: Database["public"]["Enums"]["invitation_status"];
          updated_at: string;
        };
        SetofOptions: {
          from: "*";
          to: "campaign_invitations";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      respond_to_offer: {
        Args: {
          counter_amount?: number;
          counter_currency?: string;
          counter_terms?: Json;
          next_status: Database["public"]["Enums"]["offer_status"];
          target_offer_id: string;
        };
        Returns: {
          amount: number;
          campaign_id: string;
          created_at: string;
          created_by: string;
          creator_profile_id: string;
          currency: string;
          id: string;
          parent_offer_id: string | null;
          responded_at: string | null;
          responded_by: string | null;
          status: Database["public"]["Enums"]["offer_status"];
          terms: NonNullable<Json>;
          updated_at: string;
        };
        SetofOptions: {
          from: "*";
          to: "collaboration_offers";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      review_application: {
        Args: {
          next_status: Database["public"]["Enums"]["application_status"];
          target_application_id: string;
        };
        Returns: {
          campaign_id: string;
          created_at: string;
          creator_profile_id: string;
          id: string;
          pitch: string;
          proposed_rate: number | null;
          status: Database["public"]["Enums"]["application_status"];
          updated_at: string;
        };
        SetofOptions: {
          from: "*";
          to: "campaign_applications";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      review_deliverable: {
        Args: {
          review_feedback: string;
          review_status: Database["public"]["Enums"]["deliverable_status"];
          target_deliverable_id: string;
        };
        Returns: {
          agreement_id: string;
          created_at: string;
          description: string | null;
          due_at: string | null;
          external_url: string | null;
          final_delivery_at: string | null;
          id: string;
          media_path: string | null;
          revision_number: number;
          status: Database["public"]["Enums"]["deliverable_status"];
          submission_notes: string | null;
          submitted_by: string;
          title: string;
          updated_at: string;
        };
        SetofOptions: {
          from: "*";
          to: "deliverables";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      send_collaboration_message: {
        Args: { message_body: string; target_agreement_id: string };
        Returns: {
          agreement_id: string | null;
          body: string;
          campaign_id: string;
          created_at: string;
          id: string;
          read_at: string | null;
          sender_id: string;
        };
        SetofOptions: {
          from: "*";
          to: "messages";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      send_collaboration_offer: {
        Args: {
          offer_amount: number;
          offer_currency: string;
          offer_terms: Json;
          prior_offer_id?: string;
          target_campaign_id: string;
          target_creator_profile_id: string;
        };
        Returns: {
          amount: number;
          campaign_id: string;
          created_at: string;
          created_by: string;
          creator_profile_id: string;
          currency: string;
          id: string;
          parent_offer_id: string | null;
          responded_at: string | null;
          responded_by: string | null;
          status: Database["public"]["Enums"]["offer_status"];
          terms: NonNullable<Json>;
          updated_at: string;
        };
        SetofOptions: {
          from: "*";
          to: "collaboration_offers";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      set_campaign_status: {
        Args: {
          next_status: Database["public"]["Enums"]["campaign_status"];
          target_campaign_id: string;
        };
        Returns: {
          ai_generated: boolean;
          ai_reviewed_at: string | null;
          ai_reviewed_by: string | null;
          application_deadline: string | null;
          brand_id: string;
          brief: string;
          budget_max: number | null;
          budget_min: number | null;
          campaign_end: string | null;
          campaign_start: string | null;
          category_id: string | null;
          created_at: string;
          currency: string;
          id: string;
          name: string;
          status: Database["public"]["Enums"]["campaign_status"];
          updated_at: string;
        };
        SetofOptions: {
          from: "*";
          to: "campaigns";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      submit_deliverable: {
        Args: {
          deliverable_description: string;
          deliverable_due_at: string;
          deliverable_media_path: string;
          deliverable_notes: string;
          deliverable_title: string;
          target_agreement_id: string;
          target_deliverable_id?: string;
        };
        Returns: {
          agreement_id: string;
          created_at: string;
          description: string | null;
          due_at: string | null;
          external_url: string | null;
          final_delivery_at: string | null;
          id: string;
          media_path: string | null;
          revision_number: number;
          status: Database["public"]["Enums"]["deliverable_status"];
          submission_notes: string | null;
          submitted_by: string;
          title: string;
          updated_at: string;
        };
        SetofOptions: {
          from: "*";
          to: "deliverables";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      submit_collaboration_review: {
        Args: {
          review_body?: string;
          review_rating: number;
          target_campaign_id: string;
          target_reviewee_id: string;
        };
        Returns: {
          body: string | null;
          campaign_id: string;
          created_at: string;
          id: string;
          rating: number;
          reviewee_id: string;
          reviewer_id: string;
          status: Database["public"]["Enums"]["review_status"];
        };
        SetofOptions: { from: "*"; to: "reviews"; isOneToOne: true; isSetofReturn: false };
      };
      withdraw_application: {
        Args: { target_application_id: string };
        Returns: {
          campaign_id: string;
          created_at: string;
          creator_profile_id: string;
          id: string;
          pitch: string;
          proposed_rate: number | null;
          status: Database["public"]["Enums"]["application_status"];
          updated_at: string;
        };
        SetofOptions: {
          from: "*";
          to: "campaign_applications";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
    };
    Enums: {
      account_type: "brand" | "creator";
      agreement_status: "pending" | "active" | "completed" | "cancelled";
      application_status: "pending" | "shortlisted" | "accepted" | "rejected" | "withdrawn";
      campaign_status: "draft" | "active" | "in_review" | "completed" | "archived";
      deliverable_status:
        | "draft"
        | "submitted"
        | "in_review"
        | "changes_requested"
        | "approved"
        | "rejected";
      dispute_status: "open" | "under_review" | "resolved" | "dismissed";
      invitation_status: "pending" | "accepted" | "declined" | "expired";
      offer_status: "draft" | "sent" | "countered" | "accepted" | "declined" | "expired";
      report_status: "open" | "under_review" | "resolved" | "dismissed";
      review_status: "pending" | "published" | "hidden";
      suspension_status: "active" | "expired" | "revoked";
      verification_source: "self_reported" | "platform_verified" | "third_party_verified";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      account_type: ["brand", "creator"],
      agreement_status: ["pending", "active", "completed", "cancelled"],
      application_status: ["pending", "shortlisted", "accepted", "rejected", "withdrawn"],
      campaign_status: ["draft", "active", "in_review", "completed", "archived"],
      deliverable_status: [
        "draft",
        "submitted",
        "in_review",
        "changes_requested",
        "approved",
        "rejected",
      ],
      dispute_status: ["open", "under_review", "resolved", "dismissed"],
      invitation_status: ["pending", "accepted", "declined", "expired"],
      offer_status: ["draft", "sent", "countered", "accepted", "declined", "expired"],
      report_status: ["open", "under_review", "resolved", "dismissed"],
      review_status: ["pending", "published", "hidden"],
      suspension_status: ["active", "expired", "revoked"],
      verification_source: ["self_reported", "platform_verified", "third_party_verified"],
    },
  },
} as const;
