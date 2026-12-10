/**
 * 0010 — Cours & Projets, et biographie des membres de l'équipe.
 *
 *  project           un cours ou un projet (kind), proposé par un membre,
 *                    publié après validation d'un administrateur
 *  project_person    les personnes affichées sur la fiche (5 au plus, limite
 *                    tenue par l'API) : nom libre + rôle
 *  project_document  documents téléchargeables (fichiers du bucket R2)
 *
 *  team_member.bio   texte affiché sous le nom sur la page « Notre équipe »
 */
import { sql } from 'kysely';

export async function up(db) {
  await sql`
    CREATE TABLE IF NOT EXISTS project (
      id          varchar(36)   NOT NULL,
      kind        varchar(10)   NOT NULL,
      slug        varchar(120)  NOT NULL,
      title       varchar(160)  NOT NULL,
      summary     varchar(300)  NOT NULL,
      body        text          NOT NULL,
      image_url   varchar(1024),
      level       varchar(30),
      duration    varchar(40),
      ram         varchar(20),
      storage     varchar(20),
      cpu         varchar(20),
      status      varchar(12)   NOT NULL DEFAULT 'en_attente',
      review_note varchar(500),
      author_id   varchar(36)   NOT NULL,
      reviewed_by varchar(36),
      reviewed_at datetime(3),
      created_at  datetime(3)   NOT NULL DEFAULT NOW(3),
      updated_at  datetime(3)   NOT NULL DEFAULT NOW(3),
      PRIMARY KEY (id),
      UNIQUE KEY project_slug_unique (slug),
      KEY project_list_idx (status, kind, created_at),
      KEY project_author_idx (author_id),
      CONSTRAINT project_kind   CHECK (kind IN ('projet', 'cours')),
      CONSTRAINT project_status CHECK (status IN ('en_attente', 'publie', 'refuse', 'archive')),
      CONSTRAINT project_author_fkey FOREIGN KEY (author_id) REFERENCES \`user\`(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `.execute(db);

  await sql`
    CREATE TABLE IF NOT EXISTS project_person (
      id         varchar(36)  NOT NULL,
      project_id varchar(36)  NOT NULL,
      name       varchar(80)  NOT NULL,
      role       varchar(60),
      sort_order int          NOT NULL DEFAULT 0,
      PRIMARY KEY (id),
      KEY project_person_project_idx (project_id),
      CONSTRAINT project_person_project_fkey FOREIGN KEY (project_id) REFERENCES project(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `.execute(db);

  await sql`
    CREATE TABLE IF NOT EXISTS project_document (
      id         varchar(36)   NOT NULL,
      project_id varchar(36)   NOT NULL,
      name       varchar(120)  NOT NULL,
      file_url   varchar(1024) NOT NULL,
      file_type  varchar(10)   NOT NULL,
      size_bytes int,
      sort_order int           NOT NULL DEFAULT 0,
      PRIMARY KEY (id),
      KEY project_document_project_idx (project_id),
      CONSTRAINT project_document_project_fkey FOREIGN KEY (project_id) REFERENCES project(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `.execute(db);

  await sql`ALTER TABLE team_member ADD COLUMN IF NOT EXISTS bio text`.execute(db);
}

export async function down(db) {
  await sql`ALTER TABLE team_member DROP COLUMN IF EXISTS bio`.execute(db);
  await sql`DROP TABLE IF EXISTS project_document`.execute(db);
  await sql`DROP TABLE IF EXISTS project_person`.execute(db);
  await sql`DROP TABLE IF EXISTS project`.execute(db);
}
