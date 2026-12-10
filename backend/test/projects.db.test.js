/**
 * Cours & Projets contre MariaDB : une proposition n'est visible qu'une fois
 * publiée, avec ses personnes (5 au plus) et ses documents.
 */
import { test, before, after, describe } from 'node:test';
import assert from 'node:assert/strict';
import { dbEnabled, resetDatabase, seedUsers, USERS } from './helpers/db.js';

const ORIGIN = 'https://cyris.test';
process.env.ALLOWED_ORIGINS = ORIGIN;
process.env.BETTER_AUTH_URL = ORIGIN;

const ROLE = { [USERS.A.id]: 'admin', [USERS.M.id]: 'membre' };

describe('cours et projets (base réelle)', { skip: !dbEnabled && 'TEST_DB_HOST non défini' }, () => {
  let server, base, pool;

  const call = (method, path, { as, body } = {}) => fetch(base + path, {
    method,
    headers: {
      origin: ORIGIN,
      ...(as ? { 'x-test-user': as.id } : {}),
      ...(body ? { 'content-type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const proposal = (over = {}) => ({
    kind: 'projet',
    title: 'Cluster Kubernetes à trois nœuds',
    summary: 'Un cluster pour héberger les services des étudiants.',
    body: 'Premier paragraphe du projet.\n\nDeuxième paragraphe, avec les choix techniques.',
    duration: '6 semaines', ram: '24 Go', storage: '300 Go', cpu: '12 vCPU',
    people: [{ name: 'Lucas Martin', role: 'Chef de projet' }, { name: 'Inès Bernard', role: 'Réseau' }],
    documents: [],
    ...over,
  });

  before(async () => {
    const db = await import('../config/database.js');
    pool = db.getPool();
    await resetDatabase(pool);
    await seedUsers(pool);
    const { sessionProvider } = await import('../middleware/auth.js');
    sessionProvider.get = async (req) => {
      const id = req.headers['x-test-user'];
      if (!id) return null;
      const u = Object.values(USERS).find(x => x.id === id);
      return { user: { ...u, role: ROLE[id] || 'membre' }, session: { id: 's', createdAt: new Date() } };
    };
    const { createApp } = await import('../app.js');
    server = createApp().listen(0);
    await new Promise(r => server.once('listening', r));
    base = `http://127.0.0.1:${server.address().port}`;
  });

  after(async () => { server?.close(); await pool?.end(); });

  test('proposition → invisible, puis publiée par un admin → visible avec ses personnes', async () => {
    const res = await call('POST', '/api/projets', { as: USERS.M, body: proposal() });
    assert.equal(res.status, 201);
    const { id, slug } = await res.json();

    assert.equal((await (await call('GET', '/api/projets')).json()).items.length, 0);
    assert.equal((await call('GET', `/api/projets/${slug}`)).status, 404);

    const pub = await call('POST', `/api/admin/projets/${id}/statut`, { as: USERS.A, body: { status: 'publie' } });
    assert.equal(pub.status, 200);

    const list = await (await call('GET', '/api/projets?kind=projet')).json();
    assert.equal(list.items.length, 1);
    assert.deepEqual(list.items[0].people.map(p => p.name), ['Lucas Martin', 'Inès Bernard']);

    const fiche = await (await call('GET', `/api/projets/${slug}`)).json();
    assert.equal(fiche.body.length, 2, 'texte découpé en paragraphes');
    assert.equal(fiche.ram, '24 Go');
  });

  test('plus de 5 personnes → refusé', async () => {
    const people = Array.from({ length: 6 }, (_, i) => ({ name: `Personne ${i + 1}`, role: null }));
    const res = await call('POST', '/api/projets', { as: USERS.M, body: proposal({ people }) });
    assert.equal(res.status, 400);
  });

  test('un membre ne peut pas publier', async () => {
    const res = await call('POST', '/api/projets', { as: USERS.M, body: proposal({ kind: 'cours', level: 'Débutant' }) });
    const { id } = await res.json();
    const pub = await call('POST', `/api/admin/projets/${id}/statut`, { as: USERS.M, body: { status: 'publie' } });
    assert.equal(pub.status, 403);
  });
});
