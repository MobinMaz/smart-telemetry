-- CreateTable
CREATE TABLE "Indicator" (
    "id" SERIAL NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "color" TEXT,
    "isOn" BOOLEAN NOT NULL DEFAULT false,
    "deviceId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Indicator_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IndicatorEvent" (
    "id" SERIAL NOT NULL,
    "isOn" BOOLEAN NOT NULL,
    "occurredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "indicatorId" INTEGER NOT NULL,

    CONSTRAINT "IndicatorEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Indicator_deviceId_idx" ON "Indicator"("deviceId");

-- CreateIndex
CREATE UNIQUE INDEX "Indicator_deviceId_code_key" ON "Indicator"("deviceId", "code");

-- CreateIndex
CREATE INDEX "IndicatorEvent_indicatorId_occurredAt_idx" ON "IndicatorEvent"("indicatorId", "occurredAt");

-- AddForeignKey
ALTER TABLE "Indicator" ADD CONSTRAINT "Indicator_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "Device"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IndicatorEvent" ADD CONSTRAINT "IndicatorEvent_indicatorId_fkey" FOREIGN KEY ("indicatorId") REFERENCES "Indicator"("id") ON DELETE CASCADE ON UPDATE CASCADE;
