CREATE TABLE "tentativa_de_senha" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"conta_id" uuid NOT NULL,
	"momento" timestamp with time zone NOT NULL
);
--> statement-breakpoint
ALTER TABLE "tentativa_de_senha" ADD CONSTRAINT "tentativa_de_senha_conta_id_conta_id_fk" FOREIGN KEY ("conta_id") REFERENCES "public"."conta"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "tentativa_de_senha_conta_idx" ON "tentativa_de_senha" USING btree ("conta_id");