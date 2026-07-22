-- CreateTable
CREATE TABLE "FacebookAuth" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "longLivedUserToken" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FacebookAuth_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "FacebookAuth_userId_key" ON "FacebookAuth"("userId");

-- AddForeignKey
ALTER TABLE "FacebookAuth" ADD CONSTRAINT "FacebookAuth_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Dedupe Meta message retries (nullable unique allows multiple NULLs in PostgreSQL)
CREATE UNIQUE INDEX "Message_metaMessageId_key" ON "Message"("metaMessageId");
