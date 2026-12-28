ALTER TABLE "anuncio" ADD COLUMN "origem_do_ponto" text DEFAULT 'aparelho' NOT NULL;--> statement-breakpoint
-- O padrão só serve aos anúncios que já existiam (CA-60): daqui em diante, quem grava diz a origem.
ALTER TABLE "anuncio" ALTER COLUMN "origem_do_ponto" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "anuncio" ADD CONSTRAINT "anuncio_origem_do_ponto_valida" CHECK ("anuncio"."origem_do_ponto" in ('aparelho', 'cep', 'cidade'));