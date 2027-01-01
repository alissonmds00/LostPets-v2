ALTER TABLE "registro_de_auditoria" DROP CONSTRAINT "registro_de_auditoria_acao_valida";--> statement-breakpoint
ALTER TABLE "anuncio" ADD COLUMN "em_analise_desde" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "anuncio_foto" ADD COLUMN "verificacao" text DEFAULT 'aprovada' NOT NULL;--> statement-breakpoint
-- As fotos que já existiam contam como verificadas (CA-109); daqui em diante, toda foto nasce pendente.
ALTER TABLE "anuncio_foto" ALTER COLUMN "verificacao" SET DEFAULT 'pendente';--> statement-breakpoint
ALTER TABLE "anuncio_foto" ADD CONSTRAINT "anuncio_foto_verificacao_valida" CHECK ("anuncio_foto"."verificacao" in ('pendente', 'aprovada', 'coberta', 'retida'));--> statement-breakpoint
ALTER TABLE "registro_de_auditoria" ADD CONSTRAINT "registro_de_auditoria_acao_valida" CHECK ("registro_de_auditoria"."acao" in ('login', 'falha_de_login', 'aceite', 'recusa', 'senha_definida', 'senha_trocada', 'nome_alterado', 'saida_de_todos_os_aparelhos', 'anuncio_publicado', 'anuncio_editado', 'anuncio_encerrado', 'contato_pedido', 'anuncio_liberado', 'anuncio_suspenso'));