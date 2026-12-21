/*
# Configure private Parc Control photo storage

1. Storage buckets
- `checkin-photos`: private dashboard photos captured by drivers.
- `cab-images`: private cabin reference images managed by administrators.

2. Security changes
- Buckets are private and cannot be read through public URLs.
- Drivers can upload only inside their own user folder for check-ins.
- Administrators can manage cabin images and review check-in photos through authenticated access.
- Security agents receive no storage read policy for check-in photos.
- Deletion is disabled to preserve evidence history.

3. Important notes
- Photos should be served with short-lived signed URLs from a trusted server function.
- These policies do not trust filename extensions or client-declared content types; upload validation belongs in the server upload path.
*/

INSERT INTO storage.buckets (id, name, public)
VALUES ('checkin-photos', 'checkin-photos', false)
ON CONFLICT (id) DO UPDATE SET public = false;

INSERT INTO storage.buckets (id, name, public)
VALUES ('cab-images', 'cab-images', false)
ON CONFLICT (id) DO UPDATE SET public = false;

DROP POLICY IF EXISTS "checkin_photos_insert_own_folder" ON storage.objects;
CREATE POLICY "checkin_photos_insert_own_folder" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'checkin-photos' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "checkin_photos_select_driver_or_admin" ON storage.objects;
CREATE POLICY "checkin_photos_select_driver_or_admin" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'checkin-photos' AND ((storage.foldername(name))[1] = auth.uid()::text OR (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'));

DROP POLICY IF EXISTS "checkin_photos_update_blocked" ON storage.objects;
CREATE POLICY "checkin_photos_update_blocked" ON storage.objects FOR UPDATE TO authenticated USING (false) WITH CHECK (false);

DROP POLICY IF EXISTS "checkin_photos_delete_blocked" ON storage.objects;
CREATE POLICY "checkin_photos_delete_blocked" ON storage.objects FOR DELETE TO authenticated USING (false);

DROP POLICY IF EXISTS "cab_images_insert_admin" ON storage.objects;
CREATE POLICY "cab_images_insert_admin" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'cab-images' AND (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

DROP POLICY IF EXISTS "cab_images_select_roles" ON storage.objects;
CREATE POLICY "cab_images_select_roles" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'cab-images');

DROP POLICY IF EXISTS "cab_images_update_admin" ON storage.objects;
CREATE POLICY "cab_images_update_admin" ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'cab-images' AND (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
WITH CHECK (bucket_id = 'cab-images' AND (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

DROP POLICY IF EXISTS "cab_images_delete_blocked" ON storage.objects;
CREATE POLICY "cab_images_delete_blocked" ON storage.objects FOR DELETE TO authenticated USING (false);
