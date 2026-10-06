-- Act Development Database Schema & Seed Script for PostgreSQL
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Enums
DO $$ BEGIN
    CREATE TYPE project_status AS ENUM ('upcoming', 'ongoing', 'ready', 'handed_over');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE project_type AS ENUM ('residential', 'commercial', 'mixed_use', 'penthouse_collection');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE lead_type AS ENUM ('buyer_inquiry', 'landowner_proposal', 'nrb_consultation', 'schedule_visit', 'brochure_download');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 1. Locations
CREATE TABLE IF NOT EXISTS locations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) NOT NULL UNIQUE,
    district VARCHAR(50) DEFAULT 'Dhaka' NOT NULL,
    description TEXT,
    featured_image VARCHAR(500),
    latitude DECIMAL(10, 7),
    longitude DECIMAL(10, 7),
    created_at TIMESTAMP DEFAULT NOW() NOT NULL
);

-- 2. Projects
CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    tagline VARCHAR(300),
    description TEXT NOT NULL,
    location_id UUID REFERENCES locations(id) NOT NULL,
    address TEXT NOT NULL,
    land_area_katha DECIMAL(6, 2) NOT NULL,
    building_storied VARCHAR(100) NOT NULL,
    total_units INTEGER NOT NULL,
    units_per_floor INTEGER,
    size_range_sft VARCHAR(100) NOT NULL,
    bedroom_range VARCHAR(50) NOT NULL,
    starting_price_bdt DECIMAL(14, 2),
    status project_status NOT NULL DEFAULT 'ongoing',
    type project_type NOT NULL DEFAULT 'residential',
    is_featured BOOLEAN DEFAULT FALSE NOT NULL,
    is_flagship BOOLEAN DEFAULT FALSE NOT NULL,
    rajuk_approval_no VARCHAR(100),
    expected_handover_date VARCHAR(50),
    current_construction_progress INTEGER DEFAULT 0,
    hero_image VARCHAR(500) NOT NULL,
    gallery_images JSONB DEFAULT '[]'::jsonb NOT NULL,
    video_walkthrough_url VARCHAR(500),
    virtual_tour_360_url VARCHAR(500),
    brochure_pdf_url VARCHAR(500),
    meta_title VARCHAR(255),
    meta_description TEXT,
    created_at TIMESTAMP DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP DEFAULT NOW() NOT NULL
);

-- 3. Amenities
CREATE TABLE IF NOT EXISTS amenities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    icon_name VARCHAR(50) NOT NULL,
    category VARCHAR(50) DEFAULT 'lifestyle'
);

-- Project to Amenities
CREATE TABLE IF NOT EXISTS project_to_amenities (
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    amenity_id UUID REFERENCES amenities(id) ON DELETE CASCADE,
    PRIMARY KEY (project_id, amenity_id)
);

-- 4. Floorplans
CREATE TABLE IF NOT EXISTS floorplans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
    unit_title VARCHAR(100) NOT NULL,
    size_sft INTEGER NOT NULL,
    bedrooms INTEGER NOT NULL,
    bathrooms INTEGER NOT NULL,
    balconies INTEGER NOT NULL,
    facing VARCHAR(50),
    plan_image_url VARCHAR(500) NOT NULL,
    is_available BOOLEAN DEFAULT TRUE NOT NULL
);

-- 5. Construction Updates
CREATE TABLE IF NOT EXISTS construction_updates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
    milestone_title VARCHAR(255) NOT NULL,
    percentage_completed INTEGER NOT NULL,
    update_date TIMESTAMP NOT NULL,
    notes TEXT,
    images JSONB DEFAULT '[]'::jsonb NOT NULL,
    created_at TIMESTAMP DEFAULT NOW() NOT NULL
);

-- 6. Testimonials
CREATE TABLE IF NOT EXISTS testimonials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_name VARCHAR(150) NOT NULL,
    client_role VARCHAR(100) NOT NULL,
    quote TEXT NOT NULL,
    avatar_url VARCHAR(500),
    video_url VARCHAR(500),
    rating INTEGER DEFAULT 5,
    is_featured BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW() NOT NULL
);

-- 7. Leads & Inquiries
CREATE TABLE IF NOT EXISTS leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lead_type lead_type NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    email VARCHAR(150) NOT NULL,
    project_id UUID REFERENCES projects(id),
    preferred_time_slot VARCHAR(50),
    is_nrb BOOLEAN DEFAULT FALSE,
    country_of_residence VARCHAR(100) DEFAULT 'Bangladesh',
    land_location VARCHAR(255),
    land_size_katha DECIMAL(6, 2),
    road_width_feet INTEGER,
    message TEXT,
    status VARCHAR(50) DEFAULT 'new',
    created_at TIMESTAMP DEFAULT NOW() NOT NULL
);

-- ============================================================================
-- SEED INITIAL DATA
-- ============================================================================

