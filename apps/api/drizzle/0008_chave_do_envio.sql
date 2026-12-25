ALTER TABLE "anuncio" ADD COLUMN "chave_do_envio" uuid;--> statement-breakpoint
ALTER TABLE "anuncio" ADD CONSTRAINT "anuncio_chave_do_envio_unica" UNIQUE("conta_id","chave_do_envio");