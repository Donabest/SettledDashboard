ALTER TABLE "UserSettings" ADD COLUMN "bankCode" TEXT;
ALTER TABLE "UserSettings" ADD COLUMN "paystackSubaccountCode" TEXT;

CREATE UNIQUE INDEX "UserSettings_paystackSubaccountCode_key"
ON "UserSettings"("paystackSubaccountCode");