-- Locations
INSERT INTO locations (id, name, slug, district, description, latitude, longitude)
VALUES 
    ('a0000000-0000-0000-0000-000000000001', 'Gulshan 2', 'gulshan-2', 'Dhaka', 'The diplomatic and commercial heart of Dhaka with prestigious lake boulevards and high-street luxury.', 23.7925, 90.4078),
    ('a0000000-0000-0000-0000-000000000002', 'Baridhara Diplomatic Zone', 'baridhara', 'Dhaka', 'The most tranquil and secure enclave in Bangladesh, home to world embassies and serene lakeside avenues.', 23.7997, 90.4208),
    ('a0000000-0000-0000-0000-000000000003', 'Uttara Sector 3', 'uttara-sector-3', 'Dhaka', 'Planned garden metropolis enclave enjoying swift transit to the international airport and diplomatic perimeter.', 23.8681, 90.3957),
    ('a0000000-0000-0000-0000-000000000004', 'Bashundhara R/A (Block I)', 'bashundhara-block-i', 'Dhaka', 'Spacious, verdant residential living boasting elite world-class hospitals and prestigious private academies.', 23.8164, 90.4354),
    ('a0000000-0000-0000-0000-000000000005', 'Dhanmondi', 'dhanmondi', 'Dhaka', 'The historical cultural soul of Dhaka with tree-shaded lakeside promenades, fine dining, and architectural heritage.', 23.7461, 90.3742)
ON CONFLICT (slug) DO NOTHING;

-- Amenities
INSERT INTO amenities (id, name, icon_name, category)
VALUES
    ('b0000000-0000-0000-0000-000000000001', 'Infinity Heated Swimming Pool', 'Waves', 'wellness'),
    ('b0000000-0000-0000-0000-000000000002', 'Grand Double-Height Entrance Lobby', 'Building', 'lifestyle'),
    ('b0000000-0000-0000-0000-000000000003', '100% Standby Generator Power Backup', 'Zap', 'convenience'),
    ('b0000000-0000-0000-0000-000000000004', '3-Tier Smart Security & Biometric Access', 'ShieldCheck', 'security'),
    ('b0000000-0000-0000-0000-000000000005', 'Landscaped Rooftop Terrace & BBQ Lounge', 'Flower2', 'lifestyle'),
    ('b0000000-0000-0000-0000-000000000006', 'State-of-the-Art Wellness Gym & Steam', 'Dumbbell', 'wellness'),
    ('b0000000-0000-0000-0000-000000000007', 'High-Speed Mitsubishi European Elevators', 'ChevronsUp', 'convenience'),
    ('b0000000-0000-0000-0000-000000000008', 'Earthquake-Resistant BNBC Zone-2 Frame', 'Compass', 'security')
ON CONFLICT (id) DO NOTHING;

-- Projects
INSERT INTO projects (
    id, title, slug, tagline, description, location_id, address,
    land_area_katha, building_storied, total_units, units_per_floor,
    size_range_sft, bedroom_range, starting_price_bdt, status, type,
    is_featured, is_flagship, rajuk_approval_no, expected_handover_date,
    current_construction_progress, hero_image, gallery_images
)
VALUES
    (
        'c0000000-0000-0000-0000-000000000001',
        'Act Heights',
        'act-heights-uttara',
        'Modern Architectural Serenity in Sector 3, Uttara',
        'Nestled in the prestigious Sector 3 of Uttara, Act Heights is a testament to mindful architectural proportion and understated elegance. Featuring cantilevered glass verandas draped in cascading greenery.',
        'a0000000-0000-0000-0000-000000000003',
        'Road 7, Sector 3, Uttara Model Town, Dhaka 1230',
        7.50, 'G + 8 Storied', 8, 1, '2,850 – 3,400 sft', '4 Beds • 4 Baths', 4.85,
        'ongoing', 'residential', true, false, 'RAJUK/DC/UTT-2024/782-M', 'December 2026', 72,
        '/images/projects/act-uttara.jpg',
        '["/images/projects/act-uttara.jpg", "/images/projects/act-vertica.jpg", "/images/projects/act-sovereign.jpg"]'::jsonb
    ),
    (
        'c0000000-0000-0000-0000-000000000002',
        'Act Vertica',
        'act-vertica-gulshan',
        'Iconic High-Rise Monument on Gulshan 2 Lake Perimeter',
        'Commanding Dhaka''s most coveted skyline address, Act Vertica rises 15 levels above Gulshan 2 Lake. An architectural monolith of sculpted glass, fair-faced concrete, and anodized bronze louvers.',
        'a0000000-0000-0000-0000-000000000001',
        'Avenue 53, Gulshan 2, Dhaka 1212',
        14.20, '2B + G + 14 Storied', 14, 1, '4,450 – 5,200 sft', '4 - 5 Beds', 12.50,
        'ongoing', 'residential', true, true, 'RAJUK/DC/GLS-2023/1109-F', 'June 2027', 48,
        '/images/projects/act-vertica.jpg',
        '["/images/projects/act-vertica.jpg", "/images/projects/act-sovereign.jpg", "/images/projects/act-luminance.jpg"]'::jsonb
    )
ON CONFLICT (slug) DO NOTHING;
