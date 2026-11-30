-- SemiconAI Phase 04: Privilege & FK Index Hardening (Non-destructive)
-- Ensures authenticated users only hold SELECT on trusted global catalog tables,
-- anon has zero access to Phase 04 catalog or user candidate tables, and FK columns are indexed.

CREATE INDEX IF NOT EXISTS idx_mcu_mappings_package ON public.mcu_pin_peripheral_mappings (package_id);
CREATE INDEX IF NOT EXISTS idx_mcu_mappings_periph ON public.mcu_pin_peripheral_mappings (peripheral_id);

DO $$
DECLARE
  tbl TEXT;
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
    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM PUBLIC', tbl);
    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM anon', tbl);
    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM authenticated', tbl);
    EXECUTE format('GRANT SELECT ON TABLE public.%I TO authenticated', tbl);
  END LOOP;
END $$;

REVOKE ALL ON TABLE public.user_candidate_mcu_profiles FROM PUBLIC;
REVOKE ALL ON TABLE public.user_candidate_mcu_profiles FROM anon;
REVOKE ALL ON TABLE public.user_candidate_mcu_profiles FROM authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.user_candidate_mcu_profiles TO authenticated;
