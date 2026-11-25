DROP POLICY IF EXISTS "Anyone can read global settings" ON public.global_settings;
CREATE POLICY "Public can read monetization mode" ON public.global_settings FOR SELECT TO anon, authenticated USING (key = 'is_monetized');
CREATE POLICY "Admins can read all global settings" ON public.global_settings FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role));
DROP POLICY IF EXISTS "avatars: auth upload" ON storage.objects;
CREATE POLICY "avatars: owner upload" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = (select auth.uid()::text));