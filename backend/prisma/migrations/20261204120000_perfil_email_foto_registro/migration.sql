-- DropIndex
DROP INDEX "usuarios_usuario_key";

-- AlterTable
ALTER TABLE "rostros" ADD COLUMN     "foto_url" TEXT;

-- AlterTable
ALTER TABLE "usuarios" DROP COLUMN "nombre",
DROP COLUMN "usuario",
ADD COLUMN     "apellidos" TEXT NOT NULL,
ADD COLUMN     "debe_cambiar_password" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "email" TEXT NOT NULL,
ADD COLUMN     "foto_perfil_url" TEXT,
ADD COLUMN     "nombres" TEXT NOT NULL,
ADD COLUMN     "telefono" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_email_key" ON "usuarios"("email");

