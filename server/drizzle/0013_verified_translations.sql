ALTER TABLE "translation" ADD COLUMN "is_verified" boolean DEFAULT false NOT NULL;--> statement-breakpoint
CREATE INDEX "translation_projectId_isVerified_idx" ON "translation" USING btree ("project_id","is_verified");--> statement-breakpoint
-- The other languages were translated from the old base-language text, so they need another review once it changes.
-- A trigger rather than application code, so every write path (mutators, file import) is covered.
CREATE FUNCTION unverify_translations_of_changed_base() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM language WHERE language.id = NEW.language_id AND language.is_base) THEN
    UPDATE translation
    SET is_verified = false, updated_at = now()
    WHERE translation.key_id = NEW.key_id AND translation.id <> NEW.id AND translation.is_verified;
  END IF;
  RETURN NULL;
END
$$;--> statement-breakpoint
CREATE TRIGGER translation_base_value_changed AFTER UPDATE OF value ON translation
  FOR EACH ROW WHEN (OLD.value IS DISTINCT FROM NEW.value)
  EXECUTE FUNCTION unverify_translations_of_changed_base();
