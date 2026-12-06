
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  location text NOT NULL DEFAULT '',
  avatar_url text,
  notify_recommendations boolean NOT NULL DEFAULT true,
  notify_marketplace boolean NOT NULL DEFAULT true,
  notify_requests boolean NOT NULL DEFAULT true,
  public_passports boolean NOT NULL DEFAULT true,
  show_location boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members read own profile" ON public.profiles FOR SELECT TO authenticated USING (id = auth.uid());
CREATE POLICY "Members create own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (id = auth.uid());
CREATE POLICY "Members update own profile" ON public.profiles FOR UPDATE TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, location)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
    COALESCE(NEW.raw_user_meta_data ->> 'location', '')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  share_id uuid NOT NULL DEFAULT gen_random_uuid() UNIQUE,
  name text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'Other',
  brand text NOT NULL DEFAULT '',
  model text NOT NULL DEFAULT '',
  purchase_year integer,
  purchase_date date,
  age_years numeric NOT NULL DEFAULT 0,
  condition text NOT NULL DEFAULT 'Good',
  visible_damage text NOT NULL DEFAULT '',
  is_working boolean NOT NULL DEFAULT true,
  needs_repair boolean NOT NULL DEFAULT false,
  repair_cost numeric NOT NULL DEFAULT 0,
  resale_value numeric NOT NULL DEFAULT 0,
  location text NOT NULL DEFAULT '',
  has_warranty boolean NOT NULL DEFAULT false,
  warranty_details text NOT NULL DEFAULT '',
  has_bill boolean NOT NULL DEFAULT false,
  image_url text,
  status text NOT NULL DEFAULT 'Added',
  is_draft boolean NOT NULL DEFAULT false,
  is_sample boolean NOT NULL DEFAULT false,
  recommendation text,
  recommendation_score integer,
  recommendation_saved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX products_user_id_idx ON public.products (user_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.products TO authenticated;
GRANT ALL ON public.products TO service_role;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read products" ON public.products FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Owners add products" ON public.products FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Owners update products" ON public.products FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Owners delete products" ON public.products FOR DELETE TO authenticated USING (user_id = auth.uid());

CREATE TABLE public.passport_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  type text NOT NULL,
  title text NOT NULL DEFAULT '',
  details text NOT NULL DEFAULT '',
  cost numeric,
  record_date date NOT NULL DEFAULT CURRENT_DATE,
  file_path text,
  file_name text,
  verified boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX passport_records_product_id_idx ON public.passport_records (product_id);
CREATE INDEX passport_records_user_id_idx ON public.passport_records (user_id);
-- "verified" is deliberately not writable by members: only trusted server code may set it.
GRANT SELECT, DELETE ON public.passport_records TO authenticated;
GRANT INSERT (id, product_id, type, title, details, cost, record_date, file_path, file_name, created_at) ON public.passport_records TO authenticated;
GRANT UPDATE (title, details, cost, record_date, file_path, file_name) ON public.passport_records TO authenticated;
GRANT ALL ON public.passport_records TO service_role;
ALTER TABLE public.passport_records ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read records" ON public.passport_records FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Owners add records" ON public.passport_records FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() AND EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_id AND p.user_id = auth.uid()));
CREATE POLICY "Owners update records" ON public.passport_records FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Owners delete records" ON public.passport_records FOR DELETE TO authenticated USING (user_id = auth.uid());

CREATE TABLE public.listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  product_id uuid,
  share_id uuid,
  type text NOT NULL DEFAULT 'sale',
  name text NOT NULL,
  category text NOT NULL DEFAULT 'Other',
  description text NOT NULL DEFAULT '',
  price numeric NOT NULL DEFAULT 0,
  condition text NOT NULL DEFAULT 'Good',
  location text NOT NULL DEFAULT '',
  image_url text,
  seller_name text NOT NULL DEFAULT '',
  has_passport boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX listings_user_id_idx ON public.listings (user_id);
CREATE INDEX listings_created_at_idx ON public.listings (created_at DESC);
GRANT SELECT ON public.listings TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.listings TO authenticated;
GRANT ALL ON public.listings TO service_role;
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can browse listings" ON public.listings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Members post listings" ON public.listings FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Owners update listings" ON public.listings FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Owners delete listings" ON public.listings FOR DELETE TO authenticated USING (user_id = auth.uid());

