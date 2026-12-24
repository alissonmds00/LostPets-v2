CREATE TABLE "aceite" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"conta_id" uuid NOT NULL,
	"versao" date NOT NULL,
	"aceito_em" timestamp with time zone NOT NULL,
	CONSTRAINT "aceite_unico_por_versao" UNIQUE("conta_id","versao")
);
--> statement-breakpoint
ALTER TABLE "aceite" ADD CONSTRAINT "aceite_conta_id_conta_id_fk" FOREIGN KEY ("conta_id") REFERENCES "public"."conta"("id") ON DELETE cascade ON UPDATE no action;