-- Translation progress now comes from Zero count aggregates (translated and verified, per project), so the counter and
-- the triggers that kept it in sync go. project.key_count stays: the translations grid sizes its list with it.
DROP TRIGGER translation_inserted ON translation;--> statement-breakpoint
DROP TRIGGER translation_deleted ON translation;--> statement-breakpoint
DROP TRIGGER translation_updated ON translation;--> statement-breakpoint
DROP FUNCTION adjust_project_translation_count();--> statement-breakpoint
DROP FUNCTION adjust_project_translation_count_on_update();--> statement-breakpoint
ALTER TABLE "project" DROP COLUMN "translation_count";
