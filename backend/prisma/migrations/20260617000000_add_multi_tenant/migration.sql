-- CreateTable oficinas
CREATE TABLE "oficinas" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "cnpj" TEXT,
    "telefone" TEXT,
    "endereco" TEXT,
    "ativa" BOOLEAN NOT NULL DEFAULT true,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "oficinas_pkey" PRIMARY KEY ("id")
);

-- Insert default oficina for existing data
INSERT INTO "oficinas" ("id", "nome") VALUES ('seed-oficina-default', 'Oficina Padrão');

-- AddColumn oficinaId to perfis (nullable first for backfill)
ALTER TABLE "perfis" ADD COLUMN "oficinaId" TEXT;
UPDATE "perfis" SET "oficinaId" = 'seed-oficina-default';
ALTER TABLE "perfis" ALTER COLUMN "oficinaId" SET NOT NULL;

-- AddColumn oficinaId to clientes
ALTER TABLE "clientes" ADD COLUMN "oficinaId" TEXT;
UPDATE "clientes" SET "oficinaId" = 'seed-oficina-default';
ALTER TABLE "clientes" ALTER COLUMN "oficinaId" SET NOT NULL;

-- Drop old cpf unique, add compound
ALTER TABLE "clientes" DROP CONSTRAINT IF EXISTS "clientes_cpf_key";
CREATE UNIQUE INDEX "clientes_cpf_oficinaId_key" ON "clientes"("cpf", "oficinaId");

-- AddColumn oficinaId to veiculos
ALTER TABLE "veiculos" ADD COLUMN "oficinaId" TEXT;
UPDATE "veiculos" SET "oficinaId" = 'seed-oficina-default';
ALTER TABLE "veiculos" ALTER COLUMN "oficinaId" SET NOT NULL;

-- Drop old placa unique, add compound
ALTER TABLE "veiculos" DROP CONSTRAINT IF EXISTS "veiculos_placa_key";
CREATE UNIQUE INDEX "veiculos_placa_oficinaId_key" ON "veiculos"("placa", "oficinaId");

-- AddColumn oficinaId to ordens_servico
ALTER TABLE "ordens_servico" ADD COLUMN "oficinaId" TEXT;
UPDATE "ordens_servico" SET "oficinaId" = 'seed-oficina-default';
ALTER TABLE "ordens_servico" ALTER COLUMN "oficinaId" SET NOT NULL;

-- AddColumn oficinaId to pecas
ALTER TABLE "pecas" ADD COLUMN "oficinaId" TEXT;
UPDATE "pecas" SET "oficinaId" = 'seed-oficina-default';
ALTER TABLE "pecas" ALTER COLUMN "oficinaId" SET NOT NULL;

-- Drop old codigo unique, add compound
ALTER TABLE "pecas" DROP CONSTRAINT IF EXISTS "pecas_codigo_key";
CREATE UNIQUE INDEX "pecas_codigo_oficinaId_key" ON "pecas"("codigo", "oficinaId");

-- AddColumn oficinaId to caixa
ALTER TABLE "caixa" ADD COLUMN "oficinaId" TEXT;
UPDATE "caixa" SET "oficinaId" = 'seed-oficina-default';
ALTER TABLE "caixa" ALTER COLUMN "oficinaId" SET NOT NULL;

-- AddForeignKey constraints
ALTER TABLE "perfis" ADD CONSTRAINT "perfis_oficinaId_fkey" FOREIGN KEY ("oficinaId") REFERENCES "oficinas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "clientes" ADD CONSTRAINT "clientes_oficinaId_fkey" FOREIGN KEY ("oficinaId") REFERENCES "oficinas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "veiculos" ADD CONSTRAINT "veiculos_oficinaId_fkey" FOREIGN KEY ("oficinaId") REFERENCES "oficinas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ordens_servico" ADD CONSTRAINT "ordens_servico_oficinaId_fkey" FOREIGN KEY ("oficinaId") REFERENCES "oficinas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "pecas" ADD CONSTRAINT "pecas_oficinaId_fkey" FOREIGN KEY ("oficinaId") REFERENCES "oficinas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "caixa" ADD CONSTRAINT "caixa_oficinaId_fkey" FOREIGN KEY ("oficinaId") REFERENCES "oficinas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
