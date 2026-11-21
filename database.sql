-- ==========================================
-- 1. PROFILES TABLE
-- ==========================================
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NULL,
    role TEXT NOT NULL DEFAULT 'staff',
    department TEXT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT TIMEZONE('utc'::text, NOW()),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT TIMEZONE('utc'::text, NOW())
);

-- ==========================================
-- 2. SUPPLIERS TABLE
-- ==========================================
CREATE TABLE public.suppliers (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    contact_person TEXT NULL,
    email TEXT NULL,
    phone TEXT NULL,
    address TEXT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT TIMEZONE('utc'::text, NOW()),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT TIMEZONE('utc'::text, NOW())
);

-- ==========================================
-- 3. PROCUREMENT LOGS TABLE
-- ==========================================
CREATE TABLE public.procurement_logs (
    id SERIAL PRIMARY KEY,
    reference_number TEXT NOT NULL UNIQUE,
    supplier_id INTEGER NULL REFERENCES public.suppliers(id) ON DELETE SET NULL,
    total_cost NUMERIC(12, 2) NOT NULL DEFAULT 0.00 CHECK (total_cost >= 0),
    procurement_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT TIMEZONE('utc'::text, NOW()),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT TIMEZONE('utc'::text, NOW())
);

-- ==========================================
-- 4. INVENTORY TABLE (NORMALIZED)
-- ==========================================
CREATE TABLE public.inventory (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    asset_tag TEXT NOT NULL UNIQUE,
    serial_number TEXT NULL,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT NULL,
    quantity BIGINT NOT NULL DEFAULT 1 CHECK (quantity >= 0),
    received_quantity BIGINT NOT NULL DEFAULT 1 CHECK (received_quantity >= 0),
    unit TEXT NOT NULL DEFAULT 'pcs',
    price NUMERIC(12, 2) NOT NULL DEFAULT 0.00 CHECK (price >= 0),
    room_location TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Available'
        CHECK (status IN ('Available', 'Issued', 'Maintenance', 'Disposed', 'Lost')),
    condition_status TEXT NOT NULL DEFAULT 'New'
        CHECK (condition_status IN ('New', 'Good', 'Fair', 'Repair Needed', 'Damaged')),
    image TEXT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT TIMEZONE('utc'::text, NOW()),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT TIMEZONE('utc'::text, NOW())
);

-- ==========================================
-- 5. INVENTORY STOCK LOGS TABLE (NORMALIZED)
-- ==========================================
CREATE TABLE public.inventory_stock_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    inventory_id UUID NOT NULL REFERENCES public.inventory(id) ON DELETE CASCADE,
    movement_type TEXT NOT NULL DEFAULT 'Restock'
        CHECK (movement_type IN ('Initial Stock', 'Restock', 'Adjustment')),
    quantity_added BIGINT NOT NULL CHECK (quantity_added > 0),
    previous_quantity BIGINT NOT NULL CHECK (previous_quantity >= 0),
    new_quantity BIGINT NOT NULL CHECK (new_quantity >= 0),
    unit_price NUMERIC(12, 2) NOT NULL DEFAULT 0.00 CHECK (unit_price >= 0),
    fund_source TEXT NOT NULL DEFAULT 'MOOE'
        CHECK (fund_source IN ('MOOE', 'SEF', 'Donation', 'Capital Outlay', 'Others')),
    po_reference TEXT NULL,
    procurement_id INTEGER NULL REFERENCES public.procurement_logs(id) ON DELETE SET NULL,
    supplier_id INTEGER NULL REFERENCES public.suppliers(id) ON DELETE SET NULL,
    room_location TEXT NULL,
    condition_status TEXT NOT NULL DEFAULT 'New'
        CHECK (condition_status IN ('New', 'Good', 'Fair', 'Repair Needed', 'Damaged')),
    purchase_date TIMESTAMP WITH TIME ZONE NULL,
    notes TEXT NULL,
    received_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT TIMEZONE('utc'::text, NOW()),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT TIMEZONE('utc'::text, NOW())
);

