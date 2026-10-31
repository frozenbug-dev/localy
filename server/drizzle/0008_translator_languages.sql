CREATE TABLE "project_member_language" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"organization_id" uuid NOT NULL,
	"project_id" uuid NOT NULL,
	"project_member_id" uuid NOT NULL,
	"language_id" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "project_member_language" ADD CONSTRAINT "project_member_language_organization_id_organization_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organization"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "project_member_language" ADD CONSTRAINT "project_member_language_project_id_project_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."project"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "project_member_language" ADD CONSTRAINT "project_member_language_project_member_id_project_member_id_fk" FOREIGN KEY ("project_member_id") REFERENCES "public"."project_member"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "project_member_language" ADD CONSTRAINT "project_member_language_language_id_language_id_fk" FOREIGN KEY ("language_id") REFERENCES "public"."language"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "projectMemberLanguage_projectMemberId_languageId_idx" ON "project_member_language" USING btree ("project_member_id","language_id");--> statement-breakpoint
CREATE INDEX "projectMemberLanguage_languageId_idx" ON "project_member_language" USING btree ("language_id");