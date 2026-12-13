CREATE TABLE "eventos_pagamento" (
	"id" text PRIMARY KEY NOT NULL,
	"pedido_id" uuid,
	"recebido_em" timestamp with time zone DEFAULT now() NOT NULL,
	"processado_em" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "pedidos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"numero" integer GENERATED ALWAYS AS IDENTITY (sequence name "pedidos_numero_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 100000 CACHE 1),
	"status" text DEFAULT 'criando' NOT NULL,
	"email" text NOT NULL,
	"tipo_entrega" text NOT NULL,
	"servico_frete_id" integer,
	"valor_produtos" numeric(10, 2) NOT NULL,
	"valor_frete" numeric(10, 2) NOT NULL,
	"valor_total" numeric(10, 2) NOT NULL,
	"itens" jsonb NOT NULL,
	"cliente_id" text,
	"venda_id" text,
	"pagamento_id" text,
	"erro" text,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL,
	"atualizado_em" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "pedidos_numero_unique" UNIQUE("numero")
);
--> statement-breakpoint
ALTER TABLE "eventos_pagamento" ADD CONSTRAINT "eventos_pagamento_pedido_id_pedidos_id_fk" FOREIGN KEY ("pedido_id") REFERENCES "public"."pedidos"("id") ON DELETE no action ON UPDATE no action;