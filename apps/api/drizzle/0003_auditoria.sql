CREATE TABLE "registro_de_auditoria" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"conta_id" uuid,
	"acao" text NOT NULL,
	"momento" timestamp with time zone NOT NULL,
	"resultado" text NOT NULL,
	"codigo_da_requisicao" uuid NOT NULL,
	CONSTRAINT "registro_de_auditoria_acao_valida" CHECK ("registro_de_auditoria"."acao" in ('login', 'falha_de_login', 'aceite', 'recusa', 'senha_definida', 'senha_trocada', 'nome_alterado', 'saida_de_todos_os_aparelhos')),
	CONSTRAINT "registro_de_auditoria_resultado_valido" CHECK ("registro_de_auditoria"."resultado" in ('sucesso', 'falha'))
);
--> statement-breakpoint
CREATE FUNCTION "proteger_registro_de_auditoria"() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
	IF TG_OP = 'DELETE' AND OLD.momento < now() - interval '6 months' THEN
		RETURN OLD;
	END IF;
	RAISE EXCEPTION 'registro de auditoria: % recusado', TG_OP;
END;
$$;--> statement-breakpoint
CREATE TRIGGER "registro_de_auditoria_imutavel" BEFORE UPDATE OR DELETE ON "registro_de_auditoria" FOR EACH ROW EXECUTE FUNCTION "proteger_registro_de_auditoria"();--> statement-breakpoint
CREATE TRIGGER "registro_de_auditoria_sem_esvaziar" BEFORE TRUNCATE ON "registro_de_auditoria" FOR EACH STATEMENT EXECUTE FUNCTION "proteger_registro_de_auditoria"();
