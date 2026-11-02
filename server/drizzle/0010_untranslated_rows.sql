-- Untranslated pairs become rows with a null value: every key gets a translation row per language of its project.
-- Missing translations can then be queried positively (`value IS NULL`), which Zero supports, unlike `NOT EXISTS`.
ALTER TABLE "translation" ALTER COLUMN "value" DROP NOT NULL;--> statement-breakpoint
CREATE FUNCTION create_untranslated_rows_for_new_keys() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO translation (organization_id, project_id, key_id, language_id)
  SELECT new_keys.organization_id, new_keys.project_id, new_keys.id, language.id
  FROM new_keys
  JOIN language ON language.project_id = new_keys.project_id
  ON CONFLICT (key_id, language_id) DO NOTHING;
  RETURN NULL;
END
$$;--> statement-breakpoint
CREATE FUNCTION create_untranslated_rows_for_new_languages() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO translation (organization_id, project_id, key_id, language_id)
  SELECT translation_key.organization_id, translation_key.project_id, translation_key.id, new_languages.id
  FROM new_languages
  JOIN translation_key ON translation_key.project_id = new_languages.project_id
  ON CONFLICT (key_id, language_id) DO NOTHING;
  RETURN NULL;
END
$$;--> statement-breakpoint
CREATE TRIGGER translation_key_creates_untranslated_rows AFTER INSERT ON translation_key
  REFERENCING NEW TABLE AS new_keys FOR EACH STATEMENT EXECUTE FUNCTION create_untranslated_rows_for_new_keys();--> statement-breakpoint
CREATE TRIGGER language_creates_untranslated_rows AFTER INSERT ON language
  REFERENCING NEW TABLE AS new_languages FOR EACH STATEMENT EXECUTE FUNCTION create_untranslated_rows_for_new_languages();--> statement-breakpoint
-- project.translation_count now counts translated rows only (non-null values), including null <-> value updates.
CREATE OR REPLACE FUNCTION adjust_project_translation_count() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  UPDATE project
  SET translation_count = project.translation_count + changes.delta
  FROM (
    SELECT project_id, count(*)::int * (CASE WHEN TG_OP = 'INSERT' THEN 1 ELSE -1 END) AS delta
    FROM changed_rows
    WHERE value IS NOT NULL
    GROUP BY project_id
  ) AS changes
  WHERE project.id = changes.project_id;
  RETURN NULL;
END
$$;--> statement-breakpoint
CREATE FUNCTION adjust_project_translation_count_on_update() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  UPDATE project
  SET translation_count = project.translation_count + changes.delta
  FROM (
    SELECT project_id, sum(delta)::int AS delta
    FROM (
      SELECT project_id, 1 AS delta FROM new_rows WHERE value IS NOT NULL
      UNION ALL
      SELECT project_id, -1 AS delta FROM old_rows WHERE value IS NOT NULL
    ) AS row_changes
    GROUP BY project_id
  ) AS changes
  WHERE project.id = changes.project_id AND changes.delta <> 0;
  RETURN NULL;
END
$$;--> statement-breakpoint
CREATE TRIGGER translation_updated AFTER UPDATE ON translation
  REFERENCING OLD TABLE AS old_rows NEW TABLE AS new_rows
  FOR EACH STATEMENT EXECUTE FUNCTION adjust_project_translation_count_on_update();--> statement-breakpoint
INSERT INTO translation (organization_id, project_id, key_id, language_id)
SELECT translation_key.organization_id, translation_key.project_id, translation_key.id, language.id
FROM translation_key
JOIN language ON language.project_id = translation_key.project_id
ON CONFLICT (key_id, language_id) DO NOTHING;--> statement-breakpoint
UPDATE project SET translation_count = (
  SELECT count(*) FROM translation WHERE translation.project_id = project.id AND translation.value IS NOT NULL
);
