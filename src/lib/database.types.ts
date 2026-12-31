/*
 * Generated from the live Drop Of Art Supabase public schema on 2026-12-24.
 * Source project: syyuzmoqoetprkrjvxmg (PostgreSQL 17).
 * Regenerate after approved schema changes; do not hand-edit this snapshot.
 */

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
      admin_notifications: {
        Row: {
          created_at: string
          detail_ar: string | null
          detail_en: string | null
          event_type: string
          id: string
          is_read: boolean
          record_id: string | null
          title_ar: string
          title_en: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          detail_ar?: string | null
          detail_en?: string | null
          event_type: string
          id?: string
          is_read?: boolean
          record_id?: string | null
          title_ar: string
          title_en: string
        }
        Update: {
          created_at?: string
          detail_ar?: string | null
          detail_en?: string | null
          event_type?: string
          id?: string
          is_read?: boolean
          record_id?: string | null
          title_ar?: string
          title_en?: string
        }
        Relationships: []
      }
      blog_posts: {
        Row: {
          alt_ar: string | null
          alt_en: string | null
          body_ar: string | null
          body_en: string | null
          category_ar: string | null
          category_en: string | null
          cover_image_url: string | null
          created_at: string
          excerpt_ar: string | null
          excerpt_en: string | null
          id: string
          is_sample: boolean
          published_at: string | null
          read_minutes: number
          related_product_ids: string[]
          seo_description_ar: string | null
          seo_description_en: string | null
          seo_title_ar: string | null
          seo_title_en: string | null
          slug: string
          status: string
          title_ar: string
          title_en: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          alt_ar?: string | null
          alt_en?: string | null
          body_ar?: string | null
          body_en?: string | null
          category_ar?: string | null
          category_en?: string | null
          cover_image_url?: string | null
          created_at?: string
          excerpt_ar?: string | null
          excerpt_en?: string | null
          id?: string
          is_sample?: boolean
          published_at?: string | null
          read_minutes?: number
          related_product_ids?: string[]
          seo_description_ar?: string | null
          seo_description_en?: string | null
          seo_title_ar?: string | null
          seo_title_en?: string | null
          slug: string
          status?: string
          title_ar: string
          title_en?: string | null
          updated_at?: string
        }
        Update: {
          alt_ar?: string | null
          alt_en?: string | null
          body_ar?: string | null
          body_en?: string | null
          category_ar?: string | null
          category_en?: string | null
          cover_image_url?: string | null
          created_at?: string
          excerpt_ar?: string | null
          excerpt_en?: string | null
          id?: string
          is_sample?: boolean
          published_at?: string | null
          read_minutes?: number
          related_product_ids?: string[]
          seo_description_ar?: string | null
          seo_description_en?: string | null
          seo_title_ar?: string | null
          seo_title_en?: string | null
          slug?: string
          status?: string
          title_ar?: string
          title_en?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      bulk_quotes: {
        Row: {
          budget: string | null
          created_at: string
          customer_name: string
          details: string
          email: string | null
          id: string
          is_sample: boolean
          phone: string
          project_type: string
          quantity: number
          quote_ref: string
          reference_urls: NonNullable<Json>
          status: string
          target_date: string | null
        }
        ComputedFields: never
        Insert: {
          budget?: string | null
          created_at?: string
          customer_name: string
          details: string
          email?: string | null
          id?: string
          is_sample?: boolean
          phone: string
          project_type?: string
          quantity?: number
          quote_ref?: string
          reference_urls?: NonNullable<Json>
          status?: string
          target_date?: string | null
        }
        Update: {
          budget?: string | null
          created_at?: string
          customer_name?: string
          details?: string
          email?: string | null
          id?: string
          is_sample?: boolean
          phone?: string
          project_type?: string
          quantity?: number
          quote_ref?: string
          reference_urls?: NonNullable<Json>
          status?: string
          target_date?: string | null
        }
        Relationships: []
      }
      categories: {
        Row: {
          created_at: string
          description_ar: string | null
          id: string
          image_url: string | null
          is_active: boolean
          name_ar: string
          name_en: string | null
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description_ar?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          name_ar: string
          name_en?: string | null
          sort_order?: number
        }
        Update: {
          created_at?: string
          description_ar?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          name_ar?: string
          name_en?: string | null
          sort_order?: number
        }
        Relationships: []
      }
      coupons: {
        Row: {
          code: string
          created_at: string
          discount_type: string
          expires_at: string | null
          id: string
          is_active: boolean
          max_uses: number | null
          minimum_order: number
          starts_at: string | null
          updated_at: string
          uses_count: number
          value: number
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          discount_type?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean
          max_uses?: number | null
          minimum_order?: number
          starts_at?: string | null
          updated_at?: string
          uses_count?: number
          value: number
        }
        Update: {
          code?: string
          created_at?: string
          discount_type?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean
          max_uses?: number | null
          minimum_order?: number
          starts_at?: string | null
          updated_at?: string
          uses_count?: number
          value?: number
        }
        Relationships: []
      }
      course_enrollments: {
        Row: {
          course_id: string
          created_at: string
          customer_name: string
          email: string | null
          enrollment_ref: string
          id: string
          is_sample: boolean
          notes: string | null
          phone: string
          status: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          customer_name: string
          email?: string | null
          enrollment_ref?: string
          id?: string
          is_sample?: boolean
          notes?: string | null
          phone: string
          status?: string
        }
        Update: {
          course_id?: string
          created_at?: string
          customer_name?: string
          email?: string | null
          enrollment_ref?: string
          id?: string
          is_sample?: boolean
          notes?: string | null
          phone?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_enrollments_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      courses: {
        Row: {
          age_min: number
          course_type: string
          cover_image_url: string | null
          created_at: string
          description_ar: string | null
          description_en: string | null
          duration_ar: string | null
          duration_en: string | null
          excerpt_ar: string | null
          excerpt_en: string | null
          id: string
          is_sample: boolean
          lesson_list_ar: NonNullable<Json>
          lesson_list_en: NonNullable<Json>
          preview_url: string | null
          price: number
          seo_description_ar: string | null
          seo_description_en: string | null
          seo_title_ar: string | null
          seo_title_en: string | null
          slug: string | null
          status: string
          title_ar: string
          title_en: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          age_min?: number
          course_type?: string
          cover_image_url?: string | null
          created_at?: string
          description_ar?: string | null
          description_en?: string | null
          duration_ar?: string | null
          duration_en?: string | null
          excerpt_ar?: string | null
          excerpt_en?: string | null
          id?: string
          is_sample?: boolean
          lesson_list_ar?: NonNullable<Json>
          lesson_list_en?: NonNullable<Json>
          preview_url?: string | null
          price?: number
          seo_description_ar?: string | null
          seo_description_en?: string | null
          seo_title_ar?: string | null
          seo_title_en?: string | null
          slug?: string | null
          status?: string
          title_ar: string
          title_en?: string | null
          updated_at?: string
        }
        Update: {
          age_min?: number
          course_type?: string
          cover_image_url?: string | null
          created_at?: string
          description_ar?: string | null
          description_en?: string | null
          duration_ar?: string | null
          duration_en?: string | null
          excerpt_ar?: string | null
          excerpt_en?: string | null
          id?: string
          is_sample?: boolean
          lesson_list_ar?: NonNullable<Json>
          lesson_list_en?: NonNullable<Json>
          preview_url?: string | null
          price?: number
          seo_description_ar?: string | null
          seo_description_en?: string | null
          seo_title_ar?: string | null
          seo_title_en?: string | null
          slug?: string | null
          status?: string
          title_ar?: string
          title_en?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      craft_stories: {
        Row: {
          created_at: string
          description_ar: string | null
          description_en: string | null
          id: string
          is_published: boolean
          material_ar: string | null
          material_en: string | null
          media_path: string | null
          media_type: string
          media_url: string | null
          sort_order: number
          title_ar: string
          title_en: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description_ar?: string | null
          description_en?: string | null
          id?: string
          is_published?: boolean
          material_ar?: string | null
          material_en?: string | null
          media_path?: string | null
          media_type?: string
          media_url?: string | null
          sort_order?: number
          title_ar: string
          title_en?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          description_ar?: string | null
          description_en?: string | null
          id?: string
          is_published?: boolean
          material_ar?: string | null
          material_en?: string | null
          media_path?: string | null
          media_type?: string
          media_url?: string | null
          sort_order?: number
          title_ar?: string
          title_en?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      custom_requests: {
        Row: {
          budget: string | null
          colors: string | null
          created_at: string
          customer_name: string
          deadline: string | null
          email: string | null
          id: string
          idea: string
          item_type: string | null
          material: string | null
          occasion: string | null
          phone: string
          reference_path: string | null
          reference_paths: NonNullable<Json>
          request_ref: string
          size: string | null
          status: string
          style: string | null
        }
        ComputedFields: never
        Insert: {
          budget?: string | null
          colors?: string | null
          created_at?: string
          customer_name: string
          deadline?: string | null
          email?: string | null
          id?: string
          idea: string
          item_type?: string | null
          material?: string | null
          occasion?: string | null
          phone: string
          reference_path?: string | null
          reference_paths?: NonNullable<Json>
          request_ref?: string
          size?: string | null
          status?: string
          style?: string | null
        }
        Update: {
          budget?: string | null
          colors?: string | null
          created_at?: string
          customer_name?: string
          deadline?: string | null
          email?: string | null
          id?: string
          idea?: string
          item_type?: string | null
          material?: string | null
          occasion?: string | null
          phone?: string
          reference_path?: string | null
          reference_paths?: NonNullable<Json>
          request_ref?: string
          size?: string | null
          status?: string
          style?: string | null
        }
        Relationships: []
      }
      customer_gallery: {
        Row: {
          caption: string | null
          created_at: string
          customer_name: string | null
          customer_phone: string | null
          id: string
          image_path: string
          review_id: string | null
          status: string
          submission_fingerprint: string | null
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          created_at?: string
          customer_name?: string | null
          customer_phone?: string | null
          id?: string
          image_path: string
          review_id?: string | null
          status?: string
          submission_fingerprint?: string | null
        }
        Update: {
          caption?: string | null
          created_at?: string
          customer_name?: string | null
          customer_phone?: string | null
          id?: string
          image_path?: string
          review_id?: string | null
          status?: string
          submission_fingerprint?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "customer_gallery_review_id_fkey"
            columns: ["review_id"]
            isOneToOne: false
            referencedRelation: "customer_reviews"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_messages: {
        Row: {
          attachment_path: string | null
          created_at: string
          customer_name: string
          email: string | null
          id: string
          message: string
          phone: string
          status: string
          subject: string
        }
        ComputedFields: never
        Insert: {
          attachment_path?: string | null
          created_at?: string
          customer_name: string
          email?: string | null
          id?: string
          message: string
          phone: string
          status?: string
          subject: string
        }
        Update: {
          attachment_path?: string | null
          created_at?: string
          customer_name?: string
          email?: string | null
          id?: string
          message?: string
          phone?: string
          status?: string
          subject?: string
        }
        Relationships: []
      }
      customer_reviews: {
        Row: {
          admin_reply: string | null
          comment: string
          created_at: string
          customer_name: string
          customer_phone: string | null
          id: string
          image_path: string | null
          is_sample: boolean
          product_id: string | null
          rating: number
          status: string
          submission_fingerprint: string | null
          title: string | null
        }
        ComputedFields: never
        Insert: {
          admin_reply?: string | null
          comment: string
          created_at?: string
          customer_name: string
          customer_phone?: string | null
          id?: string
          image_path?: string | null
          is_sample?: boolean
          product_id?: string | null
          rating: number
          status?: string
          submission_fingerprint?: string | null
          title?: string | null
        }
        Update: {
          admin_reply?: string | null
          comment?: string
          created_at?: string
          customer_name?: string
          customer_phone?: string | null
          id?: string
          image_path?: string | null
          is_sample?: boolean
          product_id?: string | null
          rating?: number
          status?: string
          submission_fingerprint?: string | null
          title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "customer_reviews_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      delivery_zones: {
        Row: {
          created_at: string
          estimated_days_ar: string | null
          estimated_days_en: string | null
          fee: number
          id: string
          is_active: boolean
          name_ar: string
          name_en: string
          sort_order: number
          updated_at: string
          zone_code: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          estimated_days_ar?: string | null
          estimated_days_en?: string | null
          fee?: number
          id?: string
          is_active?: boolean
          name_ar: string
          name_en: string
          sort_order?: number
          updated_at?: string
          zone_code: string
        }
        Update: {
          created_at?: string
          estimated_days_ar?: string | null
          estimated_days_en?: string | null
          fee?: number
          id?: string
          is_active?: boolean
          name_ar?: string
          name_en?: string
          sort_order?: number
          updated_at?: string
          zone_code?: string
        }
        Relationships: []
      }
      direct_sales: {
        Row: {
          created_at: string
          id: string
          notes: string | null
          payment_method: string
          product_id: string | null
          product_name: string
          quantity: number
          total: number | null
          unit_cost: number
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          notes?: string | null
          payment_method?: string
          product_id?: string | null
          product_name: string
          quantity: number
          total?: never
          unit_cost?: number
          unit_price: number
        }
        Update: {
          created_at?: string
          id?: string
          notes?: string | null
          payment_method?: string
          product_id?: string | null
          product_name?: string
          quantity?: number
          total?: never
          unit_cost?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "direct_sales_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      faqs: {
        Row: {
          answer_ar: string
          answer_en: string | null
          created_at: string
          id: string
          is_published: boolean
          is_sample: boolean
          question_ar: string
          question_en: string | null
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answer_ar: string
          answer_en?: string | null
          created_at?: string
          id?: string
          is_published?: boolean
          is_sample?: boolean
          question_ar: string
          question_en?: string | null
          sort_order?: number
          updated_at?: string
        }
        Update: {
          answer_ar?: string
          answer_en?: string | null
          created_at?: string
          id?: string
          is_published?: boolean
          is_sample?: boolean
          question_ar?: string
          question_en?: string | null
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      gallery_items: {
        Row: {
          alt_ar: string | null
          alt_en: string | null
          category: string
          created_at: string
          description_ar: string | null
          description_en: string | null
          id: string
          image_url: string | null
          instagram_post_url: string | null
          is_sample: boolean
          material_ar: string | null
          material_en: string | null
          project_time_ar: string | null
          project_time_en: string | null
          sort_order: number
          status: string
          title_ar: string
          title_en: string | null
          updated_at: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          alt_ar?: string | null
          alt_en?: string | null
          category?: string
          created_at?: string
          description_ar?: string | null
          description_en?: string | null
          id?: string
          image_url?: string | null
          instagram_post_url?: string | null
          is_sample?: boolean
          material_ar?: string | null
          material_en?: string | null
          project_time_ar?: string | null
          project_time_en?: string | null
          sort_order?: number
          status?: string
          title_ar: string
          title_en?: string | null
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          alt_ar?: string | null
          alt_en?: string | null
          category?: string
          created_at?: string
          description_ar?: string | null
          description_en?: string | null
          id?: string
          image_url?: string | null
          instagram_post_url?: string | null
          is_sample?: boolean
          material_ar?: string | null
          material_en?: string | null
          project_time_ar?: string | null
          project_time_en?: string | null
          sort_order?: number
          status?: string
          title_ar?: string
          title_en?: string | null
          updated_at?: string
          video_url?: string | null
        }
        Relationships: []
      }
      newsletter_subscribers: {
        Row: {
          created_at: string
          email: string
          id: string
          is_active: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          is_active?: boolean
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          is_active?: boolean
        }
        Relationships: []
      }
      orders: {
        Row: {
          address: string | null
          city: string | null
          created_at: string
          currency: string
          customer_name: string
          delivery_fee: number
          delivery_zone_code: string | null
          discount_amount: number
          email: string | null
          fulfillment_type: string
          gift_note: string | null
          gift_wrap: boolean
          id: string
          items: NonNullable<Json>
          notes: string | null
          order_number: string
          payment_method: string
          phone: string
          promo_code: string | null
          status: string
          subtotal: number
          total: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          city?: string | null
          created_at?: string
          currency?: string
          customer_name: string
          delivery_fee?: number
          delivery_zone_code?: string | null
          discount_amount?: number
          email?: string | null
          fulfillment_type?: string
          gift_note?: string | null
          gift_wrap?: boolean
          id?: string
          items?: NonNullable<Json>
          notes?: string | null
          order_number: string
          payment_method?: string
          phone: string
          promo_code?: string | null
          status?: string
          subtotal?: number
          total?: number
          updated_at?: string
        }
        Update: {
          address?: string | null
          city?: string | null
          created_at?: string
          currency?: string
          customer_name?: string
          delivery_fee?: number
          delivery_zone_code?: string | null
          discount_amount?: number
          email?: string | null
          fulfillment_type?: string
          gift_note?: string | null
          gift_wrap?: boolean
          id?: string
          items?: NonNullable<Json>
          notes?: string | null
          order_number?: string
          payment_method?: string
          phone?: string
          promo_code?: string | null
          status?: string
          subtotal?: number
          total?: number
          updated_at?: string
        }
        Relationships: []
      }
      admin_access_requests: {
        Row: {
          email: string
          is_primary: boolean
          requested_at: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          email: string
          is_primary?: boolean
          requested_at?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id: string
        }
        Update: {
          email?: string
          is_primary?: boolean
          requested_at?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      owner_accounts: {
        Row: {
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
      owner_password_setup_tokens: {
        Row: {
          created_at: string
          expires_at: string
          id: boolean
          owner_user_id: string
          token_hash: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          id?: boolean
          owner_user_id: string
          token_hash: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: boolean
          owner_user_id?: string
          token_hash?: string
          used_at?: string | null
        }
        Relationships: []
      }
      product_images: {
        Row: {
          created_at: string
          id: string
          is_main: boolean
          product_id: string
          sort_order: number
          storage_path: string | null
          url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_main?: boolean
          product_id: string
          sort_order?: number
          storage_path?: string | null
          url: string
        }
        Update: {
          created_at?: string
          id?: string
          is_main?: boolean
          product_id?: string
          sort_order?: number
          storage_path?: string | null
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_images_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          allow_personalization: boolean
          availability_mode: string
          care_ar: string | null
          care_en: string | null
          category_id: string | null
          color_options: string[]
          created_at: string
          description_ar: string | null
          description_en: string | null
          dimensions_ar: string | null
          dimensions_en: string | null
          discount_price: number | null
          finish_options: string[]
          food_safe_verified: boolean
          handmade_note_ar: string | null
          handmade_note_en: string | null
          id: string
          is_available: boolean
          is_featured: boolean
          is_sample: boolean
          lead_days_max: number
          lead_days_min: number
          material_ar: string | null
          material_en: string | null
          name_ar: string
          name_en: string | null
          occasions: string[]
          personalization_label: string | null
          price: number
          production_time_ar: string | null
          production_time_en: string | null
          shipping_note_ar: string | null
          shipping_note_en: string | null
          size_options: string[]
          slug: string | null
          status: string
          stock_quantity: number
          updated_at: string
          variants: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          allow_personalization?: boolean
          availability_mode?: string
          care_ar?: string | null
          care_en?: string | null
          category_id?: string | null
          color_options?: string[]
          created_at?: string
          description_ar?: string | null
          description_en?: string | null
          dimensions_ar?: string | null
          dimensions_en?: string | null
          discount_price?: number | null
          finish_options?: string[]
          food_safe_verified?: boolean
          handmade_note_ar?: string | null
          handmade_note_en?: string | null
          id?: string
          is_available?: boolean
          is_featured?: boolean
          is_sample?: boolean
          lead_days_max?: number
          lead_days_min?: number
          material_ar?: string | null
          material_en?: string | null
          name_ar: string
          name_en?: string | null
          occasions?: string[]
          personalization_label?: string | null
          price: number
          production_time_ar?: string | null
          production_time_en?: string | null
          shipping_note_ar?: string | null
          shipping_note_en?: string | null
          size_options?: string[]
          slug?: string | null
          status?: string
          stock_quantity?: number
          updated_at?: string
          variants?: NonNullable<Json>
        }
        Update: {
          allow_personalization?: boolean
          availability_mode?: string
          care_ar?: string | null
          care_en?: string | null
          category_id?: string | null
          color_options?: string[]
          created_at?: string
          description_ar?: string | null
          description_en?: string | null
          dimensions_ar?: string | null
          dimensions_en?: string | null
          discount_price?: number | null
          finish_options?: string[]
          food_safe_verified?: boolean
          handmade_note_ar?: string | null
          handmade_note_en?: string | null
          id?: string
          is_available?: boolean
          is_featured?: boolean
          is_sample?: boolean
          lead_days_max?: number
          lead_days_min?: number
          material_ar?: string | null
          material_en?: string | null
          name_ar?: string
          name_en?: string | null
          occasions?: string[]
          personalization_label?: string | null
          price?: number
          production_time_ar?: string | null
          production_time_en?: string | null
          shipping_note_ar?: string | null
          shipping_note_en?: string | null
          size_options?: string[]
          slug?: string | null
          status?: string
          stock_quantity?: number
          updated_at?: string
          variants?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      store_expenses: {
        Row: {
          amount: number
          category: string
          created_at: string
          description: string
          id: string
          notes: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          category?: string
          created_at?: string
          description: string
          id?: string
          notes?: string | null
        }
        Update: {
          amount?: number
          category?: string
          created_at?: string
          description?: string
          id?: string
          notes?: string | null
        }
        Relationships: []
      }
      store_settings: {
        Row: {
          key: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value?: string
        }
        Update: {
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      workshop_bookings: {
        Row: {
          booking_ref: string
          created_at: string
          customer_name: string
          email: string | null
          id: string
          is_sample: boolean
          notes: string | null
          payment_method: string
          phone: string
          seats: number
          status: string
          workshop_id: string
        }
        ComputedFields: never
        Insert: {
          booking_ref?: string
          created_at?: string
          customer_name: string
          email?: string | null
          id?: string
          is_sample?: boolean
          notes?: string | null
          payment_method?: string
          phone: string
          seats?: number
          status?: string
          workshop_id: string
        }
        Update: {
          booking_ref?: string
          created_at?: string
          customer_name?: string
          email?: string | null
          id?: string
          is_sample?: boolean
          notes?: string | null
          payment_method?: string
          phone?: string
          seats?: number
          status?: string
          workshop_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workshop_bookings_workshop_id_fkey"
            columns: ["workshop_id"]
            isOneToOne: false
            referencedRelation: "workshops"
            referencedColumns: ["id"]
          },
        ]
      }
      workshops: {
        Row: {
          age_min: number
          booking_open: boolean
          capacity: number
          cover_image_url: string | null
          created_at: string
          currency: string
          description_ar: string | null
          description_en: string | null
          ends_at: string | null
          format: string
          id: string
          includes_ar: string | null
          includes_en: string | null
          is_sample: boolean
          location_ar: string | null
          location_en: string | null
          price: number
          seo_description_ar: string | null
          seo_description_en: string | null
          seo_title_ar: string | null
          seo_title_en: string | null
          slug: string | null
          starts_at: string | null
          status: string
          title_ar: string
          title_en: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          age_min?: number
          booking_open?: boolean
          capacity?: number
          cover_image_url?: string | null
          created_at?: string
          currency?: string
          description_ar?: string | null
          description_en?: string | null
          ends_at?: string | null
          format?: string
          id?: string
          includes_ar?: string | null
          includes_en?: string | null
          is_sample?: boolean
          location_ar?: string | null
          location_en?: string | null
          price?: number
          seo_description_ar?: string | null
          seo_description_en?: string | null
          seo_title_ar?: string | null
          seo_title_en?: string | null
          slug?: string | null
          starts_at?: string | null
          status?: string
          title_ar: string
          title_en?: string | null
          updated_at?: string
        }
        Update: {
          age_min?: number
          booking_open?: boolean
          capacity?: number
          cover_image_url?: string | null
          created_at?: string
          currency?: string
          description_ar?: string | null
          description_en?: string | null
          ends_at?: string | null
          format?: string
          id?: string
          includes_ar?: string | null
          includes_en?: string | null
          is_sample?: boolean
          location_ar?: string | null
          location_en?: string | null
          price?: number
          seo_description_ar?: string | null
          seo_description_en?: string | null
          seo_title_ar?: string | null
          seo_title_en?: string | null
          slug?: string | null
          starts_at?: string | null
          status?: string
          title_ar?: string
          title_en?: string | null
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      is_primary_admin_owner: { Args: Record<PropertyKey, never>; Returns: boolean }
      approve_admin_access_request: { Args: { p_user_id: string }; Returns: boolean }
      claim_first_owner: { Args: Record<PropertyKey, never>; Returns: boolean }
      consume_submission_rate_limit: {
        Args: {
          p_key_hash: string
          p_limit?: number
          p_window_seconds?: number
        }
        Returns: boolean
      }
      create_store_order: { Args: { p_order: Json }; Returns: Json }
      get_workshop_seats_left: {
        Args: { p_workshop_id: string }
        Returns: number
      }
      is_store_owner: { Args: Record<PropertyKey, never>; Returns: boolean }
      reject_admin_access_request: { Args: { p_user_id: string }; Returns: boolean }
      request_admin_access: { Args: Record<PropertyKey, never>; Returns: string }
      revoke_admin_access: { Args: { p_user_id: string }; Returns: boolean }
      place_order: {
        Args: {
          p_address: string
          p_customer_name: string
          p_items: Json
          p_notes: string
          p_phone: string
        }
        Returns: string
      }
      request_workshop_booking: {
        Args: {
          p_customer_name: string
          p_email?: string
          p_notes?: string
          p_phone: string
          p_seats?: number
          p_workshop_id: string
        }
        Returns: Json
      }
      set_store_order_status: {
        Args: { p_order_id: string; p_status: string }
        Returns: Json
      }
      track_store_order: {
        Args: { p_order_number: string; p_phone: string }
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
