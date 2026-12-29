CREATE TABLE "consulta_de_cep" (
	"conta_id" uuid NOT NULL,
	"momento" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE INDEX "consulta_de_cep_conta_idx" ON "consulta_de_cep" USING btree ("conta_id","momento");