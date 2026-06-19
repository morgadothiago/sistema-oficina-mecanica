-- Feature 1: plano + maxUsuarios na Oficina
ALTER TABLE "oficinas" ADD COLUMN "plano" TEXT NOT NULL DEFAULT 'trial';
ALTER TABLE "oficinas" ADD COLUMN "maxUsuarios" INTEGER NOT NULL DEFAULT 2;

-- Feature 2: tabela de convites
CREATE TABLE "convites" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "papel" TEXT NOT NULL DEFAULT 'atendente',
    "token" TEXT NOT NULL,
    "oficinaId" TEXT NOT NULL,
    "usado" BOOLEAN NOT NULL DEFAULT false,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "convites_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "convites_token_key" ON "convites"("token");

ALTER TABLE "convites" ADD CONSTRAINT "convites_oficinaId_fkey"
    FOREIGN KEY ("oficinaId") REFERENCES "oficinas"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
