-- Ensure RLS is enabled on suppliers
ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to read suppliers
CREATE POLICY "Allow authenticated users to read suppliers"
ON public.suppliers FOR SELECT
TO authenticated
USING (true);

-- Allow authenticated users to insert suppliers
CREATE POLICY "Allow authenticated users to insert suppliers"
ON public.suppliers FOR INSERT
TO authenticated
WITH CHECK (true);

-- Allow authenticated users to update suppliers
CREATE POLICY "Allow authenticated users to update suppliers"
ON public.suppliers FOR UPDATE
TO authenticated
USING (true);

-- Allow authenticated users to delete suppliers
CREATE POLICY "Allow authenticated users to delete suppliers"
ON public.suppliers FOR DELETE
TO authenticated
USING (true);


-- ==========================================
-- INVENTORY TABLE POLICIES
-- ==========================================
ALTER TABLE public.inventory ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow authenticated users to read inventory"
ON public.inventory FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow authenticated users to insert inventory"
ON public.inventory FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update inventory"
ON public.inventory FOR UPDATE TO authenticated USING (true);

CREATE POLICY "Allow authenticated users to delete inventory"
ON public.inventory FOR DELETE TO authenticated USING (true);


-- ==========================================
-- ISSUANCE TABLE POLICIES
-- ==========================================
ALTER TABLE public.issuance ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow authenticated users to read issuance"
ON public.issuance FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow authenticated users to insert issuance"
ON public.issuance FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update issuance"
ON public.issuance FOR UPDATE TO authenticated USING (true);

CREATE POLICY "Allow authenticated users to delete issuance"
ON public.issuance FOR DELETE TO authenticated USING (true);


-- ==========================================
-- MAINTENANCE TABLE POLICIES
-- ==========================================
ALTER TABLE public.maintenance ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow authenticated users to read maintenance"
ON public.maintenance FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow authenticated users to insert maintenance"
ON public.maintenance FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update maintenance"
ON public.maintenance FOR UPDATE TO authenticated USING (true);

CREATE POLICY "Allow authenticated users to delete maintenance"
ON public.maintenance FOR DELETE TO authenticated USING (true);


-- ==========================================
-- DISPOSAL LOG TABLE POLICIES
-- ==========================================
ALTER TABLE public.disposal_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow authenticated users to read disposal_log"
ON public.disposal_log FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow authenticated users to insert disposal_log"
ON public.disposal_log FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update disposal_log"
ON public.disposal_log FOR UPDATE TO authenticated USING (true);

CREATE POLICY "Allow authenticated users to delete disposal_log"
ON public.disposal_log FOR DELETE TO authenticated USING (true);


-- ==========================================
-- PROCUREMENT LOGS TABLE POLICIES
-- ==========================================
ALTER TABLE public.procurement_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow authenticated users to read procurement_logs"
ON public.procurement_logs FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow authenticated users to insert procurement_logs"
ON public.procurement_logs FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update procurement_logs"
ON public.procurement_logs FOR UPDATE TO authenticated USING (true);

CREATE POLICY "Allow authenticated users to delete procurement_logs"
ON public.procurement_logs FOR DELETE TO authenticated USING (true);


-- ==========================================
-- PROFILES TABLE POLICIES
-- ==========================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow authenticated users to read profiles"
ON public.profiles FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow authenticated users to insert profiles"
ON public.profiles FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Allow authenticated users to update profiles"
ON public.profiles FOR UPDATE TO authenticated USING (true);

CREATE POLICY "Allow authenticated users to delete profiles"
ON public.profiles FOR DELETE TO authenticated USING (true);