import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import {
  BookOpen,
  CheckCircle2,
  Copy,
  Edit3,
  Eye,
  FileText,
  Globe,
  Printer,
  RefreshCw,
  Save,
  Upload,
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';

const SECTIONS = [
  { key: 'abstractText', label: 'Résumé (Abstract)', rows: 3 },
  { key: 'introductionText', label: '1. Introduction & Contexte', rows: 4 },
  { key: 'methodsText', label: '2. Matériel et méthodes (pré-rempli depuis les rapports)', rows: 7 },
  { key: 'resultsText', label: '3. Résultats (images, cotes, vérifications)', rows: 5 },
  { key: 'discussionText', label: '4. Discussion (limites & blocages rencontrés)', rows: 6 },
  { key: 'conclusionText', label: '5. Conclusion', rows: 3 },
  { key: 'referencesText', label: '6. Références', rows: 3 },
];

export default function ScientificReportPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [projectCode, setProjectCode] = useState(() => user?.projectCode || 'P1');
  const [report, setReport] = useState(null);
  const [form, setForm] = useState({});
  const [mode, setMode] = useState('edit');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [caption, setCaption] = useState('');

  const canEdit =
    user?.role === 'ADMIN' ||
    (user?.role === 'CHEF_GROUPE' && user?.projectCode === projectCode);

  const load = (code) => {
    setLoading(true);
    api
      .getScientificReport(code)
      .then((res) => {
        setReport(res);
        setForm({
          title: res.title || '',
          authorsText: res.authorsText || '',
          abstractText: res.abstractText || '',
          introductionText: res.introductionText || '',
          methodsText: res.methodsText || '',
          resultsText: res.resultsText || '',
          discussionText: res.discussionText || '',
          conclusionText: res.conclusionText || '',
          referencesText: res.referencesText || '',
          published: res.published || false,
        });
      })
      .catch((e) => toast(e.message, 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load(projectCode);
  }, [projectCode]);

  const filledCount = SECTIONS.filter(
    (s) => form[s.key] && form[s.key].trim().length > 25 && !form[s.key].includes('Cliquez sur')
  ).length;
  const completionPct = Math.round((filledCount / SECTIONS.length) * 100);

  const handlePrefill = async () => {
    setBusy(true);
    try {
      const res = await api.prefillScientificReport(projectCode);
      setReport(res);
      setForm((prev) => ({
        ...prev,
        authorsText: res.authorsText || prev.authorsText,
        methodsText: res.methodsText || prev.methodsText,
        discussionText: res.discussionText || prev.discussionText,
      }));
      toast('Matériel & méthodes, Discussion et Auteurs pré-remplis depuis les rapports !');
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleSave = async (overridePublished = null) => {
    setBusy(true);
    try {
      const payload = {
        ...form,
        published: overridePublished !== null ? overridePublished : form.published,
      };
      const res = await api.updateScientificReport(projectCode, payload);
      setReport(res);
      setForm((prev) => ({ ...prev, published: res.published }));
      toast(
        overridePublished !== null
          ? res.published
            ? 'Article publié sur la page publique !'
            : 'Article retiré de la page publique.'
          : 'Restitution scientifique enregistrée !'
      );
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleUploadImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      await api.uploadScientificAttachment(projectCode, file, caption);
      setCaption('');
      toast('Figure ajoutée à la restitution !');
      load(projectCode);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  const copyPublicLink = () => {
    const url = `${window.location.origin}/public/${projectCode}`;
    navigator.clipboard.writeText(url);
    toast('Lien public copié dans le presse-papiers !');
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 no-print">
        <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-teal-700" />
          Restitution scientifique
        </h1>

        <div className="flex flex-wrap items-center gap-2">
          {['P1', 'P2'].map((code) => (
            <button
              key={code}
              onClick={() => setProjectCode(code)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                projectCode === code
                  ? 'bg-[#16426B] text-white border-[#16426B] shadow-sm'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {code === 'P1' ? 'P1 — Smart MED BOX' : 'P2 — Smart AGRO Station'}
            </button>
          ))}
        </div>
      </div>

      {/* Barre d'actions + complétion */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-sm space-y-3 no-print">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {canEdit && (
              <>
                <button
                  onClick={() => setMode(mode === 'edit' ? 'preview' : 'edit')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  {mode === 'edit' ? (
                    <>
                      <Eye className="w-3.5 h-3.5" /> Aperçu article
                    </>
                  ) : (
                    <>
                      <Edit3 className="w-3.5 h-3.5" /> Retour édition
                    </>
                  )}
                </button>
                <button
                  onClick={handlePrefill}
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-800 hover:bg-slate-200 text-xs font-bold disabled:opacity-50"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Importer depuis les rapports
                </button>
                <button
                  onClick={() => handleSave(null)}
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  Enregistrer
                </button>
                <button
                  onClick={() => handleSave(!form.published)}
                  disabled={busy}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                    form.published
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                      : 'bg-white text-unipod-navy border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <Globe className="w-3.5 h-3.5" />
                  {form.published ? 'Publié ✓ (Dépublier)' : 'Publier en ligne'}
                </button>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            {report?.published && (
              <>
                <button
                  onClick={copyPublicLink}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Lien
                </button>
                <Link
                  to={`/public/${projectCode}`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold"
                >
                  <Globe className="w-3.5 h-3.5" />
                  Page publique
                </Link>
              </>
            )}
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#16426B] hover:bg-[#13667A] text-white text-xs font-bold"
            >
              <Printer className="w-3.5 h-3.5" />
              Export PDF
            </button>
          </div>
        </div>

        {/* Barre de complétion */}
        <div className="flex items-center gap-3 pt-1">
          <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all"
              style={{ width: `${completionPct}%` }}
            />
          </div>
          <span className="text-[11px] font-bold text-slate-600 shrink-0 inline-flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            {filledCount}/{SECTIONS.length} sections rédigées ({completionPct}%)
          </span>
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-xs text-slate-500 animate-pulse">
          Chargement de la restitution...
        </div>
      ) : canEdit && mode === 'edit' ? (
        <div key={`${projectCode}-edit`} className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-sm space-y-4 animate-fade-up">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Titre de l'article</label>
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm font-bold border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Auteurs (membres du groupe)
            </label>
            <input
              value={form.authorsText}
              onChange={(e) => setForm({ ...form, authorsText: e.target.value })}
              className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {SECTIONS.map((sec) => (
            <div key={sec.key}>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">{sec.label}</label>
              <textarea
                rows={sec.rows}
                value={form[sec.key] || ''}
                onChange={(e) => setForm({ ...form, [sec.key]: e.target.value })}
                className="w-full px-3.5 py-2.5 text-xs font-mono border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          ))}

          {/* Upload d'images et PDF */}
          <div className="pt-4 border-t border-slate-200 space-y-3">
            <div className="text-xs font-extrabold text-slate-900">
              Figures, Captures Fusion 360 & Documents PDF ({report?.attachments?.length || 0})
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Légende (ex: Figure 1 — Assemblage isométrique ou Dossier technique PDF)"
                className="flex-1 px-3.5 py-2 text-xs border border-slate-300 rounded-xl"
              />
              <label className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-unipod-navy hover:bg-slate-800 text-white text-xs font-bold cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                Ajouter image / PDF
                <input
                  type="file"
                  accept="image/*,application/pdf,.pdf"
                  className="hidden"
                  onChange={handleUploadImage}
                />
              </label>
            </div>
            {report?.attachments?.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {report.attachments.map((att) => {
                  const isPdf =
                    att.contentType === 'application/pdf' ||
                    att.originalName?.toLowerCase().endsWith('.pdf');
                  return (
                    <div key={att.id} className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                      {att.contentType?.startsWith('image/') ? (
                        <img
                          src={att.downloadUrl}
                          alt={att.caption || att.originalName}
                          className="w-full h-32 object-cover bg-white"
                        />
                      ) : isPdf ? (
                        <a
                          href={att.downloadUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="w-full h-32 bg-rose-50/70 hover:bg-rose-50 flex flex-col items-center justify-center gap-1.5 text-rose-700 transition"
                        >
                          <FileText className="w-8 h-8" />
                          <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-rose-100">
                            Document PDF
                          </span>
                        </a>
                      ) : null}
                      <a
                        href={att.downloadUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="block p-2 text-[11px] font-medium text-slate-700 hover:text-unipod-navy hover:underline truncate"
                      >
                        {att.caption || att.originalName}
                      </a>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Aperçu Article Scientifique */
        <article className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-12 shadow-sm print-container space-y-6">
          <header className="border-b-2 border-unipod-navy pb-6 text-center space-y-2.5">
            <h2 className="text-xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
              {form.title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 italic max-w-2xl mx-auto">
              {form.authorsText}
            </p>
          </header>

          {SECTIONS.map((sec) => (
            <section key={sec.key} className="space-y-2 page-break-inside-avoid">
              <h3 className="text-sm font-extrabold uppercase tracking-wide text-unipod-navy border-b border-slate-200 pb-1">
                {sec.label.replace(' (pré-rempli depuis les rapports)', '')}
              </h3>
              <div className="markdown-body text-slate-700 text-sm leading-relaxed">
                <ReactMarkdown>{form[sec.key] || '_Non renseigné_'}</ReactMarkdown>
              </div>
            </section>
          ))}

          {report?.attachments?.length > 0 && (
            <section className="space-y-3 page-break-inside-avoid">
              <h3 className="text-sm font-extrabold uppercase tracking-wide text-unipod-navy border-b border-slate-200 pb-1">
                Annexes — Captures Fusion 360 & Documents PDF
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {report.attachments.map((att, idx) => {
                  const isPdf =
                    att.contentType === 'application/pdf' ||
                    att.originalName?.toLowerCase().endsWith('.pdf');
                  return (
                    <figure
                      key={att.id}
                      className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50"
                    >
                      {att.contentType?.startsWith('image/') ? (
                        <img
                          src={att.downloadUrl}
                          alt={att.caption || att.originalName}
                          className="w-full h-52 object-contain bg-white"
                        />
                      ) : isPdf ? (
                        <a
                          href={att.downloadUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="w-full h-52 bg-rose-50/70 hover:bg-rose-50 flex flex-col items-center justify-center gap-2 text-rose-700 transition"
                        >
                          <FileText className="w-12 h-12" />
                          <span className="text-xs font-bold px-3 py-1 rounded-full bg-rose-100">
                            Ouvrir le document PDF
                          </span>
                        </a>
                      ) : null}
                      <figcaption className="p-2.5 text-xs font-medium text-slate-600 text-center">
                        {isPdf ? `Document ${idx + 1}` : `Figure ${idx + 1}`} : {att.caption || att.originalName}
                      </figcaption>
                    </figure>
                  );
                })}
              </div>
            </section>
          )}
        </article>
      )}
    </div>
  );
}
