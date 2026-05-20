from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('reports', '0003_report_attached_image'),
    ]

    operations = [
        # Use raw SQL to make this idempotent
        migrations.RunSQL(
            sql="""
                -- Make reporter optional
                ALTER TABLE reports_report ALTER COLUMN reporter DROP NOT NULL;
                
                -- Make contact consistent (already nullable, just ensure it)
                ALTER TABLE reports_report ALTER COLUMN contact DROP NOT NULL;
                
                -- Make location optional
                ALTER TABLE reports_report ALTER COLUMN location DROP NOT NULL;
                
                -- Change timestamp to varchar if it's not already
                DO $$
                BEGIN
                    IF EXISTS (
                        SELECT 1 FROM information_schema.columns 
                        WHERE table_name = 'reports_report' 
                        AND column_name = 'timestamp' 
                        AND data_type != 'character varying'
                    ) THEN
                        ALTER TABLE reports_report ALTER COLUMN timestamp TYPE VARCHAR(64);
                    END IF;
                END $$;
                
                -- Add pinpoint fields if they don't exist
                ALTER TABLE reports_report 
                    ADD COLUMN IF NOT EXISTS latitude DOUBLE PRECISION,
                    ADD COLUMN IF NOT EXISTS longitude DOUBLE PRECISION,
                    ADD COLUMN IF NOT EXISTS pinpoint_address TEXT;
            """,
            reverse_sql=migrations.RunSQL.noop,
        ),
    ]
