/**
 * Cours & Projets.
 *
 * Public (publiés seulement) :
 *   GET  /api/projets?kind=projet|cours   → liste pour les cartes
 *   GET  /api/projets/:slug               → fiche complète
 * Membre connecté :
 *   POST /api/projets                     → proposer (statut « en_attente »)
 *   GET  /api/projets/mine/list           → mes propositions
 * Admin :
 *   GET    /api/admin/projets             → tout, tous statuts
 *   PUT    /api/admin/projets/:id         → modifier
 *   POST   /api/admin/projets/:id/statut  → publier, refuser, archiver
 *   DELETE /api/admin/projets/:id         → supprimer (+ fichiers R2)
 */
import { Router } from 'express';
import { z } from 'zod';
import { randomUUID } from 'crypto';
import { routeLimiter, adminUserLimiter } from '../config/security.js';
import { getPool, withTransaction } from '../config/database.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { HttpError } from '../lib/errors.js';
import { audit } from '../lib/audit.js';
import { deleteFromR2, isAllowedImageUrl } from '../config/r2.js';

const MAX_PEOPLE = 5;
const MAX_DOCS = 10;

const line = (max) => z.string().trim().min(1).max(max).refine(v => !/[\r\n]/.test(v), 'Une seule ligne');
const optLine = (max) => z.string().trim().max(max).refine(v => !/[\r\n]/.test(v), 'Une seule ligne').optional().nullable()
  .transform(v => v || null);
const r2Url = z.string().trim().max(1024).refine(isAllowedImageUrl, 'Le fichier doit être envoyé via le site');

export const ProjectInput = z.object({
  kind:     z.enum(['projet', 'cours']),
  title:    line(160),
  summary:  line(300),
  body:     z.string().trim().min(20).max(20000),
  image_url: r2Url.optional().nullable().transform(v => v || null),
  level:    optLine(30),
  duration: optLine(40),
  ram:      optLine(20),
  storage:  optLine(20),
  cpu:      optLine(20),
  people:   z.array(z.object({ name: line(80), role: optLine(60) })).min(1).max(MAX_PEOPLE),
  documents: z.array(z.object({
    name:       line(120),
    file_url:   r2Url,
    file_type:  z.string().trim().min(1).max(10).regex(/^[A-Za-z0-9]+$/),
    size_bytes: z.number().int().min(0).max(50 * 1024 * 1024).optional().nullable(),
  })).max(MAX_DOCS).default([]),
});

const IdParam = z.object({ id: z.string().regex(/^[0-9a-f-]{36}$/) });

function slugify(title) {
  const base = title.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 100) || 'fiche';
  return `${base}-${randomUUID().slice(0, 6)}`;
}

/* Corps du texte : paragraphes séparés par une ligne vide. */
const paragraphs = (body) => body.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);

async function loadChildren(conn, ids) {
  if (!ids.length) return { people: {}, docs: {} };
  const marks = ids.map(() => '?').join(',');
  const [people] = await conn.execute(
    `SELECT project_id, name, role FROM project_person WHERE project_id IN (${marks}) ORDER BY sort_order`, ids);
  const [docs] = await conn.execute(
    `SELECT project_id, name, file_url, file_type, size_bytes FROM project_document WHERE project_id IN (${marks}) ORDER BY sort_order`, ids);
  const group = (rows) => rows.reduce((acc, r) => {
    const { project_id, ...rest } = r;
    (acc[project_id] ||= []).push(rest);
    return acc;
  }, {});
  return { people: group(people), docs: group(docs) };
}