-- ==========================================
-- 6. ISSUANCE TABLE
-- ==========================================
CREATE TABLE public.issuance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    inventory_id UUID NOT NULL REFERENCES public.inventory(id) ON DELETE CASCADE,
    issued_by UUID NULL REFERENCES public.profiles(id) ON DELETE SET NULL,
    borrower_name TEXT NOT NULL,
    department TEXT NULL,
    issuance_type TEXT NOT NULL DEFAULT 'Borrowed',
    quantity_issued BIGINT NOT NULL DEFAULT 1 CHECK (quantity_issued > 0),
    status TEXT NOT NULL DEFAULT 'Issued',
    condition_on_issue TEXT NULL DEFAULT 'Good',
    condition_on_return TEXT NULL,
    issue_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT TIMEZONE('utc'::text, NOW()),
    due_date TIMESTAMP WITH TIME ZONE NULL,
    return_date TIMESTAMP WITH TIME ZONE NULL,
    remarks TEXT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT TIMEZONE('utc'::text, NOW()),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT TIMEZONE('utc'::text, NOW())
);

-- ==========================================
-- 7. MAINTENANCE TABLE
-- ==========================================
CREATE TABLE public.maintenance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    inventory_id UUID NOT NULL REFERENCES public.inventory(id) ON DELETE CASCADE,
    issue_description TEXT NOT NULL,
    repair_action TEXT NULL,
    quantity_under_repair BIGINT NOT NULL DEFAULT 1 CHECK (quantity_under_repair > 0),
    repair_cost NUMERIC(12, 2) NOT NULL DEFAULT 0.00 CHECK (repair_cost >= 0),
    status TEXT NOT NULL DEFAULT 'Pending',
    reported_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT TIMEZONE('utc'::text, NOW()),
    resolved_date TIMESTAMP WITH TIME ZONE NULL,
    remarks TEXT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT TIMEZONE('utc'::text, NOW()),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT TIMEZONE('utc'::text, NOW())
);

-- ==========================================
-- 8. DISPOSAL LOG TABLE
-- ==========================================
CREATE TABLE public.disposal_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    inventory_id UUID NOT NULL REFERENCES public.inventory(id) ON DELETE CASCADE,
    quantity_disposed BIGINT NOT NULL DEFAULT 1 CHECK (quantity_disposed > 0),
    disposal_method TEXT NOT NULL,
    reason TEXT NULL,
    disposal_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT TIMEZONE('utc'::text, NOW()),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT TIMEZONE('utc'::text, NOW())
);


CREATE TABLE IF NOT EXISTS public.security_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    event_type TEXT NOT NULL DEFAULT 'Sign In',
    ip_address TEXT NULL,
    user_agent TEXT NULL,
    status TEXT NOT NULL DEFAULT 'Success',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT TIMEZONE('utc'::text, NOW())
);

CREATE INDEX IF NOT EXISTS idx_security_logs_user ON public.security_logs(user_id);

ALTER TABLE public.security_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read their own security logs"
ON public.security_logs FOR SELECT TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own security logs"
ON public.security_logs FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);


-- ==========================================
-- 9. INDEXES
-- ==========================================
CREATE INDEX idx_inventory_category_status ON public.inventory(category, status);
CREATE INDEX idx_inventory_created_at ON public.inventory(created_at DESC);
CREATE INDEX idx_inventory_stock_logs_inventory_id ON public.inventory_stock_logs(inventory_id);
CREATE INDEX idx_inventory_stock_logs_received_at ON public.inventory_stock_logs(received_at DESC);
CREATE INDEX idx_inventory_stock_logs_supplier_id ON public.inventory_stock_logs(supplier_id);
CREATE INDEX idx_issuance_inventory_id ON public.issuance(inventory_id);
CREATE INDEX idx_maintenance_inventory_id ON public.maintenance(inventory_id);
CREATE INDEX idx_disposal_log_inventory_id ON public.disposal_log(inventory_id);
CREATE INDEX IF NOT EXISTS idx_issuance_issued_by ON public.issuance(issued_by);


-- ==========================================
-- 10. UPDATED_AT TRIGGER FUNCTION
-- ==========================================
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = TIMEZONE('utc'::text, NOW());
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER trg_suppliers_updated_at
    BEFORE UPDATE ON public.suppliers
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER trg_inventory_updated_at
    BEFORE UPDATE ON public.inventory
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER trg_issuance_updated_at
    BEFORE UPDATE ON public.issuance
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER trg_maintenance_updated_at
    BEFORE UPDATE ON public.maintenance
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
