ALTER TABLE "project" ADD COLUMN "owner_member_id" uuid;--> statement-breakpoint
ALTER TABLE "project" ADD COLUMN "key_count" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "project" ADD COLUMN "translation_count" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "project" ADD CONSTRAINT "project_owner_member_id_member_id_fk" FOREIGN KEY ("owner_member_id") REFERENCES "public"."member"("id") ON DELETE set null ON UPDATE no action;