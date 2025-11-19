-- CreateEnum
CREATE TYPE "Module" AS ENUM ('USER', 'POSTS');

-- CreateTable
CREATE TABLE "files" (
    "id" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedAt" TIMESTAMP(3),
    "hash" TEXT NOT NULL,
    "extension" TEXT NOT NULL,
    "originalName" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "fileSize" INTEGER NOT NULL,
    "module" "Module" NOT NULL DEFAULT 'USER',
    "userId" INTEGER,
    "isReceived" BOOLEAN NOT NULL DEFAULT false,
    "type" TEXT NOT NULL,

    CONSTRAINT "files_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "files_hash_key" ON "files"("hash");

-- CreateIndex
CREATE INDEX "files_hash_idx" ON "files"("hash");

-- CreateIndex
CREATE INDEX "files_module_idx" ON "files"("module");

-- CreateIndex
CREATE INDEX "files_userId_idx" ON "files"("userId");
