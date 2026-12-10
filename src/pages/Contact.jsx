import { useState } from 'react';
import Layout, { PageHead } from '../components/Layout';
import { api } from '../lib/api';

const EMPTY = { name: '', email: '', subject: '', message: '', website: '' };

export default function Contact() {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const [error, setError] = useState('');

  const update = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('sending'); setError('');
    try {
      await api.contact.send(form);
      setForm(EMPTY);
      setStatus('sent');
    } catch (err) {
      setError(err.status === 400
        ? 'Vérifie les champs : nom sans chiffres ni lien, e-mail valide, sujet, et un message d\'au moins 10 caractères.'
        : err.message);
      setStatus('error');
    }
  };

  return (
    <Layout>
      <PageHead kicker="Contact" title="Écris-nous">
        <p>Une question sur l'asso, une idée de projet, d'atelier ou de partenariat : on lit tous les messages.</p>
      </PageHead>

      <section>
        <div className="wrap grid gap-12 py-16 md:grid-cols-[7fr_4fr] md:py-20">
          <form onSubmit={handleSubmit} className="grid gap-6">
            {/* Piège à robots : invisible pour les humains */}
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true"
              value={form.website} onChange={update('website')} className="absolute -left-[9999px] h-0 w-0 opacity-0" />
            <div className="grid gap-6 sm:grid-cols-2">
              <label className="grid gap-2">
                <span className="label text-ink-muted">Nom</span>
                <input className="field" value={form.name} onChange={update('name')} autoComplete="name" required />
              </label>
              <label className="grid gap-2">
                <span className="label text-ink-muted">E-mail</span>
                <input className="field" type="email" value={form.email} onChange={update('email')} autoComplete="email" required />
              </label>
            </div>
            <label className="grid gap-2">
              <span className="label text-ink-muted">Sujet</span>
              <input className="field" value={form.subject} onChange={update('subject')} maxLength={150} required />
            </label>
            <label className="grid gap-2">
              <span className="label text-ink-muted">Message</span>
              <textarea className="field min-h-[180px] resize-y" value={form.message} onChange={update('message')} required />
            </label>
            <div className="flex flex-wrap items-center gap-4">
              <button type="submit" className="btn btn-primary" disabled={status === 'sending'}>{status === 'sending' ? 'Envoi…' : 'Envoyer'}</button>
              {status === 'sent' && <p role="status" className="text-[16px] text-ink-2">Message envoyé. Tu vas recevoir un accusé de réception.</p>}
              {status === 'error' && <p role="alert" className="text-[16px] text-red-500">{error}</p>}
            </div>
          </form>

          <aside className="space-y-8 border-t border-line pt-8 md:border-l md:border-t-0 md:pl-10 md:pt-0">
            <div>
              <p className="label text-ink-muted">Sur place</p>
              <p className="mt-3 text-ink-2">
                Campus <a href="https://guardia.school/campus/lyon.html" target="_blank" rel="noopener">Guardia Cybersecurity School</a><br />
                50 rue de Marseille, 69007 Lyon
              </p>
            </div>
            <div>
              <p className="label text-ink-muted">Questions fréquentes</p>
              <p className="mt-3 text-ink-2">La réponse est peut-être déjà dans la <a href="/faq">FAQ</a>.</p>
            </div>
          </aside>
        </div>
      </section>
    </Layout>
  );
}
