import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Crown,
  Download,
  Edit2,
  LayoutGrid,
  Plus,
  Search,
  Shuffle,
  Table2,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { api } from '../api/client';
import { useToast } from '../components/Toast';
import { downloadExcelCsv } from '../utils/excelExport';

export default function ParticipantsPage() {
  const { toast } = useToast();
  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('table'); // 'table' | 'cards'
  const [copiedId, setCopiedId] = useState(null);

  const [editModal, setEditModal] = useState(null);
  const [csvModal, setCsvModal] = useState(false);
  const [csvFile, setCsvFile] = useState(null);
  const [csvResult, setCsvResult] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () => {
    setLoading(true);
    api
      .getParticipants()
      .then(setParticipants)
      .catch((e) => toast(e.message, 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = participants.filter((p) => {
    if (filter === 'P1' && p.projectCode !== 'P1') return false;
    if (filter === 'P2' && p.projectCode !== 'P2') return false;
    if (filter === 'UNASSIGNED' && p.projectCode !== null) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const hay = `${p.firstName} ${p.lastName} ${p.email} ${p.phone || ''}`.toLowerCase();
      return hay.includes(q);
    }
    return true;
  });

  const counts = {
    ALL: participants.length,
    P1: participants.filter((p) => p.projectCode === 'P1').length,
    P2: participants.filter((p) => p.projectCode === 'P2').length,
    UNASSIGNED: participants.filter((p) => !p.projectCode).length,
  };

  const handleInlineGroupChange = async (participantId, newCode) => {
    try {
      const updated = await api.changeParticipantGroup(participantId, newCode);
      setParticipants((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      toast(
        newCode
          ? `${updated.firstName} ${updated.lastName} affecté(e) à ${newCode}`
          : `${updated.firstName} ${updated.lastName} déplacé(e) en Non affecté`
      );
    } catch (e) {
      toast(e.message, 'error');
    }
  };

  const handleAssignChief = async (p) => {
    try {
      await api.assignChief(p.id);
      toast(`${p.firstName} ${p.lastName} nommé(e) chef de ${p.projectCode}`);
      load();
    } catch (e) {
      toast(e.message, 'error');
    }
  };

  const handleRemoveChief = async (p) => {
    try {
      await api.removeChief(p.id);
      toast(`Rôle de chef retiré à ${p.firstName} ${p.lastName}`);
      load();
    } catch (e) {
      toast(e.message, 'error');
    }
  };

  const handleAutoBalance = async () => {
    if (counts.UNASSIGNED === 0) {
      toast('Aucun participant non affecté à répartir.', 'info');
      return;
    }
    setBusy(true);
    try {
      const updated = await api.autoBalance();
      setParticipants(updated);
      toast('Répartition équilibrée effectuée avec succès !');
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleExportExcel = () => {
    const headers = [
      'N°',
      'Nom',
      'Prénom',
      'Téléphone',
      'Email',
      'Groupe',
      'Rôle',
      'Mot de passe initial',
    ];
    const rows = filtered.map((p, idx) => [
      idx + 1,
      p.lastName.toUpperCase(),
      p.firstName,
      p.phone || '',
      p.email,
      p.projectCode || 'Non affecté',
      p.role === 'CHEF_GROUPE' ? 'Chef de groupe' : 'Membre',
      p.generatedPasswordPlain || '(Modifié)',
    ]);
    downloadExcelCsv('participants_unipod_fil_rouge.csv', headers, rows);
    toast('Fichier Excel (CSV) des participants téléchargé !');
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Supprimer définitivement ${name} ?`)) return;
    try {
      await api.deleteParticipant(id);
      toast(`${name} supprimé(e)`);
      load();
    } catch (e) {
      toast(e.message, 'error');
    }
  };

  const handleSaveModal = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const payload = {
        firstName: editModal.data.firstName,
        lastName: editModal.data.lastName,
        phone: editModal.data.phone,
        email: editModal.data.email,
        projectCode: editModal.data.projectCode || null,
      };
      if (editModal.mode === 'create') {
        await api.createParticipant(payload);
        toast('Participant ajouté avec génération automatique des identifiants');
      } else {
        await api.updateParticipant(editModal.data.id, payload);
        toast('Participant mis à jour');
      }
      setEditModal(null);
      load();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleCsvSubmit = async (e) => {
    e.preventDefault();
    if (!csvFile) return;
    setBusy(true);
    try {
      const res = await api.importCsv(csvFile);
      setCsvResult(res);
      toast(`${res.importedCount} participant(s) importé(s)`);
      load();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const copyCredentials = (p) => {
    const text = `UniPod UASZ — Identifiants de ${p.firstName} ${p.lastName}\nEmail : ${p.email}${
      p.generatedPasswordPlain ? `\nMot de passe : ${p.generatedPasswordPlain}` : ''
    }`;
    navigator.clipboard.writeText(text);
    setCopiedId(p.id);
    toast('Identifiants copiés dans le presse-papiers');
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <h1 className="text-xl font-extrabold text-slate-900">
          Équipe &amp; Répartition
        </h1>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold shadow-sm transition"
          >
            <Download className="w-3.5 h-3.5 text-teal-700" />
            Export Excel
          </button>
          <button
            onClick={handleAutoBalance}
            disabled={busy || counts.UNASSIGNED === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold disabled:opacity-40 transition"
          >
            <Shuffle className="w-3.5 h-3.5" />
            Équilibrer ({counts.UNASSIGNED})
          </button>
          <button
            onClick={() => {
              setCsvResult(null);
              setCsvFile(null);
              setCsvModal(true);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold transition"
          >
            <Upload className="w-3.5 h-3.5" />
            Import CSV
          </button>
          <button
            onClick={() =>
              setEditModal({
                mode: 'create',
                data: { firstName: '', lastName: '', phone: '', email: '', projectCode: '' },
              })
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F2537] hover:bg-slate-800 text-white text-xs font-bold transition"
          >
            <Plus className="w-3.5 h-3.5" />
            Nouveau
          </button>
        </div>
      </div>

      {/* Filtres, Recherche & Switch Vue */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="flex flex-wrap gap-1.5">
          {[
            { key: 'ALL', label: `Tous (${counts.ALL})` },
            { key: 'P1', label: `P1 MED BOX (${counts.P1})` },
            { key: 'P2', label: `P2 AGRO (${counts.P2})` },
            { key: 'UNASSIGNED', label: `Non affectés (${counts.UNASSIGNED})` },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                filter === tab.key
                  ? 'bg-[#16426B] text-white border-[#16426B] shadow-sm'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 md:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher nom, tél, email..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <div className="hidden md:flex bg-white border border-slate-200 rounded-xl p-0.5">
            <button
              onClick={() => setViewMode('table')}
              title="Vue Tableau Excel"
              className={`p-1.5 rounded-lg transition ${
                viewMode === 'table' ? 'bg-[#16426B] text-white' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Table2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('cards')}
              title="Vue Cartes"
              className={`p-1.5 rounded-lg transition ${
                viewMode === 'cards' ? 'bg-[#16426B] text-white' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Contenu */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500 animate-pulse">
          Chargement de la liste des participants...
        </div>
      ) : (
        <>
          {/* Vue Tableau (Desktop par défaut) */}
          {viewMode === 'table' && (
            <div className="hidden md:block bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="py-3 px-4 w-10">#</th>
                      <th className="py-3 px-4">Participant</th>
                      <th className="py-3 px-4">Contact</th>
                      <th className="py-3 px-4">Identifiants</th>
                      <th className="py-3 px-4">Groupe (1 clic)</th>
                      <th className="py-3 px-4">Chef de groupe</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {filtered.map((p, idx) => (
                      <tr key={p.id} className="hover:bg-slate-50/80 transition">
                        <td className="py-3 px-4 text-slate-400 font-semibold">{idx + 1}</td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-900">
                            {p.lastName.toUpperCase()} {p.firstName}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-slate-600">
                          {p.phone || <span className="text-slate-300 italic">—</span>}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1.5">
                            <span className="text-slate-700 font-medium">{p.email}</span>
                            {p.emailGenerated && (
                              <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 text-[10px] font-semibold">
                                Auto
                              </span>
                            )}
                          </div>
                          {p.generatedPasswordPlain && (
                            <div className="flex items-center gap-1.5 mt-0.5 text-[11px] text-slate-500">
                              <code className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-700">
                                {p.generatedPasswordPlain}
                              </code>
                              <button
                                onClick={() => copyCredentials(p)}
                                className="text-slate-400 hover:text-emerald-700"
                                title="Copier identifiants"
                              >
                                {copiedId === p.id ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <select
                            value={p.projectCode || ''}
                            onChange={(e) => handleInlineGroupChange(p.id, e.target.value)}
                            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                              p.projectCode === 'P1'
                                ? 'bg-blue-50 text-blue-800 border-blue-200'
                                : p.projectCode === 'P2'
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                : 'bg-slate-100 text-slate-600 border-slate-200'
                            }`}
                          >
                            <option value="">Non affecté</option>
                            <option value="P1">P1 — Smart MED BOX</option>
                            <option value="P2">P2 — Smart AGRO</option>
                          </select>
                        </td>
                        <td className="py-3 px-4">
                          {p.role === 'CHEF_GROUPE' ? (
                            <button
                              onClick={() => handleRemoveChief(p)}
                              title="Cliquer pour retirer le rôle de chef"
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-200 transition"
                            >
                              <Crown className="w-3.5 h-3.5 text-amber-600" />
                              Chef {p.projectCode}
                              <X className="w-3 h-3 text-amber-700" />
                            </button>
                          ) : p.projectCode ? (
                            <button
                              onClick={() => handleAssignChief(p)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-amber-50 text-slate-600 hover:text-amber-900 border border-slate-200 hover:border-amber-200 text-[11px] font-semibold transition"
                            >
                              <Crown className="w-3 h-3" />
                              Nommer chef
                            </button>
                          ) : (
                            <span className="text-[11px] text-slate-300 italic">Affecter d'abord</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() =>
                                setEditModal({
                                  mode: 'edit',
                                  data: {
                                    id: p.id,
                                    firstName: p.firstName,
                                    lastName: p.lastName,
                                    phone: p.phone || '',
                                    email: p.emailGenerated ? '' : p.email,
                                    projectCode: p.projectCode || '',
                                  },
                                })
                              }
                              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                              title="Modifier"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDelete(p.id, `${p.firstName} ${p.lastName}`)}
                              className="p-1.5 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600"
                              title="Supprimer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Vue Cartes (Mobile toujours + Desktop si sélectionné) */}
          <div
            className={`${
              viewMode === 'table' ? 'md:hidden' : ''
            } grid grid-cols-1 md:grid-cols-2 gap-3`}
          >
            {filtered.map((p) => (
              <div
                key={p.id}
                className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-sm flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-extrabold text-sm text-slate-900">
                        {p.lastName.toUpperCase()} {p.firstName}
                      </span>
                      {p.role === 'CHEF_GROUPE' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-200">
                          <Crown className="w-3 h-3" /> Chef {p.projectCode}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 mt-1 space-y-0.5">
                      <div>Tél : {p.phone || <span className="italic text-slate-400">Non renseigné</span>}</div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span>{p.email}</span>
                        {p.emailGenerated && (
                          <span className="px-1.5 py-0.5 bg-slate-100 text-slate-500 rounded text-[10px]">
                            Auto
                          </span>
                        )}
                      </div>
                      {p.generatedPasswordPlain && (
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-700 pt-0.5">
                          <span>
                            Mdp : <code className="bg-slate-100 px-1.5 py-0.5 rounded">{p.generatedPasswordPlain}</code>
                          </span>
                          <button
                            onClick={() => copyCredentials(p)}
                            className="text-slate-400 hover:text-emerald-700"
                          >
                            {copiedId === p.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <select
                    value={p.projectCode || ''}
                    onChange={(e) => handleInlineGroupChange(p.id, e.target.value)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border ${
                      p.projectCode === 'P1'
                        ? 'bg-blue-50 text-blue-800 border-blue-200'
                        : p.projectCode === 'P2'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}
                  >
                    <option value="">Non affecté</option>
                    <option value="P1">P1 — MED BOX</option>
                    <option value="P2">P2 — AGRO</option>
                  </select>

                  <div className="flex items-center gap-1.5">
                    {p.projectCode && p.role === 'CHEF_GROUPE' && (
                      <button
                        onClick={() => handleRemoveChief(p)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-200 text-xs font-bold"
                      >
                        <Crown className="w-3.5 h-3.5" />
                        Retirer chef
                      </button>
                    )}
                    {p.projectCode && p.role !== 'CHEF_GROUPE' && (
                      <button
                        onClick={() => handleAssignChief(p)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold"
                      >
                        <Crown className="w-3.5 h-3.5" />
                        Chef
                      </button>
                    )}
                    <button
                      onClick={() =>
                        setEditModal({
                          mode: 'edit',
                          data: {
                            id: p.id,
                            firstName: p.firstName,
                            lastName: p.lastName,
                            phone: p.phone || '',
                            email: p.emailGenerated ? '' : p.email,
                            projectCode: p.projectCode || '',
                          },
                        })
                      }
                      className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(p.id, `${p.firstName} ${p.lastName}`)}
                      className="p-1.5 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Modal Ajout / Edition */}
      {editModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-scale-in">
            <div className="px-5 py-4 bg-gradient-to-r from-[#16426B] to-[#13667A] text-white flex items-center justify-between">
              <h3 className="font-bold text-sm">
                {editModal.mode === 'create' ? 'Ajouter un participant' : 'Modifier le participant'}
              </h3>
              <button onClick={() => setEditModal(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveModal} className="p-5 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Nom *</label>
                  <input
                    required
                    value={editModal.data.lastName}
                    onChange={(e) =>
                      setEditModal({ ...editModal, data: { ...editModal.data, lastName: e.target.value } })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Prénom *</label>
                  <input
                    required
                    value={editModal.data.firstName}
                    onChange={(e) =>
                      setEditModal({ ...editModal, data: { ...editModal.data, firstName: e.target.value } })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Téléphone</label>
                <input
                  value={editModal.data.phone}
                  onChange={(e) =>
                    setEditModal({ ...editModal, data: { ...editModal.data, phone: e.target.value } })
                  }
                  placeholder="77 000 00 00"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Email (laisser vide pour génération auto)
                </label>
                <input
                  type="email"
                  value={editModal.data.email}
                  onChange={(e) =>
                    setEditModal({ ...editModal, data: { ...editModal.data, email: e.target.value } })
                  }
                  placeholder="prenom.nom@zig.univ.sn"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Groupe</label>
                <select
                  value={editModal.data.projectCode}
                  onChange={(e) =>
                    setEditModal({ ...editModal, data: { ...editModal.data, projectCode: e.target.value } })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
                >
                  <option value="">Non affecté</option>
                  <option value="P1">P1 — Smart MED BOX</option>
                  <option value="P2">P2 — Smart AGRO Station</option>
                </select>
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditModal(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold"
                >
                  {busy ? 'Enregistrement...' : 'Enregistrer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Import CSV */}
      {csvModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="px-5 py-4 bg-gradient-to-r from-[#16426B] to-[#13667A] text-white flex items-center justify-between">
              <h3 className="font-bold text-sm">Importer depuis Excel / CSV</h3>
              <button onClick={() => setCsvModal(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCsvSubmit} className="p-5 space-y-4">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1">
                <div className="font-bold text-slate-800">Colonnes attendues (séparateur ; ou ,) :</div>
                <code className="block bg-white p-2 rounded border border-slate-200 text-[11px]">
                  Nom;Prénom;Téléphone;Email;Groupe(P1/P2)
                </code>
                <div className="text-[11px] text-slate-500">
                  Les emails vides génèrent automatiquement un identifiant et un mot de passe.
                </div>
              </div>

              <input
                type="file"
                accept=".csv,text/csv"
                required
                onChange={(e) => setCsvFile(e.target.files?.[0] || null)}
                className="w-full text-xs"
              />

              {csvResult && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-1">
                  <div>
                    Importés : <strong>{csvResult.importedCount}</strong> | Ignorés :{' '}
                    <strong>{csvResult.skippedCount}</strong>
                  </div>
                  {csvResult.errors?.length > 0 && (
                    <ul className="list-disc pl-4 text-red-700">
                      {csvResult.errors.map((err, i) => (
                        <li key={i}>{err}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCsvModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Fermer
                </button>
                <button
                  type="submit"
                  disabled={busy || !csvFile}
                  className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold disabled:opacity-50"
                >
                  {busy ? 'Import...' : 'Importer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
