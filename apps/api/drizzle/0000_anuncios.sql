CREATE EXTENSION IF NOT EXISTS postgis;
--> statement-breakpoint
CREATE TABLE "anuncio" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"tipo" text,
	"estado" text,
	"titulo" text,
	"descricao" text,
	"especie" text,
	"nome" text,
	"sexo" text,
	"porte" text,
	"cor" text,
	"ponto_de_referencia" text,
	"bairro" text,
	"cidade" text,
	"uf" text,
	"localizacao_aproximada" geometry(point, 4326),
	"data_do_ocorrido" date,
	"publicado_em" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "anuncio_contato" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"anuncio_id" uuid NOT NULL,
	"nome" text,
	"whatsapp" text
);
--> statement-breakpoint
CREATE TABLE "anuncio_foto" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"anuncio_id" uuid NOT NULL,
	"ordem" smallint,
	"chave" text
);
--> statement-breakpoint
ALTER TABLE "anuncio_contato" ADD CONSTRAINT "anuncio_contato_anuncio_id_anuncio_id_fk" FOREIGN KEY ("anuncio_id") REFERENCES "public"."anuncio"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "anuncio_foto" ADD CONSTRAINT "anuncio_foto_anuncio_id_anuncio_id_fk" FOREIGN KEY ("anuncio_id") REFERENCES "public"."anuncio"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "anuncio_lista_idx" ON "anuncio" USING btree ("publicado_em" DESC NULLS FIRST,"id" DESC NULLS FIRST) WHERE "anuncio"."estado" = 'ativo';--> statement-breakpoint
CREATE INDEX "anuncio_lista_por_tipo_idx" ON "anuncio" USING btree ("tipo","publicado_em" DESC NULLS FIRST,"id" DESC NULLS FIRST) WHERE "anuncio"."estado" = 'ativo';--> statement-breakpoint
CREATE INDEX "anuncio_foto_ordem_idx" ON "anuncio_foto" USING btree ("anuncio_id","ordem");