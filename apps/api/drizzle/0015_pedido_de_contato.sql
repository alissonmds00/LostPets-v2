CREATE TABLE "pedido_de_contato" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"anuncio_id" uuid NOT NULL,
	"conta_id" uuid,
	"pedido_em" timestamp with time zone NOT NULL,
	CONSTRAINT "pedido_de_contato_unico" UNIQUE("conta_id","anuncio_id")
);
--> statement-breakpoint
ALTER TABLE "registro_de_auditoria" DROP CONSTRAINT "registro_de_auditoria_acao_valida";--> statement-breakpoint
ALTER TABLE "pedido_de_contato" ADD CONSTRAINT "pedido_de_contato_anuncio_id_anuncio_id_fk" FOREIGN KEY ("anuncio_id") REFERENCES "public"."anuncio"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pedido_de_contato" ADD CONSTRAINT "pedido_de_contato_conta_id_conta_id_fk" FOREIGN KEY ("conta_id") REFERENCES "public"."conta"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "pedido_de_contato_conta_idx" ON "pedido_de_contato" USING btree ("conta_id","pedido_em");--> statement-breakpoint
CREATE INDEX "pedido_de_contato_anuncio_idx" ON "pedido_de_contato" USING btree ("anuncio_id","pedido_em" DESC NULLS FIRST,"id" DESC NULLS FIRST);--> statement-breakpoint
ALTER TABLE "registro_de_auditoria" ADD CONSTRAINT "registro_de_auditoria_acao_valida" CHECK ("registro_de_auditoria"."acao" in ('login', 'falha_de_login', 'aceite', 'recusa', 'senha_definida', 'senha_trocada', 'nome_alterado', 'saida_de_todos_os_aparelhos', 'anuncio_publicado', 'anuncio_editado', 'anuncio_encerrado', 'contato_pedido'));