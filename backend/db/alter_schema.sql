-- Alter script to add missing columns for provider-specific features

-- Add provider_id and is_global to services table
ALTER TABLE services 
ADD COLUMN IF NOT EXISTS provider_id INTEGER REFERENCES provider(id) ON DELETE CASCADE,
ADD COLUMN IF NOT EXISTS is_global SMALLINT NOT NULL DEFAULT 1;

-- Add provider_id to price_list table
ALTER TABLE price_list 
ADD COLUMN IF NOT EXISTS provider_id INTEGER REFERENCES provider(id) ON DELETE CASCADE;

-- Update existing price_list records to have a default provider if needed
-- (This is a one-time fix for existing data)
DO $$
BEGIN
    -- If there are existing prices without provider_id, assign them to the first provider
    IF EXISTS (SELECT 1 FROM price_list WHERE provider_id IS NULL) THEN
        UPDATE price_list 
        SET provider_id = (SELECT id FROM provider ORDER BY id LIMIT 1)
        WHERE provider_id IS NULL;
    END IF;
END $$;

-- Make provider_id NOT NULL after populating (optional - remove if you want nullable)
-- ALTER TABLE price_list ALTER COLUMN provider_id SET NOT NULL;

-- Drop old unique constraint if exists and create new one
ALTER TABLE price_list 
DROP CONSTRAINT IF EXISTS price_list_service_id_vehicle_id_key;

ALTER TABLE price_list 
DROP CONSTRAINT IF EXISTS price_list_provider_id_service_id_vehicle_id_key;

ALTER TABLE price_list 
ADD CONSTRAINT price_list_provider_id_service_id_vehicle_id_key 
UNIQUE (provider_id, service_id, vehicle_id);

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_services_provider_id ON services(provider_id);
CREATE INDEX IF NOT EXISTS idx_services_is_global ON services(is_global);
CREATE INDEX IF NOT EXISTS idx_price_list_provider_id ON price_list(provider_id);

-- Verify changes
SELECT 'Services table columns:' as info;
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'services' 
ORDER BY ordinal_position;

SELECT 'Price_list table columns:' as info;
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'price_list' 
ORDER BY ordinal_position;
