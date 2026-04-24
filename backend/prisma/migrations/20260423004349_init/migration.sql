-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "plan_type" TEXT NOT NULL DEFAULT 'FREE',
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "personals" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "user_id" TEXT NOT NULL,
    CONSTRAINT "personals_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "alunos" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "user_id" TEXT NOT NULL,
    "personal_id" TEXT NOT NULL,
    CONSTRAINT "alunos_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "alunos_personal_id_fkey" FOREIGN KEY ("personal_id") REFERENCES "personals" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "treinos" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "personal_id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "descricao" TEXT,
    CONSTRAINT "treinos_personal_id_fkey" FOREIGN KEY ("personal_id") REFERENCES "personals" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "exercicios" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nome" TEXT NOT NULL,
    "descricao" TEXT,
    "video_url" TEXT
);

-- CreateTable
CREATE TABLE "treino_exercicios" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "treino_id" TEXT NOT NULL,
    "exercicio_id" TEXT NOT NULL,
    "series" INTEGER NOT NULL,
    "repeticoes" TEXT NOT NULL,
    "carga" TEXT,
    CONSTRAINT "treino_exercicios_treino_id_fkey" FOREIGN KEY ("treino_id") REFERENCES "treinos" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "treino_exercicios_exercicio_id_fkey" FOREIGN KEY ("exercicio_id") REFERENCES "exercicios" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "dietas" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "aluno_id" TEXT NOT NULL,
    CONSTRAINT "dietas_aluno_id_fkey" FOREIGN KEY ("aluno_id") REFERENCES "alunos" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "alimentos" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nome" TEXT NOT NULL,
    "calorias" REAL NOT NULL,
    "proteina" REAL NOT NULL,
    "carboidrato" REAL NOT NULL,
    "gordura" REAL NOT NULL,
    "source" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "dieta_alimentos" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "dieta_id" TEXT NOT NULL,
    "alimento_id" TEXT NOT NULL,
    "quantidade" REAL NOT NULL,
    CONSTRAINT "dieta_alimentos_dieta_id_fkey" FOREIGN KEY ("dieta_id") REFERENCES "dietas" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "dieta_alimentos_alimento_id_fkey" FOREIGN KEY ("alimento_id") REFERENCES "alimentos" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "evolucao" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "aluno_id" TEXT NOT NULL,
    "peso" REAL NOT NULL,
    "medidas" JSONB,
    "foto_url" TEXT,
    "data" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "evolucao_aluno_id_fkey" FOREIGN KEY ("aluno_id") REFERENCES "alunos" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "personals_user_id_key" ON "personals"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "alunos_user_id_key" ON "alunos"("user_id");
