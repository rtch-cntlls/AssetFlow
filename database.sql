-- 0. Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Helper function for auto-updating timestamps
CREATE OR REPLACE FUNCTION update_modified_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = TIMEZONE('utc'::text, NOW());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ==========================================
-- 2. SUPPLIERS TABLE
-- ==========================================
CREATE TABLE public.suppliers (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    contact_person VARCHAR(255) NULL,
    email VARCHAR(255) NULL,
    phone VARCHAR(50) NULL,
    address TEXT NULL,
    category TEXT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

CREATE TRIGGER update_suppliers_modtime 
    BEFORE UPDATE ON suppliers 
    FOR EACH ROW EXECUTE FUNCTION update_modified_column();


-- ==========================================
-- 3. PROCUREMENT LOGS TABLE
-- ==========================================
CREATE TABLE public.procurement_logs (
    id SERIAL PRIMARY KEY,
    supplier_id INTEGER REFERENCES suppliers(id) ON DELETE SET NULL,
    reference_number VARCHAR(100) NOT NULL UNIQUE,
    total_cost NUMERIC(12, 2) NOT NULL DEFAULT 0.00 CHECK (total_cost >= 0),
    procurement_date DATE DEFAULT CURRENT_DATE,
    status VARCHAR(50) DEFAULT 'Completed' CHECK (status IN ('Pending', 'Completed', 'Cancelled')),
    remarks TEXT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

CREATE INDEX idx_procurement_supplier ON public.procurement_logs(supplier_id);
CREATE INDEX idx_procurement_ref ON public.procurement_logs(reference_number);

CREATE TRIGGER update_procurement_modtime 
    BEFORE UPDATE ON procurement_logs 
    FOR EACH ROW EXECUTE FUNCTION update_modified_column();


-- ==========================================
-- 4. PROFILES TABLE (Linked to Supabase Auth)
-- ==========================================
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'staff' CHECK (role IN ('admin', 'property_custodian', 'department_head', 'staff')),
    department TEXT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

CREATE TRIGGER update_profiles_modtime 
    BEFORE UPDATE ON profiles 
    FOR EACH ROW EXECUTE FUNCTION update_modified_column();


-- ==========================================
-- 5. INVENTORY TABLE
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
    fund_source TEXT NOT NULL DEFAULT 'MOOE' CHECK (fund_source IN ('MOOE', 'SEF', 'Donation', 'Capital Outlay', 'Others')),
    po_reference TEXT NULL,
    procurement_id INTEGER REFERENCES procurement_logs(id) ON DELETE SET NULL,
    supplier_id INTEGER REFERENCES suppliers(id) ON DELETE SET NULL,
    room_location TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Available' CHECK (status IN ('Available', 'Issued', 'Maintenance', 'Disposed', 'Lost')),
    condition_status TEXT NOT NULL DEFAULT 'New' CHECK (condition_status IN ('New', 'Good', 'Fair', 'Repair Needed', 'Damaged')),
    purchase_date TIMESTAMP WITH TIME ZONE NULL,
    image TEXT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

CREATE INDEX idx_inventory_supplier ON public.inventory(supplier_id);
CREATE INDEX idx_inventory_procurement ON public.inventory(procurement_id);
CREATE INDEX idx_inventory_status ON public.inventory(status);
CREATE INDEX idx_inventory_category ON public.inventory(category);
CREATE INDEX idx_inventory_location ON public.inventory(room_location);

CREATE TRIGGER update_inventory_modtime 
    BEFORE UPDATE ON inventory 
    FOR EACH ROW EXECUTE FUNCTION update_modified_column();


-- ==========================================
-- 6. ISSUANCE TABLE
-- ==========================================
CREATE TABLE public.issuance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    inventory_id UUID REFERENCES inventory(id) ON DELETE RESTRICT,
    borrower_name TEXT NOT NULL,
    department TEXT NOT NULL,
    quantity_issued BIGINT NOT NULL DEFAULT 1 CHECK (quantity_issued > 0),
    issue_date TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()),
    due_date TIMESTAMP WITH TIME ZONE NOT NULL,
    return_date TIMESTAMP WITH TIME ZONE NULL,
    status TEXT NOT NULL DEFAULT 'Issued' CHECK (status IN ('Issued', 'Returned', 'Overdue', 'Lost')),
    condition_on_issue TEXT NOT NULL DEFAULT 'Good',
    condition_on_return TEXT NULL,
    issued_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

CREATE INDEX idx_issuance_inventory ON public.issuance(inventory_id);
CREATE INDEX idx_issuance_status ON public.issuance(status);

CREATE TRIGGER update_issuance_modtime 
    BEFORE UPDATE ON issuance 
    FOR EACH ROW EXECUTE FUNCTION update_modified_column();


-- ==========================================
-- 7. MAINTENANCE TABLE
-- ==========================================
CREATE TABLE public.maintenance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    inventory_id UUID REFERENCES inventory(id) ON DELETE CASCADE,
    issuance_id UUID REFERENCES issuance(id) ON DELETE SET NULL,
    quantity_under_repair BIGINT NOT NULL DEFAULT 1 CHECK (quantity_under_repair > 0),
    issue_description TEXT NOT NULL,
    repair_action TEXT NULL,
    remarks TEXT NULL,
    repair_cost NUMERIC(10, 2) NOT NULL DEFAULT 0.00 CHECK (repair_cost >= 0),
    status VARCHAR(50) NOT NULL DEFAULT 'Pending Inspection' CHECK (status IN ('Pending Inspection', 'In Progress', 'Repaired', 'Condemned')),
    scheduled_date TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()),
    completion_date TIMESTAMP WITH TIME ZONE NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

CREATE INDEX idx_maintenance_inventory ON public.maintenance(inventory_id);
CREATE INDEX idx_maintenance_status ON public.maintenance(status);

CREATE TRIGGER update_maintenance_modtime 
    BEFORE UPDATE ON maintenance 
    FOR EACH ROW EXECUTE FUNCTION update_modified_column();


-- ==========================================
-- 8. DISPOSAL LOG TABLE
-- ==========================================
CREATE TABLE public.disposal_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    inventory_id UUID REFERENCES inventory(id) ON DELETE SET NULL,
    maintenance_id UUID REFERENCES maintenance(id) ON DELETE SET NULL,
    asset_name TEXT NOT NULL,
    disposal_reason TEXT NOT NULL,
    disposal_method TEXT NOT NULL DEFAULT 'Scrapped' CHECK (disposal_method IN ('Scrapped', 'Donated', 'Sold', 'Auctioned', 'Destroyed')),
    appraisal_value NUMERIC(12, 2) DEFAULT 0.00,
    remarks TEXT NULL,
    authorized_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    authorized_date TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

CREATE INDEX idx_disposal_inventory ON public.disposal_log(inventory_id);