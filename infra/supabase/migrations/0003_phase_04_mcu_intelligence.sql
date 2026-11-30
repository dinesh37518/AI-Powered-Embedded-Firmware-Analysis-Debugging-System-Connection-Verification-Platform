-- SemiconAI Phase 04: Extensible MCU Intelligence Catalog & Candidate Profile Schema
-- Target: Supabase PostgreSQL 15+
-- Prerequisites: Run 0001_phase_02_projects.sql and 0002_phase_03_engineering_files.sql first.
-- Security invariants:
--   1. All 11 trusted global MCU catalog tables allow SELECT ONLY to authenticated users (read-only).
--   2. Ordinary authenticated users cannot INSERT, UPDATE, or DELETE trusted global MCU catalog tables.
--   3. User-provided candidate profiles for unsupported MCUs are strictly isolated via auth.uid() = owner_id.
--   4. Non-destructive idempotent DDL safe for repeated execution.

CREATE TABLE IF NOT EXISTS public.mcu_manufacturers (
  id               TEXT PRIMARY KEY,
  name             TEXT NOT NULL UNIQUE,
  official_website TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.mcu_families (
  id              TEXT PRIMARY KEY,
  manufacturer_id TEXT NOT NULL REFERENCES public.mcu_manufacturers(id) ON DELETE CASCADE,
  name            TEXT NOT NULL,
  architecture    TEXT NOT NULL,
  description     TEXT NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (manufacturer_id, name)
);

CREATE TABLE IF NOT EXISTS public.mcu_devices (
  id                         TEXT PRIMARY KEY,
  family_id                  TEXT NOT NULL REFERENCES public.mcu_families(id) ON DELETE RESTRICT,
  manufacturer_id            TEXT NOT NULL REFERENCES public.mcu_manufacturers(id) ON DELETE RESTRICT,
  part_number                TEXT NOT NULL UNIQUE,
  device_category            TEXT NOT NULL CHECK (device_category IN ('BARE_MCU', 'RF_MODULE_SOC')),
  architecture               TEXT NOT NULL,
  core_type                  TEXT NOT NULL,
  core_count                 INTEGER NOT NULL CHECK (core_count >= 1),
  revision                   TEXT,
  supported_status           TEXT NOT NULL CHECK (supported_status IN (
    'VERIFIED', 'PARTIALLY_VERIFIED', 'SUSPECTED', 'UNKNOWN', 'UNSUPPORTED'
  )),
  profile_version            TEXT NOT NULL,
  cpu_frequency_mhz          INTEGER NOT NULL CHECK (cpu_frequency_mhz > 0),
  flash_kb                   INTEGER CHECK (flash_kb IS NULL OR flash_kb >= 0),
  flash_note                 TEXT,
  sram_kb                    INTEGER CHECK (sram_kb IS NULL OR sram_kb >= 0),
  eeprom_kb                  INTEGER CHECK (eeprom_kb IS NULL OR eeprom_kb >= 0),
  rom_note                   TEXT NOT NULL DEFAULT 'UNKNOWN',
  dma_capabilities           TEXT NOT NULL DEFAULT 'UNKNOWN',
  interrupt_controller       TEXT NOT NULL DEFAULT 'UNKNOWN',
  clock_architecture         TEXT NOT NULL DEFAULT 'UNKNOWN',
  operating_voltage_summary  TEXT NOT NULL,
  temperature_range_c        TEXT,
  special_features           JSONB NOT NULL DEFAULT '[]'::jsonb,
  strapping_pins             JSONB NOT NULL DEFAULT '[]'::jsonb,
  completeness_note          TEXT NOT NULL,
  created_at                 TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at                 TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.mcu_packages (
  id               TEXT PRIMARY KEY,
  device_id        TEXT NOT NULL REFERENCES public.mcu_devices(id) ON DELETE CASCADE,
  package_name     TEXT NOT NULL,
  pin_count        INTEGER NOT NULL CHECK (pin_count > 0),
  geometry_type    TEXT NOT NULL CHECK (geometry_type IN ('LQFP', 'QFN', 'DIP', 'MODULE_SMD', 'WLCSP', 'BGA', 'OTHER')),
  diagram_verified BOOLEAN NOT NULL DEFAULT false,
  package_notes    TEXT NOT NULL,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (device_id, package_name)
);

CREATE TABLE IF NOT EXISTS public.mcu_pins (
  id                   TEXT PRIMARY KEY,
  device_id            TEXT NOT NULL REFERENCES public.mcu_devices(id) ON DELETE CASCADE,
  package_id           TEXT NOT NULL REFERENCES public.mcu_packages(id) ON DELETE CASCADE,
  physical_pin_number  TEXT NOT NULL,
  gpio_name            TEXT NOT NULL,
  port_name            TEXT NOT NULL,
  pin_type             TEXT NOT NULL,
  input_capable        BOOLEAN NOT NULL DEFAULT true,
  output_capable       BOOLEAN NOT NULL DEFAULT true,
  analog_capable       BOOLEAN NOT NULL DEFAULT false,
  adc_channel          TEXT,
  dac_capable          BOOLEAN NOT NULL DEFAULT false,
  dac_channel          TEXT,
  five_volt_tolerant   BOOLEAN,
  max_current_ma       NUMERIC(6,2),
  reset_state          TEXT NOT NULL DEFAULT 'UNKNOWN',
  alternate_functions  JSONB NOT NULL DEFAULT '[]'::jsonb,
  restrictions         TEXT,
  datasheet_ref        TEXT NOT NULL,
  verification_status  TEXT NOT NULL CHECK (verification_status IN ('VERIFIED', 'PARTIALLY_VERIFIED', 'SUSPECTED', 'UNKNOWN')),
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (package_id, physical_pin_number)
);

CREATE TABLE IF NOT EXISTS public.mcu_peripheral_definitions (
  id           TEXT PRIMARY KEY,
  display_name TEXT NOT NULL,
  category     TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS public.mcu_pin_peripheral_mappings (
  id                 TEXT PRIMARY KEY,
  device_id          TEXT NOT NULL REFERENCES public.mcu_devices(id) ON DELETE CASCADE,
  package_id         TEXT NOT NULL REFERENCES public.mcu_packages(id) ON DELETE CASCADE,
  pin_id             TEXT NOT NULL REFERENCES public.mcu_pins(id) ON DELETE CASCADE,
  peripheral_id      TEXT NOT NULL REFERENCES public.mcu_peripheral_definitions(id) ON DELETE RESTRICT,
  instance_name      TEXT NOT NULL,
  signal_name        TEXT NOT NULL,
  alternate_function TEXT,
  direction          TEXT NOT NULL DEFAULT 'BIDIR',
  notes              TEXT,
  datasheet_ref      TEXT NOT NULL,
  UNIQUE (pin_id, peripheral_id, signal_name)
);

CREATE TABLE IF NOT EXISTS public.mcu_electrical_specs (
  id                  TEXT PRIMARY KEY,
  device_id           TEXT NOT NULL REFERENCES public.mcu_devices(id) ON DELETE CASCADE,
  spec_category       TEXT NOT NULL CHECK (spec_category IN (
    'RECOMMENDED_OPERATING', 'ABSOLUTE_MAXIMUM', 'TYPICAL', 'MAXIMUM_RATING'
  )),
  parameter_name      TEXT NOT NULL,
  symbol              TEXT NOT NULL,
  min_value           NUMERIC,
  typical_value       NUMERIC,
  max_value           NUMERIC,
  unit                TEXT NOT NULL,
  conditions          TEXT NOT NULL,
  datasheet_ref       TEXT NOT NULL,
  verification_status TEXT NOT NULL CHECK (verification_status IN ('VERIFIED', 'PARTIALLY_VERIFIED', 'SUSPECTED', 'UNKNOWN'))
);

CREATE TABLE IF NOT EXISTS public.mcu_datasheet_sources (
  id                  TEXT PRIMARY KEY,
  device_id           TEXT NOT NULL REFERENCES public.mcu_devices(id) ON DELETE CASCADE,
  manufacturer        TEXT NOT NULL,
  document_title      TEXT NOT NULL,
  document_id         TEXT NOT NULL,
  document_revision   TEXT NOT NULL,
  official_url        TEXT,
  page_number         TEXT,
  section_ref         TEXT NOT NULL,
  supported_scope     TEXT NOT NULL,
  verification_status TEXT NOT NULL CHECK (verification_status IN ('VERIFIED', 'PARTIALLY_VERIFIED', 'SUSPECTED', 'UNKNOWN')),
  last_reviewed_date  DATE NOT NULL
);

CREATE TABLE IF NOT EXISTS public.mcu_profile_validation_results (
  id              TEXT PRIMARY KEY,
  device_id       TEXT NOT NULL REFERENCES public.mcu_devices(id) ON DELETE CASCADE,
  profile_version TEXT NOT NULL,
  overall_status  TEXT NOT NULL CHECK (overall_status IN (
    'VERIFIED', 'PARTIALLY_VERIFIED', 'SUSPECTED', 'UNKNOWN', 'UNSUPPORTED'
  )),
  checks_total    INTEGER NOT NULL CHECK (checks_total >= 0),
  checks_passed   INTEGER NOT NULL CHECK (checks_passed >= 0),
  warnings_count  INTEGER NOT NULL CHECK (warnings_count >= 0),
  errors_count    INTEGER NOT NULL CHECK (errors_count >= 0),
  report_json     JSONB NOT NULL,
  validated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.mcu_profile_versions (
  id                TEXT PRIMARY KEY,
  device_id         TEXT NOT NULL REFERENCES public.mcu_devices(id) ON DELETE CASCADE,
  version_tag       TEXT NOT NULL,
  changelog         TEXT NOT NULL,
  validation_status TEXT NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (device_id, version_tag)
);

-- Indexes for fast FK joins & search
CREATE INDEX IF NOT EXISTS idx_mcu_families_mfr ON public.mcu_families (manufacturer_id);
CREATE INDEX IF NOT EXISTS idx_mcu_devices_family ON public.mcu_devices (family_id);
CREATE INDEX IF NOT EXISTS idx_mcu_devices_mfr ON public.mcu_devices (manufacturer_id);
CREATE INDEX IF NOT EXISTS idx_mcu_packages_device ON public.mcu_packages (device_id);
CREATE INDEX IF NOT EXISTS idx_mcu_pins_device_pkg ON public.mcu_pins (device_id, package_id);
CREATE INDEX IF NOT EXISTS idx_mcu_pins_gpio ON public.mcu_pins (device_id, gpio_name);
CREATE INDEX IF NOT EXISTS idx_mcu_mappings_device ON public.mcu_pin_peripheral_mappings (device_id, package_id, peripheral_id);
CREATE INDEX IF NOT EXISTS idx_mcu_mappings_package ON public.mcu_pin_peripheral_mappings (package_id);
CREATE INDEX IF NOT EXISTS idx_mcu_mappings_periph ON public.mcu_pin_peripheral_mappings (peripheral_id);
CREATE INDEX IF NOT EXISTS idx_mcu_mappings_pin ON public.mcu_pin_peripheral_mappings (pin_id);
CREATE INDEX IF NOT EXISTS idx_mcu_elec_device ON public.mcu_electrical_specs (device_id, spec_category);
CREATE INDEX IF NOT EXISTS idx_mcu_sources_device ON public.mcu_datasheet_sources (device_id);
CREATE INDEX IF NOT EXISTS idx_mcu_validation_device ON public.mcu_profile_validation_results (device_id, validated_at DESC);

-- User-isolated Candidate MCU Profiles (Unsupported MCU onboarding workflow)
CREATE TABLE IF NOT EXISTS public.user_candidate_mcu_profiles (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id              UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  project_id            UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  requested_part_number TEXT NOT NULL CHECK (char_length(trim(requested_part_number)) BETWEEN 2 AND 120),
  manufacturer          TEXT,
  candidate_status      TEXT NOT NULL DEFAULT 'UNVERIFIED' CHECK (candidate_status IN (
    'UNVERIFIED', 'USER_CONFIRMED', 'NEEDS_REVIEW', 'UNSUPPORTED'
  )),
  source_filename       TEXT,
  extracted_specs       JSONB NOT NULL DEFAULT '[]'::jsonb,
  validation_report     JSONB,
  user_notes            TEXT,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_user_candidate_mcu_owner ON public.user_candidate_mcu_profiles (owner_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_user_candidate_mcu_project ON public.user_candidate_mcu_profiles (project_id);

CREATE OR REPLACE FUNCTION public.handle_candidate_mcu_before_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF NEW.id IS DISTINCT FROM OLD.id THEN
    RAISE EXCEPTION 'Candidate profile ID is immutable.';
  END IF;
  IF NEW.owner_id IS DISTINCT FROM OLD.owner_id THEN
    RAISE EXCEPTION 'Candidate profile ownership cannot be reassigned.';
  END IF;
  NEW.updated_at := pg_catalog.now();
  RETURN NEW;
END;
$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgname = 'trg_user_candidate_mcu_before_update'
      AND tgrelid = 'public.user_candidate_mcu_profiles'::regclass
  ) THEN
    CREATE TRIGGER trg_user_candidate_mcu_before_update
      BEFORE UPDATE ON public.user_candidate_mcu_profiles
      FOR EACH ROW
      EXECUTE FUNCTION public.handle_candidate_mcu_before_update();
  END IF;
END $$;

-- Read-only RLS on trusted global MCU catalog tables
DO $$
DECLARE
  tbl TEXT;
  pol TEXT;
  catalog_tables TEXT[] := ARRAY[
    'mcu_manufacturers',
    'mcu_families',
    'mcu_devices',
    'mcu_packages',
    'mcu_pins',
    'mcu_peripheral_definitions',
    'mcu_pin_peripheral_mappings',
    'mcu_electrical_specs',
    'mcu_datasheet_sources',
    'mcu_profile_validation_results',
    'mcu_profile_versions'
  ];
BEGIN
  FOREACH tbl IN ARRAY catalog_tables LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', tbl);
    EXECUTE format('ALTER TABLE public.%I FORCE ROW LEVEL SECURITY', tbl);
    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM PUBLIC', tbl);
    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM anon', tbl);
    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM authenticated', tbl);
    EXECUTE format('GRANT SELECT ON TABLE public.%I TO authenticated', tbl);
    pol := tbl || '_select_authenticated';
    IF NOT EXISTS (
      SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = tbl AND policyname = pol
    ) THEN
      EXECUTE format(
        'CREATE POLICY %I ON public.%I FOR SELECT TO authenticated USING (true)',
        pol,
        tbl
      );
    END IF;
  END LOOP;
END $$;

-- Strict Owner RLS on user_candidate_mcu_profiles
ALTER TABLE public.user_candidate_mcu_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_candidate_mcu_profiles FORCE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.user_candidate_mcu_profiles FROM PUBLIC;
REVOKE ALL ON TABLE public.user_candidate_mcu_profiles FROM anon;
REVOKE ALL ON TABLE public.user_candidate_mcu_profiles FROM authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.user_candidate_mcu_profiles TO authenticated;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='user_candidate_mcu_profiles' AND policyname='candidate_mcu_select_own') THEN
    CREATE POLICY "candidate_mcu_select_own"
      ON public.user_candidate_mcu_profiles FOR SELECT TO authenticated
      USING ((SELECT auth.uid()) = owner_id);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='user_candidate_mcu_profiles' AND policyname='candidate_mcu_insert_own') THEN
    CREATE POLICY "candidate_mcu_insert_own"
      ON public.user_candidate_mcu_profiles FOR INSERT TO authenticated
      WITH CHECK (
        (SELECT auth.uid()) = owner_id
        AND (
          project_id IS NULL
          OR EXISTS (
            SELECT 1 FROM public.projects p
            WHERE p.id = project_id AND p.owner_id = (SELECT auth.uid())
          )
        )
      );
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='user_candidate_mcu_profiles' AND policyname='candidate_mcu_update_own') THEN
    CREATE POLICY "candidate_mcu_update_own"
      ON public.user_candidate_mcu_profiles FOR UPDATE TO authenticated
      USING ((SELECT auth.uid()) = owner_id)
      WITH CHECK (
        (SELECT auth.uid()) = owner_id
        AND (
          project_id IS NULL
          OR EXISTS (
            SELECT 1 FROM public.projects p
            WHERE p.id = project_id AND p.owner_id = (SELECT auth.uid())
          )
        )
      );
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='user_candidate_mcu_profiles' AND policyname='candidate_mcu_delete_own') THEN
    CREATE POLICY "candidate_mcu_delete_own"
      ON public.user_candidate_mcu_profiles FOR DELETE TO authenticated
      USING ((SELECT auth.uid()) = owner_id);
  END IF;
END $$;