async function writeChildren(conn, projectId, input) {
  await conn.execute('DELETE FROM project_person WHERE project_id = ?', [projectId]);
  await conn.execute('DELETE FROM project_document WHERE project_id = ?', [projectId]);
  for (const [i, p] of input.people.entries()) {
    await conn.execute(
      'INSERT INTO project_person (id, project_id, name, role, sort_order) VALUES (?, ?, ?, ?, ?)',
      [randomUUID(), projectId, p.name, p.role, i]);
  }
  for (const [i, d] of input.documents.entries()) {
    await conn.execute(
      'INSERT INTO project_document (id, project_id, name, file_url, file_type, size_bytes, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [randomUUID(), projectId, d.name, d.file_url, d.file_type.toUpperCase(), d.size_bytes ?? null, i]);
  }
}

const COLUMNS = 'id, kind, slug, title, summary, image_url, level, duration, ram, storage, cpu, status, created_at';

/* ── Public ─────────────────────────────────────────────────────────── */
export const publicProjects = Router();
publicProjects.use(routeLimiter);

publicProjects.get('/',
  validate({ query: z.object({ kind: z.enum(['projet', 'cours']).optional() }) }),
  async (req, res) => {
    const { kind } = req.valid.query;
    const pool = getPool();
    const [rows] = await pool.execute(
      `SELECT ${COLUMNS} FROM project WHERE status = 'publie' ${kind ? 'AND kind = ?' : ''} ORDER BY created_at DESC`,
      kind ? [kind] : []);
    const { people } = await loadChildren(pool, rows.map(r => r.id));
    res.json({ items: rows.map(r => ({ ...r, people: people[r.id] || [] })) });
  });

publicProjects.get('/mine/list', requireAuth, async (req, res) => {
  const [rows] = await getPool().execute(
    `SELECT ${COLUMNS}, review_note FROM project WHERE author_id = ? ORDER BY created_at DESC`, [req.user.id]);
  res.json({ items: rows });
});

publicProjects.get('/:slug',
  validate({ params: z.object({ slug: z.string().regex(/^[a-z0-9-]{1,120}$/) }) }),
  async (req, res) => {
    const pool = getPool();
    const [rows] = await pool.execute(
      `SELECT ${COLUMNS}, body FROM project WHERE slug = ? AND status = 'publie' LIMIT 1`, [req.valid.params.slug]);
    if (!rows.length) throw new HttpError(404, 'Fiche introuvable');
    const item = rows[0];
    const { people, docs } = await loadChildren(pool, [item.id]);
    res.json({ ...item, body: paragraphs(item.body), people: people[item.id] || [], documents: docs[item.id] || [] });
  });

publicProjects.post('/', requireAuth, validate({ body: ProjectInput }), async (req, res) => {
  const input = req.valid.body;
  const id = randomUUID();
  const slug = slugify(input.title);
  await withTransaction(async (conn) => {
    await conn.execute(
      `INSERT INTO project (id, kind, slug, title, summary, body, image_url, level, duration, ram, storage, cpu, status, author_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'en_attente', ?)`,
      [id, input.kind, slug, input.title, input.summary, input.body, input.image_url, input.level,
        input.duration, input.ram, input.storage, input.cpu, req.user.id]);
    await writeChildren(conn, id, input);
    await audit(conn, req, 'project.propose', { targetType: 'project', targetId: id, details: { kind: input.kind, title: input.title } });
  });
  res.status(201).json({ id, slug, status: 'en_attente' });
});

/* ── Admin ──────────────────────────────────────────────────────────── */
export const adminProjects = Router();
adminProjects.use(requireAdmin, adminUserLimiter);

adminProjects.get('/', async (_req, res) => {
  const pool = getPool();
  const [rows] = await pool.execute(
    `SELECT p.${COLUMNS.split(', ').join(', p.')}, p.body, p.review_note, u.name AS author_name, u.email AS author_email
       FROM project p JOIN \`user\` u ON u.id = p.author_id
      ORDER BY FIELD(p.status, 'en_attente', 'publie', 'refuse', 'archive'), p.created_at DESC`);
  const { people, docs } = await loadChildren(pool, rows.map(r => r.id));
  res.json({ items: rows.map(r => ({ ...r, people: people[r.id] || [], documents: docs[r.id] || [] })) });
});

adminProjects.put('/:id', validate({ params: IdParam, body: ProjectInput }), async (req, res) => {
  const { id } = req.valid.params;
  const input = req.valid.body;
  const removed = await withTransaction(async (conn) => {
    const [rows] = await conn.execute('SELECT image_url FROM project WHERE id = ? FOR UPDATE', [id]);
    if (!rows.length) throw new HttpError(404, 'Fiche introuvable');
    const [oldDocs] = await conn.execute('SELECT file_url FROM project_document WHERE project_id = ?', [id]);
    await conn.execute(
      `UPDATE project SET kind = ?, title = ?, summary = ?, body = ?, image_url = ?, level = ?, duration = ?,
              ram = ?, storage = ?, cpu = ?, updated_at = NOW(3) WHERE id = ?`,
      [input.kind, input.title, input.summary, input.body, input.image_url, input.level, input.duration,
        input.ram, input.storage, input.cpu, id]);
    await writeChildren(conn, id, input);
    await audit(conn, req, 'project.update', { targetType: 'project', targetId: id, details: { title: input.title } });
    const kept = new Set([input.image_url, ...input.documents.map(d => d.file_url)]);
    return [rows[0].image_url, ...oldDocs.map(d => d.file_url)].filter(u => u && !kept.has(u));
  });
  for (const url of removed) await deleteFromR2(url);
  res.json({ message: 'Fiche mise à jour' });
});

adminProjects.post('/:id/statut',
  validate({ params: IdParam, body: z.object({
    status: z.enum(['publie', 'refuse', 'archive', 'en_attente']),
    note:   z.string().trim().max(500).optional().nullable(),
  }) }),
  async (req, res) => {
    const { id } = req.valid.params;
    const { status, note } = req.valid.body;
    await withTransaction(async (conn) => {
      const [r] = await conn.execute(
        'UPDATE project SET status = ?, review_note = ?, reviewed_by = ?, reviewed_at = NOW(3), updated_at = NOW(3) WHERE id = ?',
        [status, note || null, req.user.id, id]);
      if (!r.affectedRows) throw new HttpError(404, 'Fiche introuvable');
      await audit(conn, req, 'project.status', { targetType: 'project', targetId: id, details: { status } });
    });
    res.json({ message: 'Statut mis à jour', status });
  });

adminProjects.delete('/:id', validate({ params: IdParam }), async (req, res) => {
  const { id } = req.valid.params;
  const files = await withTransaction(async (conn) => {
    const [rows] = await conn.execute('SELECT title, image_url FROM project WHERE id = ? FOR UPDATE', [id]);
    if (!rows.length) throw new HttpError(404, 'Fiche introuvable');
    const [docs] = await conn.execute('SELECT file_url FROM project_document WHERE project_id = ?', [id]);
    await conn.execute('DELETE FROM project WHERE id = ?', [id]);
    await audit(conn, req, 'project.delete', { targetType: 'project', targetId: id, details: { title: rows[0].title } });
    return [rows[0].image_url, ...docs.map(d => d.file_url)].filter(Boolean);
  });
  for (const url of files) await deleteFromR2(url);
  res.json({ message: 'Fiche supprimée' });
});
