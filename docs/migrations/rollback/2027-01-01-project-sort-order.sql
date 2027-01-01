-- Membatalkan ../2027-01-01-project-sort-order.sql
-- Deploy ulang kode lama DULU. Urutan hasil drag akan hilang, isi proyek tidak.
BEGIN;
DROP FUNCTION reorder_projects(TEXT[]);
ALTER TABLE user_projects DROP COLUMN sort_order;
GRANT INSERT, UPDATE ON user_projects TO anon, authenticated;
COMMIT;

NOTIFY pgrst, 'reload schema';
