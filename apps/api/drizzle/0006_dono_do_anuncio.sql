ALTER TABLE "anuncio" ADD COLUMN "conta_id" uuid;--> statement-breakpoint
ALTER TABLE "anuncio" ADD CONSTRAINT "anuncio_conta_id_conta_id_fk" FOREIGN KEY ("conta_id") REFERENCES "public"."conta"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "anuncio_conta_idx" ON "anuncio" USING btree ("conta_id","publicado_em");--> statement-breakpoint
-- Escrito à mão: os anúncios que já existem são os exemplos, e passam à conta fictícia antes de o dono ser exigido.
-- Os mesmos valores de `src/seed/conta-dos-exemplos.ts`. Sem credencial: ninguém entra com ela.
INSERT INTO "conta" ("id", "nome", "email", "email_verificado", "criada_em", "atualizada_em")
VALUES ('019b4d00-0000-7000-8000-00000000c0a0', 'Anúncios de exemplo', 'exemplos@lost-pets.invalid', false, now(), now());--> statement-breakpoint
UPDATE "anuncio" SET "conta_id" = '019b4d00-0000-7000-8000-00000000c0a0';--> statement-breakpoint
ALTER TABLE "anuncio" ADD CONSTRAINT "anuncio_dono_obrigatorio" CHECK ("anuncio"."conta_id" is not null or "anuncio"."estado" not in ('ativo', 'em_analise'));