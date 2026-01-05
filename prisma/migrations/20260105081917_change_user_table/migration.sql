/*
  Warnings:

  - You are about to drop the column `createdAt` on the `user_auth` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `user_auth` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `user_profile` table. All the data in the column will be lost.
  - You are about to drop the column `firstName` on the `user_profile` table. All the data in the column will be lost.
  - You are about to drop the column `lastName` on the `user_profile` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `user_profile` table. All the data in the column will be lost.
  - You are about to drop the column `userId` on the `user_profile` table. All the data in the column will be lost.
  - Added the required column `updated_at` to the `user_auth` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `user_profile` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "user_profile" DROP CONSTRAINT "user_profile_userId_fkey";

-- DropIndex
DROP INDEX "user_profile_userId_key";

-- AlterTable
ALTER TABLE "user_auth" DROP COLUMN "createdAt",
DROP COLUMN "updatedAt",
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "user_profile" DROP COLUMN "createdAt",
DROP COLUMN "firstName",
DROP COLUMN "lastName",
DROP COLUMN "updatedAt",
DROP COLUMN "userId",
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "first_name" TEXT,
ADD COLUMN     "last_name" TEXT,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL;

-- CreateTable
CREATE TABLE "user" (
    "id" TEXT NOT NULL,

    CONSTRAINT "user_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "user_auth" ADD CONSTRAINT "user_auth_id_fkey" FOREIGN KEY ("id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_profile" ADD CONSTRAINT "user_profile_id_fkey" FOREIGN KEY ("id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
