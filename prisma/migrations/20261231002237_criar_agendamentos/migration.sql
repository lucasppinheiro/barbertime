-- CreateTable
CREATE TABLE "Appointment" (
    "id" TEXT NOT NULL,
    "service" TEXT NOT NULL,
    "startsAt" TIMESTAMPTZ(3) NOT NULL,
    "endsAt" TIMESTAMPTZ(3) NOT NULL,
    "customerName" TEXT NOT NULL,
    "customerPhone" TEXT NOT NULL,
    "notes" TEXT,
    "clientHash" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL,
    "canceledAt" TIMESTAMPTZ(3),

    CONSTRAINT "Appointment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Appointment_clientHash_createdAt_idx" ON "Appointment"("clientHash", "createdAt");

-- Dois atendimentos ativos nunca ocupam o mesmo intervalo. O '[)' deixa um
-- começar no minuto em que o outro termina.
ALTER TABLE "Appointment"
  ADD CONSTRAINT "Appointment_sem_sobreposicao"
  EXCLUDE USING gist (tstzrange("startsAt", "endsAt", '[)') WITH &&)
  WHERE ("canceledAt" IS NULL);
