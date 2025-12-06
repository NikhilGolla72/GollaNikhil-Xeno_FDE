/*
  Warnings:

  - You are about to drop the `_TenantUsers` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "_TenantUsers" DROP CONSTRAINT "_TenantUsers_A_fkey";

-- DropForeignKey
ALTER TABLE "_TenantUsers" DROP CONSTRAINT "_TenantUsers_B_fkey";

-- AlterTable
ALTER TABLE "Tenant" ALTER COLUMN "shopifyAppId" DROP NOT NULL;

-- DropTable
DROP TABLE "_TenantUsers";

-- AddForeignKey
ALTER TABLE "UserTenant" ADD CONSTRAINT "UserTenant_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;
