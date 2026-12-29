import { useEffect, useState } from 'react';
import {
  Archive,
  CheckCircle2,
  FileText,
  FolderKanban,
  Megaphone,
  Pin,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { api, resolveApiUrl } from '../api/client';
import { useToast } from '../components/Toast';

const EMPTY_PROJECT = {
  code: '',
  title: '',
  description: '',
  displayOrder: 3,
  category: 'PROTOTYPE · UNIPOD',
  badge: 'Nouveau prototype',
  photoUrl: '/photos/hero-1.jpg',
  pdfUrl: '',
  pdfFileName: '',
  pdfTitle: '',
  pdfPages: '',
  pdfMeta: '',
  tagsText: 'ESP32, Fusion 360',
  controlsText: 'Séparation des zones validée\nAccessibilité des connecteurs vérifiée',
  highlights: [{ label: 'Dimensions', value: '' }],
  architecture: [{ num: '01', title: '', detail: '' }],
};

export default function ProjectsAdminPage() {
  const { toast } = useToast();
  const [tab, setTab] = useState('projects'); // 'projects' | 'announcements'
  const [projects, setProjects] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingCode, setEditingCode] = useState(null); // null = new, string = edit
  const [form, setForm] = useState(EMPTY_PROJECT);
  const [saving, setSaving] = useState(false);

  // Exercice inline
  const [newEx, setNewEx] = useState({ code: '', title: '', objective: '', deliverable: '' });

  // Annonce inline
  const [annForm, setAnnForm] = useState({
    title: '',
    content: '',
    category: 'INFO',
    pinned: false,
    publicVisible: true,
  });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [projs, anns] = await Promise.all([api.getProjects(), api.getAnnouncements()]);
      setProjects(projs || []);
      setAnnouncements(anns || []);
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const selectProjectForEdit = (p) => {
    setEditingCode(p.code);
    setForm({
      code: p.code,
      title: p.title || '',
      description: p.description || '',
      displayOrder: p.displayOrder ?? 1,
      category: p.category || '',
      badge: p.badge || '',
      photoUrl: p.photoUrl || '',
      pdfUrl: p.pdf?.url || '',
      pdfFileName: p.pdf?.fileName || '',
      pdfTitle: p.pdf?.title || '',
      pdfPages: p.pdf?.pages || '',
      pdfMeta: p.pdf?.meta || '',
      tagsText: (p.tags || []).join(', '),
      controlsText: (p.controls || []).join('\n'),
      highlights:
        p.highlights && p.highlights.length > 0
          ? p.highlights
          : [{ label: '', value: '' }],
      architecture:
        p.architecture && p.architecture.length > 0
          ? p.architecture
          : [{ num: '01', title: '', detail: '' }],
    });
  };

  const resetToNew = () => {
    setEditingCode(null);
    setForm({ ...EMPTY_PROJECT, displayOrder: projects.length + 1 });
  };

  const handleSaveProject = async (e) => {
    e.preventDefault();
    if (!form.code.trim() || !form.title.trim()) {
      toast('Le code et le titre du projet sont requis.', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        code: form.code.trim().toUpperCase(),
        title: form.title.trim(),
        description: form.description.trim(),
        displayOrder: Number(form.displayOrder) || 1,
        category: form.category.trim(),
        badge: form.badge.trim(),
        photoUrl: form.photoUrl.trim(),
        pdf: form.pdfUrl.trim()
          ? {
              url: form.pdfUrl.trim(),
              fileName: form.pdfFileName.trim() || `${form.code.trim()}.pdf`,
              title: form.pdfTitle.trim() || `Cahier CAO — ${form.title.trim()}`,
              pages: form.pdfPages.trim() || 'PDF',
              meta: form.pdfMeta.trim() || 'Support officiel',
            }
          : null,
        tags: form.tagsText
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        controls: form.controlsText
          .split('\n')
          .map((c) => c.trim())
          .filter(Boolean),
        highlights: form.highlights.filter((h) => h.label.trim() && h.value.trim()),
        architecture: form.architecture.filter((a) => a.title.trim()),
      };

      if (editingCode) {
        await api.updateProject(editingCode, payload);
        toast(`Projet ${editingCode} mis à jour !`);
      } else {
        await api.createProject(payload);
        toast(`Projet ${payload.code} créé avec succès !`);
        setEditingCode(payload.code);
      }
      await loadAll();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (p) => {
    try {
      await api.toggleProjectActive(p.code, !p.active);
      toast(p.active ? `Projet ${p.code} archivé` : `Projet ${p.code} réactivé`);
      await loadAll();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const handleUploadMedia = async (kind, file) => {
    if (!editingCode || !file) return;
    try {
      const updated = await api.uploadProjectMedia(editingCode, kind, file);
      toast(kind === 'pdf' ? 'Cahier PDF importé !' : 'Photo du prototype mise à jour !');
      selectProjectForEdit(updated);
      await loadAll();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const handleAddExercise = async (e) => {
    e.preventDefault();
    if (!editingCode || !newEx.code.trim() || !newEx.title.trim()) return;
    try {
      await api.addExercise(editingCode, newEx);
      setNewEx({ code: '', title: '', objective: '', deliverable: '' });
      toast('Exercice ajouté au cahier technique');
      await loadAll();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const handleDeleteExercise = async (exId) => {
    if (!editingCode) return;
    try {
      await api.deleteExercise(editingCode, exId);
      toast('Exercice supprimé');
      await loadAll();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const handleCreateAnnouncement = async (e) => {
    e.preventDefault();
    if (!annForm.title.trim() || !annForm.content.trim()) return;
    try {
      await api.createAnnouncement(annForm);
      setAnnForm({ title: '', content: '', category: 'INFO', pinned: false, publicVisible: true });
      toast('Annonce publiée !');
      await loadAll();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const handleDeleteAnnouncement = async (id) => {
    try {
      await api.deleteAnnouncement(id);
      toast('Annonce supprimée');
      await loadAll();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const currentProjectObj = projects.find((p) => p.code === editingCode);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#16426B] tracking-tight">
            Administration Dynamique
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Gérez les prototypes, cotes CAO, exercices et annonces d&apos;atelier en temps réel.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white border border-slate-200 self-start">
          <button
            type="button"
            onClick={() => setTab('projects')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition ${
              tab === 'projects'
                ? 'bg-[#16426B] text-white'
                : 'text-slate-600 hover:text-[#16426B]'
            }`}
          >
            <FolderKanban className="w-3.5 h-3.5" />
            Projets ({projects.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('announcements')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition ${
              tab === 'announcements'
                ? 'bg-teal-600 text-white'
                : 'text-slate-600 hover:text-[#16426B]'
            }`}
          >
            <Megaphone className="w-3.5 h-3.5" />
            Annonces ({announcements.length})
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center text-sm text-slate-400 animate-pulse">
          Chargement des données...
        </div>
      ) : tab === 'projects' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Colonne gauche : liste des projets */}
          <div className="lg:col-span-4 space-y-3">
            <button
              type="button"
              onClick={resetToNew}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-sm transition"
            >
              <Plus className="w-4 h-4" />
              Nouveau prototype / projet
            </button>

            <div className="space-y-2.5">
              {projects.map((p) => {
                const selected = editingCode === p.code;
                return (
                  <div
                    key={p.id}
                    onClick={() => selectProjectForEdit(p)}
                    className={`p-4 rounded-2xl border cursor-pointer transition ${
                      selected
                        ? 'bg-[#16426B] text-white border-[#16426B] shadow-md'
                        : 'bg-white text-slate-800 border-slate-200 hover:border-teal-500'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[11px] font-mono font-extrabold px-2 py-0.5 rounded-md ${
                          selected ? 'bg-white/20 text-white' : 'bg-teal-50 text-teal-700'
                        }`}
                      >
                        {p.code}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          p.active
                            ? selected
                              ? 'bg-emerald-400/20 text-emerald-200'
                              : 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {p.active ? 'Actif' : 'Archivé'}
                      </span>
                    </div>
                    <div className="font-bold text-sm mt-2">{p.title}</div>
                    <div
                      className={`text-[11px] mt-1 flex items-center justify-between ${
                        selected ? 'text-sky-100' : 'text-slate-500'
                      }`}
                    >
                      <span>{p.memberCount} membres · {p.exercises?.length || 0} exercices</span>
                      <span className="font-bold">{p.progressPercent}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Colonne droite : formulaire d'édition / création */}
          <div className="lg:col-span-8 space-y-6">
            <form
              onSubmit={handleSaveProject}
              className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5 shadow-sm"
            >
              <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <h2 className="text-base font-extrabold text-[#16426B]">
                  {editingCode ? `Modifier le projet ${editingCode}` : 'Créer un nouveau projet'}
                </h2>
                {currentProjectObj && (
                  <button
                    type="button"
                    onClick={() => handleToggleActive(currentProjectObj)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    {currentProjectObj.active ? (
                      <>
                        <Archive className="w-3.5 h-3.5" /> Archiver
                      </>
                    ) : (
                      <>
                        <RefreshCw className="w-3.5 h-3.5" /> Réactiver
                      </>
                    )}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Code *</label>
                  <input
                    value={form.code}
                    disabled={Boolean(editingCode)}
                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                    placeholder="Ex: P3"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm disabled:bg-slate-100"
                    required
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Titre *</label>
                  <input
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="Ex: Smart SOLAR Dryer"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Catégorie</label>
                  <input
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    placeholder="GREENTECH · ÉNERGIE"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Badge</label>
                  <input
                    value={form.badge}
                    onChange={(e) => setForm({ ...form, badge: e.target.value })}
                    placeholder="Station autonome"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">Ordre d&apos;affichage</label>
                  <input
                    type="number"
                    min="1"
                    value={form.displayOrder}
                    onChange={(e) => setForm({ ...form, displayOrder: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Tags techniques (séparés par virgule)
                  </label>
                  <input
                    value={form.tagsText}
                    onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
                    placeholder="ESP32, Capteur Sol, Découpe Laser"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">URL Photo</label>
                  <div className="flex gap-2">
                    <input
                      value={form.photoUrl}
                      onChange={(e) => setForm({ ...form, photoUrl: e.target.value })}
                      placeholder="/photos/p1.jpg"
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                    {editingCode && (
                      <label className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleUploadMedia('photo', e.target.files?.[0])}
                        />
                      </label>
                    )}
                  </div>
                </div>
              </div>

              {/* Cahier PDF */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#16426B] flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-teal-600" /> Cahier technique PDF
                  </span>
                  {editingCode && (
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-teal-500 text-[11px] font-bold cursor-pointer">
                      <Upload className="w-3.5 h-3.5 text-teal-600" /> Importer un PDF
                      <input
                        type="file"
                        accept="application/pdf"
                        className="hidden"
                        onChange={(e) => handleUploadMedia('pdf', e.target.files?.[0])}
                      />
                    </label>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    value={form.pdfTitle}
                    onChange={(e) => setForm({ ...form, pdfTitle: e.target.value })}
                    placeholder="Titre du cahier PDF"
                    className="px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white"
                  />
                  <input
                    value={form.pdfUrl}
                    onChange={(e) => setForm({ ...form, pdfUrl: e.target.value })}
                    placeholder="URL du PDF (/docs/...)"
                    className="px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white"
                  />
                  <input
                    value={form.pdfPages}
                    onChange={(e) => setForm({ ...form, pdfPages: e.target.value })}
                    placeholder="Ex: 20 pages"
                    className="px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white"
                  />
                  <input
                    value={form.pdfMeta}
                    onChange={(e) => setForm({ ...form, pdfMeta: e.target.value })}
                    placeholder="Ex: Module 1 · CAO Fusion 360"
                    className="px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white"
                  />
                </div>
                {form.pdfUrl && (
                  <a
                    href={resolveApiUrl(form.pdfUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block text-[11px] font-bold text-teal-700 hover:underline"
                  >
                    Ouvrir le PDF actuel →
                  </a>
                )}
              </div>

              {/* Cotes CAO */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold text-slate-600">Cotes CAO &amp; Dimensions clés</label>
                  <button
                    type="button"
                    onClick={() =>
                      setForm({ ...form, highlights: [...form.highlights, { label: '', value: '' }] })
                    }
                    className="text-[11px] font-bold text-teal-700 hover:underline"
                  >
                    + Ajouter une cote
                  </button>
                </div>
                {form.highlights.map((h, idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      value={h.label}
                      onChange={(e) => {
                        const next = [...form.highlights];
                        next[idx] = { ...next[idx], label: e.target.value };
                        setForm({ ...form, highlights: next });
                      }}
                      placeholder="Ex: Boîtier principal"
                      className="px-3 py-2 rounded-lg border border-slate-200 text-xs"
                    />
                    <input
                      value={h.value}
                      onChange={(e) => {
                        const next = [...form.highlights];
                        next[idx] = { ...next[idx], value: e.target.value };
                        setForm({ ...form, highlights: next });
                      }}
                      placeholder="Ex: 240 × 180 × 90 mm"
                      className="px-3 py-2 rounded-lg border border-slate-200 text-xs"
                    />
                  </div>
                ))}
              </div>

              {/* Points de contrôle */}
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Points de contrôle (1 par ligne)
                </label>
                <textarea
                  rows={3}
                  value={form.controlsText}
                  onChange={(e) => setForm({ ...form, controlsText: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#16426B] hover:bg-[#13385B] text-white text-xs font-bold transition disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  {saving ? 'Enregistrement...' : editingCode ? 'Enregistrer les modifications' : 'Créer le projet'}
                </button>
              </div>
            </form>

            {/* Gestion des Exercices du projet sélectionné */}
            {currentProjectObj && (
              <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4 shadow-sm">
                <h3 className="text-sm font-extrabold text-[#16426B]">
                  Exercices &amp; Livrables de {currentProjectObj.code} ({currentProjectObj.exercises?.length || 0})
                </h3>

                <div className="space-y-2">
                  {(currentProjectObj.exercises || []).map((ex) => (
                    <div
                      key={ex.id}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#16426B]">
                          <span className="font-mono text-teal-700 mr-1.5">{ex.code}</span>
                          {ex.title}
                        </div>
                        {ex.deliverable && (
                          <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3 text-teal-600 shrink-0" />
                            {ex.deliverable}
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteExercise(ex.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition"
                        title="Supprimer l'exercice"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleAddExercise} className="pt-3 border-t border-slate-100 space-y-2.5">
                  <div className="text-xs font-bold text-slate-700">Ajouter un exercice</div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      value={newEx.code}
                      onChange={(e) => setNewEx({ ...newEx, code: e.target.value })}
                      placeholder="Code (ex: EX6)"
                      className="px-3 py-2 rounded-lg border border-slate-200 text-xs"
                      required
                    />
                    <input
                      value={newEx.title}
                      onChange={(e) => setNewEx({ ...newEx, title: e.target.value })}
                      placeholder="Titre de l'exercice"
                      className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-200 text-xs"
                      required
                    />
                  </div>
                  <input
                    value={newEx.objective}
                    onChange={(e) => setNewEx({ ...newEx, objective: e.target.value })}
                    placeholder="Objectif détaillé"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
                  />
                  <div className="flex gap-2">
                    <input
                      value={newEx.deliverable}
                      onChange={(e) => setNewEx({ ...newEx, deliverable: e.target.value })}
                      placeholder="Livrable attendu"
                      className="flex-1 px-3 py-2 rounded-lg border border-slate-200 text-xs"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold"
                    >
                      Ajouter
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Onglet Annonces d'atelier */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleCreateAnnouncement}
            className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-sm"
          >
            <h2 className="text-base font-extrabold text-[#16426B]">Publier une annonce</h2>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Titre *</label>
              <input
                value={annForm.title}
                onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })}
                placeholder="Ex: Soutenance prototypes vendredi 10h"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Message *</label>
              <textarea
                rows={4}
                value={annForm.content}
                onChange={(e) => setAnnForm({ ...annForm, content: e.target.value })}
                placeholder="Consignes, date limite, informations atelier..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Catégorie</label>
                <select
                  value={annForm.category}
                  onChange={(e) => setAnnForm({ ...annForm, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                >
                  <option value="INFO">INFO</option>
                  <option value="ATELIER">ATELIER</option>
                  <option value="SOUTENANCE">SOUTENANCE</option>
                  <option value="URGENT">URGENT</option>
                </select>
              </div>
              <div className="flex flex-col justify-end gap-1.5 text-xs">
                <label className="flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={annForm.pinned}
                    onChange={(e) => setAnnForm({ ...annForm, pinned: e.target.checked })}
                  />
                  Épingler en haut
                </label>
                <label className="flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={annForm.publicVisible}
                    onChange={(e) => setAnnForm({ ...annForm, publicVisible: e.target.checked })}
                  />
                  Visible sur la vitrine
                </label>
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-full bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition"
            >
              Publier l&apos;annonce
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {announcements.length === 0 ? (
              <div className="p-8 text-center rounded-2xl bg-white border border-slate-200 text-xs text-slate-400">
                Aucune annonce publiée pour le moment.
              </div>
            ) : (
              announcements.map((a) => (
                <div
                  key={a.id}
                  className="p-4 rounded-2xl bg-white border border-slate-200 flex items-start justify-between gap-4 shadow-sm"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      {a.pinned && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                          <Pin className="w-3 h-3" /> Épinglée
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded-full bg-sky-50 text-[#16426B] text-[10px] font-bold">
                        {a.category}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {a.publicVisible ? 'Public + Atelier' : 'Atelier uniquement'}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-[#16426B]">{a.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{a.content}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteAnnouncement(a.id)}
                    className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition shrink-0"
                    title="Supprimer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
