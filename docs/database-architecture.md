# Drop Of Art — database inventory and recovery notes

**Audit date:** 2026-12-24  
**Database:** Supabase PostgreSQL 17.12 (PostgREST schema type snapshot: 17.1)  
**Supabase project:** `syyuzmoqoetprkrjvxmg`  
**Scope:** Read-only audit. No production tables, rows, policies, Auth settings, Storage objects, or functions were changed.

## What already exists

The public schema contains 26 tables. Row-level security is enabled on all 26.

| Domain | Tables |
|---|---|
| Store identity and administration | `owner_accounts`, `owner_password_setup_tokens`, `admin_notifications` |
| Product catalog | `categories`, `products`, `product_images` |
| Orders, checkout and delivery | `orders`, `delivery_zones`, `coupons` |
| Studio finance | `direct_sales`, `store_expenses` |
| Customer communication and requests | `customer_messages`, `custom_requests`, `bulk_quotes`, `newsletter_subscribers` |
| Reviews and customer work | `customer_reviews`, `customer_gallery` |
| Workshops and courses | `workshops`, `workshop_bookings`, `courses`, `course_enrollments` |
| Editorial and studio content | `craft_stories`, `gallery_items`, `blog_posts`, `faqs` |
| Store configuration | `store_settings` |

## Storage buckets

| Bucket | Visibility | Limit | Allowed content |
|---|---|---:|---|
| `product-images` | Public | 15 MB | JPG, PNG, WebP |
| `craft-process` | Public | 25 MB | JPG, PNG, WebP, MP4, WebM |
| `customer-attachments` | Private | 5 MB | JPG, PNG, WebP |
| `customer-gallery` | Private | 5 MB | JPG, PNG, WebP |

Customer gallery media is served through signed URLs only after checking that the related review/gallery entry is approved. The public product and craft-process buckets are intentionally public.

## Security observations

- All 26 public tables have RLS enabled.
- `owner_password_setup_tokens` has no client-facing policy; that is a deny-by-default design, not an invitation to add a public policy.
- `private.submission_rate_limits` is also RLS-enabled with no policies.
- The `customer-submissions` Edge Function is configured without mandatory JWT verification, but checks the allowed Origin, has a honeypot, hashes IP + user-agent, and consumes a server-side rate limit (5 attempts per 600 seconds) before processing. It validates inputs and stores customer gallery content as pending.
- The `customer-media` Edge Function checks approved records before creating one-hour signed URLs.
- `track_store_order` and `get_workshop_seats_left` are SECURITY DEFINER RPCs callable by anonymous and authenticated roles. The former returns only order number, status, creation date, total and currency after matching the order number and normalized phone; it does not return address or notes. The latter returns only remaining seat count. Supabase flags both because SECURITY DEFINER functions are exposed; before changing grants or function mode, preserve guest order tracking and public workshop availability and add a tested abuse-control design.
- Supabase Auth currently reports leaked-password protection as disabled. Enable it only after reviewing the current owner sign-in/recovery flow.
- Informational index findings: `course_enrollments.course_id` and `customer_gallery.review_id` are foreign keys without covering indexes. Confirm query plans before adding indexes.

## Migration history — important recovery issue

Supabase reports 23 applied migration versions:

| Version | Name |
|---|---|
| 20261203191036 | `drop_of_art_store_core` |
| 20261204102739 | `secure_first_owner_signup` |
| 20261204111918 | `secure_existing_owner_for_email_otp_login` |
| 20261206090958 | `secure_order_rpc_and_reduce_client_table_grants` |
| 20261206095204 | `create_product_images_storage_bucket` |
| 20261206211514 | `product_details_and_featured_flags` |
| 20261206212022 | `customer_messages_custom_requests_newsletter` |
| 20261206212259 | `tighten_customer_submission_table_grants` |
| 20261206220825 | `scope_owner_rls_policies_and_index_foreign_keys` |
| 20261207134048 | `add_sales_and_expense_bookkeeping` |
| 20261207153828 | `optimize_owner_bookkeeping_rls_and_index` |
| 20261207182632 | `add_moderated_customer_reviews_and_gallery` |
| 20261207182732 | `add_craft_story_media_and_product_occasions` |
| 20261207183930 | `add_product_production_time_and_color_options` |
| 20261207184152 | `tighten_customer_content_owner_policies` |
| 20261211140651 | `storefront_whish_manual_payment_method` |
| 20261218164126 | `hadeel_studio_expansion` |
| 20261218164354 | `hadeel_secure_order_flow` |
| 20261218165008 | `secure_workshop_booking_requests` |
| 20261218165736 | `hadeel_order_delivery_and_payment_completion` |
| 20261218165834 | `custom_request_reference_numbers` |
| 20261218170054 | `hadeel_brand_and_social_visibility_settings` |
| 20261218170315 | `hadeel_notifications_and_workshop_availability` |

The current GitHub `main` tree contains only `20261213000100_track_store_order.sql` in `supabase/migrations`. That filename/version does not appear in the remote migration list, while the live `track_store_order` function already exists. This is migration-history drift.

**Do not blindly run the lone SQL file or invent the missing 22 migration scripts.** First recover the original SQL from backups or the environment that created them; otherwise prepare and review a baseline/reconciliation plan against the live schema. No migration was applied during this audit.

## Safe next work

1. Recover and reconcile the migration source/history without changing production data.
2. Add regression checks for public read paths, owner-only write paths, order tracking, guest checkout, and signed customer media.
3. Review order tracking throttling and Auth leaked-password protection without breaking owner access.
4. Add the two confirmed foreign-key indexes only after query-plan confirmation.
5. Keep this generated type snapshot aligned with approved schema changes.
