CREATE TABLE "AdminAccount" (
  "id" INTEGER NOT NULL DEFAULT 1,
  "username" VARCHAR(64) NOT NULL,
  "salt" VARCHAR(32) NOT NULL,
  "hash" VARCHAR(64) NOT NULL,
  CONSTRAINT "AdminAccount_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "AdminAccount_singleton" CHECK ("id" = 1)
);
