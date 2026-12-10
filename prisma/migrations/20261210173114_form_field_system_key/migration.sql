/*
  Warnings:

  - A unique constraint covering the columns `[eventId,systemKey]` on the table `FormField` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "FormField" ADD COLUMN     "systemKey" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "FormField_eventId_systemKey_key" ON "FormField"("eventId", "systemKey");
