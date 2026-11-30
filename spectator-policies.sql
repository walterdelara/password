-- Run in a dedicated Supabase project. No gameplay tables are created.
-- Authenticated users can receive a private room only if they know its random invite.
-- Only the authenticated room owner can broadcast game state.
create policy "password_v1_receive" on realtime.messages for select to authenticated
using (realtime.topic() ~ '^password-v1:[0-9a-f-]{36}:[0-9a-f]{32}$' and extension in ('broadcast','presence'));
create policy "password_v1_host_send" on realtime.messages for insert to authenticated
with check (extension = 'broadcast' and realtime.topic() ~ '^password-v1:[0-9a-f-]{36}:[0-9a-f]{32}$' and split_part(realtime.topic(), ':', 2) = (select auth.uid())::text);
create policy "password_v1_presence" on realtime.messages for insert to authenticated
with check (extension = 'presence' and realtime.topic() ~ '^password-v1:[0-9a-f-]{36}:[0-9a-f]{32}$');