CREATE TABLE public.listing_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  listing_id text NOT NULL,
  listing_name text NOT NULL DEFAULT '',
  kind text NOT NULL DEFAULT 'message',
  amount numeric,
  message text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX listing_messages_user_id_idx ON public.listing_messages (user_id);
GRANT SELECT, INSERT, DELETE ON public.listing_messages TO authenticated;
GRANT ALL ON public.listing_messages TO service_role;
ALTER TABLE public.listing_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Senders read own messages" ON public.listing_messages FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Senders add messages" ON public.listing_messages FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Senders delete messages" ON public.listing_messages FOR DELETE TO authenticated USING (user_id = auth.uid());

CREATE TABLE public.requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  kind text NOT NULL,
  provider_id text NOT NULL DEFAULT '',
  provider_name text NOT NULL DEFAULT '',
  product_id uuid,
  product_name text NOT NULL DEFAULT '',
  details text NOT NULL DEFAULT '',
  preferred_date date,
  contact_phone text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'Submitted',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX requests_user_id_idx ON public.requests (user_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.requests TO authenticated;
GRANT ALL ON public.requests TO service_role;
ALTER TABLE public.requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read requests" ON public.requests FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Owners add requests" ON public.requests FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Owners update requests" ON public.requests FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Owners delete requests" ON public.requests FOR DELETE TO authenticated USING (user_id = auth.uid());

CREATE TABLE public.activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  type text NOT NULL,
  product_id uuid,
  product_name text NOT NULL DEFAULT '',
  message text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX activities_user_id_idx ON public.activities (user_id, created_at DESC);
GRANT SELECT, INSERT, DELETE ON public.activities TO authenticated;
GRANT ALL ON public.activities TO service_role;
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read activities" ON public.activities FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Owners add activities" ON public.activities FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Owners delete activities" ON public.activities FOR DELETE TO authenticated USING (user_id = auth.uid());

CREATE TABLE public.saved_listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  listing_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, listing_id)
);
GRANT SELECT, INSERT, DELETE ON public.saved_listings TO authenticated;
GRANT ALL ON public.saved_listings TO service_role;
ALTER TABLE public.saved_listings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read saved" ON public.saved_listings FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Owners add saved" ON public.saved_listings FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Owners delete saved" ON public.saved_listings FOR DELETE TO authenticated USING (user_id = auth.uid());

-- Public, read-only Passport: returns only non-private fields (no owner, location, prices or files).
CREATE OR REPLACE FUNCTION public.get_public_passport(_share_id uuid)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT jsonb_build_object(
    'name', p.name, 'category', p.category, 'brand', p.brand, 'model', p.model,
    'purchaseYear', p.purchase_year, 'purchaseDate', p.purchase_date, 'ageYears', p.age_years,
    'condition', p.condition, 'isWorking', p.is_working,
    'hasWarranty', p.has_warranty, 'warrantyDetails', p.warranty_details, 'hasBill', p.has_bill,
    'imageUrl', p.image_url, 'status', p.status, 'createdAt', p.created_at,
    'records', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'id', r.id, 'type', r.type, 'title', r.title, 'details', r.details,
        'recordDate', r.record_date, 'verified', r.verified, 'hasFile', r.file_path IS NOT NULL
      ) ORDER BY r.record_date DESC, r.created_at DESC)
      FROM public.passport_records r WHERE r.product_id = p.id
    ), '[]'::jsonb)
  )
  FROM public.products p
  JOIN public.profiles pr ON pr.id = p.user_id
  WHERE p.share_id = _share_id AND p.is_draft = false AND pr.public_passports = true
$$;
REVOKE EXECUTE ON FUNCTION public.get_public_passport(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_passport(uuid) TO anon, authenticated, service_role;

-- File storage rules: each member writes only inside a folder named after their own id.
CREATE POLICY "Members upload product images" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'product-images' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "Members delete own product images" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'product-images' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "Members read own receipts" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'receipts' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "Members upload receipts" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'receipts' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "Members delete own receipts" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'receipts' AND (storage.foldername(name))[1] = auth.uid()::text);
