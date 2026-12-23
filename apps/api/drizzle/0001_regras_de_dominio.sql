DROP INDEX "anuncio_foto_ordem_idx";--> statement-breakpoint
ALTER TABLE "anuncio" ALTER COLUMN "tipo" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "anuncio" ALTER COLUMN "estado" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "anuncio" ALTER COLUMN "titulo" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "anuncio" ALTER COLUMN "descricao" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "anuncio" ALTER COLUMN "especie" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "anuncio" ALTER COLUMN "bairro" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "anuncio" ALTER COLUMN "cidade" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "anuncio" ALTER COLUMN "uf" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "anuncio" ALTER COLUMN "localizacao_aproximada" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "anuncio" ALTER COLUMN "publicado_em" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "anuncio_contato" ALTER COLUMN "nome" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "anuncio_contato" ALTER COLUMN "whatsapp" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "anuncio_foto" ALTER COLUMN "ordem" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "anuncio_foto" ALTER COLUMN "chave" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "anuncio_contato" ADD CONSTRAINT "anuncio_contato_anuncio_unico" UNIQUE("anuncio_id");--> statement-breakpoint
ALTER TABLE "anuncio_foto" ADD CONSTRAINT "anuncio_foto_ordem_unica" UNIQUE("anuncio_id","ordem");--> statement-breakpoint
ALTER TABLE "anuncio" ADD CONSTRAINT "anuncio_tipo_valido" CHECK ("anuncio"."tipo" in ('perdido', 'encontrado', 'doacao'));--> statement-breakpoint
ALTER TABLE "anuncio" ADD CONSTRAINT "anuncio_estado_valido" CHECK ("anuncio"."estado" in ('em_analise', 'ativo', 'encerrado', 'expirado', 'suspenso'));--> statement-breakpoint
ALTER TABLE "anuncio" ADD CONSTRAINT "anuncio_especie_valida" CHECK ("anuncio"."especie" in ('cachorro', 'gato', 'outro'));--> statement-breakpoint
ALTER TABLE "anuncio" ADD CONSTRAINT "anuncio_sexo_valido" CHECK ("anuncio"."sexo" in ('macho', 'femea'));--> statement-breakpoint
ALTER TABLE "anuncio" ADD CONSTRAINT "anuncio_porte_valido" CHECK ("anuncio"."porte" in ('pequeno', 'medio', 'grande'));--> statement-breakpoint
ALTER TABLE "anuncio" ADD CONSTRAINT "anuncio_titulo_tamanho" CHECK (char_length("anuncio"."titulo") <= 80);--> statement-breakpoint
ALTER TABLE "anuncio" ADD CONSTRAINT "anuncio_descricao_tamanho" CHECK (char_length("anuncio"."descricao") <= 1000);--> statement-breakpoint
ALTER TABLE "anuncio" ADD CONSTRAINT "anuncio_ponto_de_referencia_tamanho" CHECK (char_length("anuncio"."ponto_de_referencia") <= 120);--> statement-breakpoint
ALTER TABLE "anuncio" ADD CONSTRAINT "anuncio_data_do_ocorrido_conforme_tipo" CHECK (("anuncio"."tipo" = 'doacao') = ("anuncio"."data_do_ocorrido" is null));--> statement-breakpoint
ALTER TABLE "anuncio" ADD CONSTRAINT "anuncio_data_do_ocorrido_ate_a_publicacao" CHECK ("anuncio"."data_do_ocorrido" <= ("anuncio"."publicado_em" at time zone 'America/Sao_Paulo')::date);--> statement-breakpoint
ALTER TABLE "anuncio_foto" ADD CONSTRAINT "anuncio_foto_ordem_valida" CHECK ("anuncio_foto"."ordem" between 1 and 5);