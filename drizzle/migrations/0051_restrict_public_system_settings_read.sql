DROP POLICY IF EXISTS "Anyone can view settings" ON public.system_settings;

CREATE POLICY "Public can read display settings"
ON public.system_settings
FOR SELECT
TO anon, authenticated
USING (key IN (
  'candle_price',
  'flower_price',
  'memorial_price_future',
  'memorial_price_past',
  'donation_enabled',
  'contribution_link_template',
  'notification_frequency',
  'notification_window',
  'photo_framing'
));