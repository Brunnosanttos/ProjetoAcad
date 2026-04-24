-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_alunos" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "user_id" TEXT NOT NULL,
    "personal_id" TEXT NOT NULL,
    "objetivo" TEXT,
    "peso_atual" REAL NOT NULL DEFAULT 0,
    "bf_atual" REAL NOT NULL DEFAULT 0,
    CONSTRAINT "alunos_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "alunos_personal_id_fkey" FOREIGN KEY ("personal_id") REFERENCES "personals" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_alunos" ("id", "personal_id", "user_id") SELECT "id", "personal_id", "user_id" FROM "alunos";
DROP TABLE "alunos";
ALTER TABLE "new_alunos" RENAME TO "alunos";
CREATE UNIQUE INDEX "alunos_user_id_key" ON "alunos"("user_id");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
