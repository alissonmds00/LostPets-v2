CREATE TABLE "centro_da_cidade" (
	"uf" text NOT NULL,
	"cidade" text NOT NULL,
	"ponto" geometry(point, 4326) NOT NULL,
	CONSTRAINT "centro_da_cidade_uf_cidade_pk" PRIMARY KEY("uf","cidade")
);
--> statement-breakpoint
CREATE TABLE "cep" (
	"cep" text PRIMARY KEY NOT NULL,
	"uf" text NOT NULL,
	"cidade" text NOT NULL,
	"ponto" geometry(point, 4326) NOT NULL
);
--> statement-breakpoint
CREATE INDEX "cep_ponto_idx" ON "cep" USING gist ("ponto");