-- Keeps project.key_count / project.translation_count in sync with their tables, whoever writes them
-- (Zero mutators, seed scripts, cascading deletes). Statement-level triggers with transition tables
-- update each affected project once per statement instead of once per row.
CREATE FUNCTION adjust_project_key_count() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  UPDATE project
  SET key_count = project.key_count + changes.delta
  FROM (
    SELECT project_id, count(*)::int * (CASE WHEN TG_OP = 'INSERT' THEN 1 ELSE -1 END) AS delta
    FROM changed_rows
    GROUP BY project_id
  ) AS changes
  WHERE project.id = changes.project_id;
  RETURN NULL;
END
$$;--> statement-breakpoint
CREATE FUNCTION adjust_project_translation_count() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  UPDATE project
  SET translation_count = project.translation_count + changes.delta
  FROM (
    SELECT project_id, count(*)::int * (CASE WHEN TG_OP = 'INSERT' THEN 1 ELSE -1 END) AS delta
    FROM changed_rows
    GROUP BY project_id
  ) AS changes
  WHERE project.id = changes.project_id;
  RETURN NULL;
END
$$;--> statement-breakpoint
CREATE TRIGGER translation_key_inserted AFTER INSERT ON translation_key
  REFERENCING NEW TABLE AS changed_rows FOR EACH STATEMENT EXECUTE FUNCTION adjust_project_key_count();--> statement-breakpoint
CREATE TRIGGER translation_key_deleted AFTER DELETE ON translation_key
  REFERENCING OLD TABLE AS changed_rows FOR EACH STATEMENT EXECUTE FUNCTION adjust_project_key_count();--> statement-breakpoint
CREATE TRIGGER translation_inserted AFTER INSERT ON translation
  REFERENCING NEW TABLE AS changed_rows FOR EACH STATEMENT EXECUTE FUNCTION adjust_project_translation_count();--> statement-breakpoint
CREATE TRIGGER translation_deleted AFTER DELETE ON translation
  REFERENCING OLD TABLE AS changed_rows FOR EACH STATEMENT EXECUTE FUNCTION adjust_project_translation_count();--> statement-breakpoint
UPDATE project SET
  key_count = (SELECT count(*) FROM translation_key WHERE translation_key.project_id = project.id),
  translation_count = (SELECT count(*) FROM translation WHERE translation.project_id = project.id);--> statement-breakpoint
-- Existing projects get their earliest maintainer as owner.
UPDATE project SET owner_member_id = (
  SELECT member.id
  FROM project_member
  JOIN member ON member.user_id = project_member.user_id AND member.organization_id = project.organization_id
  WHERE project_member.project_id = project.id AND project_member.role = 'maintainer'
  ORDER BY project_member.created_at
  LIMIT 1
)
WHERE owner_member_id IS NULL;
