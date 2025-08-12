DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_roles WHERE rolname = 'app_events'
    ) THEN
        CREATE ROLE app_events LOGIN PASSWORD 'eventspassword';
    END IF;
END
$$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_database WHERE datname = 'events_db'
    ) THEN
        CREATE DATABASE events_db;
    END IF;
END
$$;

GRANT ALL PRIVILEGES ON DATABASE events_db TO app_events;
