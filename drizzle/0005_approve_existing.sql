-- One-time: approve and activate everyone who signed up before this release.
-- (New sign-ups after this still start as pending and are approved in /admin.)
UPDATE "impexsphere"."suppliers" SET "status" = 'approved', "updated_at" = now() WHERE "status" <> 'approved';--> statement-breakpoint
UPDATE "impexsphere"."users" SET "disabled" = false, "updated_at" = now() WHERE "disabled" = true;--> statement-breakpoint
UPDATE "impexsphere"."users" SET "email_verified_at" = now() WHERE "email_verified_at" IS NULL;
