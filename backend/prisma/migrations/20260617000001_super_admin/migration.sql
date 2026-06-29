-- Make perfis.oficinaId nullable so super_admin has no tenant binding
ALTER TABLE "perfis" ALTER COLUMN "oficinaId" DROP NOT NULL;
