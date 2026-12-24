CREATE TABLE "conta" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"nome" text NOT NULL,
	"email" text NOT NULL,
	"email_verificado" boolean NOT NULL,
	"papel" text DEFAULT 'usuario' NOT NULL,
	"criada_em" timestamp with time zone NOT NULL,
	"atualizada_em" timestamp with time zone NOT NULL,
	CONSTRAINT "conta_email_unico" UNIQUE("email"),
	CONSTRAINT "conta_email_em_minusculas" CHECK ("conta"."email" = lower("conta"."email")),
	CONSTRAINT "conta_papel_valido" CHECK ("conta"."papel" in ('usuario', 'administrador'))
);
--> statement-breakpoint
CREATE TABLE "credencial" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"conta_id" uuid NOT NULL,
	"provedor" text NOT NULL,
	"identificador" text NOT NULL,
	"hash_da_senha" text,
	"criada_em" timestamp with time zone NOT NULL,
	"atualizada_em" timestamp with time zone NOT NULL,
	CONSTRAINT "credencial_identificador_unico" UNIQUE("provedor","identificador")
);
--> statement-breakpoint
CREATE TABLE "sessao" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7() NOT NULL,
	"conta_id" uuid NOT NULL,
	"chave" text NOT NULL,
	"meio" text NOT NULL,
	"entrou_em" timestamp with time zone NOT NULL,
	"valida_ate" timestamp with time zone NOT NULL,
	"atualizada_em" timestamp with time zone NOT NULL,
	CONSTRAINT "sessao_chave_unica" UNIQUE("chave"),
	CONSTRAINT "sessao_meio_valido" CHECK ("sessao"."meio" in ('google', 'senha'))
);
--> statement-breakpoint
ALTER TABLE "credencial" ADD CONSTRAINT "credencial_conta_id_conta_id_fk" FOREIGN KEY ("conta_id") REFERENCES "public"."conta"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessao" ADD CONSTRAINT "sessao_conta_id_conta_id_fk" FOREIGN KEY ("conta_id") REFERENCES "public"."conta"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "credencial_conta_idx" ON "credencial" USING btree ("conta_id");--> statement-breakpoint
CREATE INDEX "sessao_conta_idx" ON "sessao" USING btree ("conta_id");