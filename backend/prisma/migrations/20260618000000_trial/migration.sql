-- CreateTable
CREATE TABLE "trials" (
    "id" TEXT NOT NULL,
    "perfilId" TEXT NOT NULL,
    "cpfCnpj" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "inicio" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fim" TIMESTAMP(3) NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ativo',
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "trials_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "trials_perfilId_key" ON "trials"("perfilId");

-- CreateIndex
CREATE UNIQUE INDEX "trials_cpfCnpj_key" ON "trials"("cpfCnpj");

-- AddForeignKey
ALTER TABLE "trials" ADD CONSTRAINT "trials_perfilId_fkey" FOREIGN KEY ("perfilId") REFERENCES "perfis"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
