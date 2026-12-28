import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckSquare,
  FileText,
  Image as ImageIcon,
  ListPlus,
  Plus,
  Save,
  Trash2,
  Upload,
  UserCheck,
  UserX,
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';

const SUGGESTED_TASKS = {
  P1: {
    EX1: [
      'Mesure ESP32 et module RTC au pied à coulisse',
      'Mesure écran LCD, LED, buzzer et bouton poussoir',
      'Fiche de mesures complétée et vérifiée',
    ],
    EX2: [
      'Esquisse et extrusion des volumes simples (ESP32, LCD, RTC)',
      'Nommage propre des composants dans Fusion 360',
    ],
    EX3: [
      'Tracé du gabarit 2 zones (4 compartiments + zone électronique)',
      'Positionnement 3D des composants sans chevauchement',
    ],
    EX4: [
      'Modélisation couvercle électronique (fenêtre LCD, LED, buzzer, bouton)',
      'Modélisation couvercle compartiments (Matin/Midi/Soir/Nuit + languette)',
    ],
    EX5: [
      'Vérification accès USB, câblage et jeux mécaniques',
      'Export captures vue de dessus et isométrique annotées',
    ],
  },
  P2: {
    EX1: [
      'Mesure bac de culture, pompe 12V et réservoir',
      'Mesure ESP32, relais, écran LCD et alimentation 12V-5A',
    ],
    EX2: [
      'Plan d’implantation à l’échelle sur la planche',
      'Séparation des cheminements eau et électricité',
    ],
    EX3: [
      'Modélisation 01_base_contreplaque (500×350×10 mm) et panneau vertical',
      'Modélisation bac de culture découpe laser 5 mm avec 4 pattes',
    ],
    EX4: [
      'Corps du boîtier électronique avec colonnettes ESP32/relais',
      'Couvercle de commande (fenêtre LCD 84×28, LED, buzzer, bouton, presse-étoupes)',
    ],
    EX5: [
      'Modélisation support pompe, clip tuyau et guide capteur',
      'Assemblage complet et contrôle final Fusion 360',
    ],
    EX6: [
      'Impression 3D du boîtier électronique',
      'Découpe laser du couvercle (gravure UniPod UASZ) et du bac de culture',
      'Montage mécanique complet de la station',
    ],
    EX7: [
      'Soudure des composants et connexions (LED, buzzer, potentiomètre, alim)',
      'Branchement des capteurs (DHT22 D5, sol A2, eau 36/27, pot. 34)',
      'Branchement des 2 relais pompes (26 et 25), LCD I2C (21/22), LED et buzzer',
      'Intégration propre et tests électriques dans le boîtier',
    ],
    EX8: [
      'Programmation lecture capteurs et logique d’arrosage/remplissage sur ESP32',
      'Mise en place des sécurités (réserve 15 %, durée max 60 s, repos 5 min)',
      'Affichage écran LCD, voyant vert, alarme buzzer et envoi Wi-Fi/MQTT',
    ],
    EX9: [
      'Création de l’application web temps réel reliée en MQTT (téléphone et PC)',
      'Affichage en direct du LCD, LED, buzzer, seuil et boutons de commande',
      'Déploiement public en ligne sur Vercel (smart-agro-station.vercel.app)',
    ],
    EX10: [
      'Essais de validation (arrosage 0–2 s, arrêt 60 s, blocage < 15 %, remplissage 90 %)',
      'Réalisation du poster scientifique et du dossier technique',
      'Préparation du pitch et de la démonstration sur stand',
    ],
  },
};

export default function DailyReportPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [projects, setProjects] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [reportDate, setReportDate] = useState(() => new Date().toISOString().slice(0, 10));

  const [reportId, setReportId] = useState(null);
  const [projectReports, setProjectReports] = useState([]);
  const [exerciseId, setExerciseId] = useState('');
  const [progressPercent, setProgressPercent] = useState(0);
  const [tasks, setTasks] = useState([]);
  const [newTaskLabel, setNewTaskLabel] = useState('');
  const [attendances, setAttendances] = useState([]);
  const [blockers, setBlockers] = useState([]);
  const [nextSteps, setNextSteps] = useState('');
  const [notes, setNotes] = useState('');
  const [attachments, setAttachments] = useState([]);

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadCaption, setUploadCaption] = useState('');

  useEffect(() => {
    Promise.all([api.getProjects(), api.getParticipants()])
      .then(([projs, parts]) => {
        setProjects(projs);
        setParticipants(parts);
        if (user?.role === 'CHEF_GROUPE' && user.projectId) {
          setSelectedProjectId(String(user.projectId));
        } else if (projs.length > 0) {
          setSelectedProjectId(String(projs[0].id));
        }
      })
      .catch((e) => toast(e.message, 'error'));
  }, [user, toast]);

  const currentProject = projects.find((p) => String(p.id) === String(selectedProjectId));
  const groupMembers = participants.filter((p) => String(p.projectId) === String(selectedProjectId));

  const formatDateFr = (iso) => {
    if (!iso || iso.length < 10) return '';
    const [y, m, d] = iso.slice(0, 10).split('-');
    return `${d}/${m}/${y}`;
  };

  const populateFromReport = (existing, members, projectObj) => {
    if (existing) {
      setReportId(existing.id);
      if (existing.reportDate) setReportDate(existing.reportDate);
      setProgressPercent(existing.progressPercent || 0);
      setTasks(existing.tasks.map((t) => ({ label: t.label, completed: t.completed })));
      setNextSteps(existing.nextSteps || '');
      setNotes(existing.notes || '');
      setBlockers(
        existing.blockers.map((b) => ({
          id: b.id,
          description: b.description,
          severity: b.severity,
          status: b.status,
        }))
      );
      setAttachments(existing.attachments || []);

      const attMap = new Map(existing.attendances.map((a) => [a.userId, a.present]));
      setAttendances(
        members.map((m) => ({
          userId: m.id,
          fullName: `${m.lastName.toUpperCase()} ${m.firstName}`,
          present: attMap.has(m.id) ? attMap.get(m.id) : true,
        }))
      );
    } else {
      setReportId(null);
      setProgressPercent(projectObj?.progressPercent || 0);
      setTasks([]);
      setNextSteps('');
      setNotes('');
      setBlockers([]);
      setAttachments([]);
      setAttendances(
        members.map((m) => ({
          userId: m.id,
          fullName: `${m.lastName.toUpperCase()} ${m.firstName}`,
          present: true,
        }))
      );
    }
  };

  const findReportForExercise = (reportsList, preferredDate, exId) => {
    // 1. D'abord sur la date actuellement sélectionnée
    const exact = reportsList.find(
      (r) =>
        r.reportDate === preferredDate &&
        String(r.exerciseId ?? '') === String(exId ?? '')
    );
    if (exact) return exact;
    // 2. Sinon, le dernier rapport enregistré pour cet exercice (quelle que soit la date)
    if (exId) {
      return reportsList.find((r) => String(r.exerciseId ?? '') === String(exId));
    }
    return null;
  };

  useEffect(() => {
    if (!selectedProjectId) return;
    api
      .getProjectReports(selectedProjectId)
      .then((reports) => {
        setProjectReports(reports);
        const defaultExId =
          exerciseId &&
          currentProject?.exercises?.some((ex) => String(ex.id) === String(exerciseId))
            ? exerciseId
            : currentProject?.exercises?.[0]?.id
            ? String(currentProject.exercises[0].id)
            : '';

        if (defaultExId !== exerciseId) {
          setExerciseId(defaultExId);
        }
        const match = findReportForExercise(reports, reportDate, defaultExId);
        populateFromReport(match, groupMembers, currentProject);
      })
      .catch((e) => toast(e.message, 'error'));
  }, [selectedProjectId, participants]);

  const handleExerciseChange = (nextExId) => {
    setExerciseId(nextExId);
    const match = findReportForExercise(projectReports, reportDate, nextExId);
    populateFromReport(match, groupMembers, currentProject);
  };

  const handleDateChange = (nextDate) => {
    setReportDate(nextDate);
    // Si un rapport est déjà chargé, on modifie simplement sa date (sans effacer le formulaire !)
    if (reportId) return;
    // Sinon (nouveau rapport non encore enregistré), on vérifie si un rapport existe déjà à cette date
    const exact = projectReports.find(
      (r) =>
        r.reportDate === nextDate &&
        String(r.exerciseId ?? '') === String(exerciseId ?? '')
    );
    if (exact) {
      populateFromReport(exact, groupMembers, currentProject);
    }
  };

  const addTask = (labelText = null) => {
    const val = (labelText ?? newTaskLabel).trim();
    if (!val) return;
    if (tasks.some((t) => t.label.toLowerCase() === val.toLowerCase())) {
      toast('Cette tâche est déjà dans la liste', 'info');
      return;
    }
    setTasks([...tasks, { label: val, completed: true }]);
    if (labelText === null) setNewTaskLabel('');
  };

  const toggleTask = (idx) => {
    setTasks(tasks.map((t, i) => (i === idx ? { ...t, completed: !t.completed } : t)));
  };

  const removeTask = (idx) => {
    setTasks(tasks.filter((_, i) => i !== idx));
  };

  const toggleAttendance = (userId) => {
    setAttendances(
      attendances.map((a) => (a.userId === userId ? { ...a, present: !a.present } : a))
    );
  };

  const addBlocker = () => {
    setBlockers([
      ...blockers,
      { id: null, description: '', severity: 'MOYEN', status: 'OUVERT' },
    ]);
  };

  const updateBlocker = (idx, field, value) => {
    setBlockers(blockers.map((b, i) => (i === idx ? { ...b, [field]: value } : b)));
  };

  const removeBlocker = (idx) => {
    setBlockers(blockers.filter((_, i) => i !== idx));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const saved = await api.saveDailyReport({
        reportId: reportId || null,
        projectId: Number(selectedProjectId),
        exerciseId: exerciseId ? Number(exerciseId) : null,
        reportDate,
        progressPercent: Number(progressPercent),
        nextSteps,
        notes,
        tasks,
        attendances: attendances.map((a) => ({ userId: a.userId, present: a.present })),
        blockers: blockers.filter((b) => b.description.trim().length > 0),
      });
      setReportId(saved.id);
      setAttachments(saved.attachments || []);
      setProjectReports((prev) => {
        const idx = prev.findIndex((r) => r.id === saved.id);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = saved;
          return copy;
        }
        return [saved, ...prev];
      });
      toast('Rapport quotidien enregistré avec succès !');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!reportId) {
      toast("Enregistrez d'abord le rapport avant de joindre une capture.", 'info');
      return;
    }
    setUploading(true);
    try {
      const att = await api.uploadReportAttachment(reportId, file, uploadCaption);
      const nextAtts = [...attachments, att];
      setAttachments(nextAtts);
      setProjectReports((prev) =>
        prev.map((r) => (r.id === reportId ? { ...r, attachments: nextAtts } : r))
      );
      setUploadCaption('');
      toast('Capture ajoutée au rapport !');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDeleteAttachment = async (attId) => {
    try {
      await api.deleteAttachment(attId);
      const nextAtts = attachments.filter((a) => a.id !== attId);
      setAttachments(nextAtts);
      setProjectReports((prev) =>
        prev.map((r) => (r.id === reportId ? { ...r, attachments: nextAtts } : r))
      );
      toast('Pièce jointe supprimée');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const selectedExercise = currentProject?.exercises?.find(
    (ex) => String(ex.id) === String(exerciseId)
  );
  const suggestions =
    (currentProject &&
      selectedExercise &&
      SUGGESTED_TASKS[currentProject.code]?.[selectedExercise.code]) ||
    [];

  const presentCount = attendances.filter((a) => a.present).length;
  const attendancePct =
    attendances.length > 0 ? Math.round((presentCount / attendances.length) * 100) : 0;

  return (
    <form onSubmit={handleSave} className="space-y-5 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-xl font-extrabold text-slate-900">Rapport quotidien</h1>
        <button
          type="submit"
          disabled={saving || !selectedProjectId}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold shadow-sm disabled:opacity-50 transition"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Enregistrement...' : 'Enregistrer'}
        </button>
      </div>

      {/* Groupe & Date */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">Projet / Groupe</label>
          <select
            value={selectedProjectId}
            disabled={user?.role === 'CHEF_GROUPE'}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm font-semibold border border-slate-300 rounded-xl bg-white disabled:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.code} — {p.title}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">Date de la séance</label>
          <input
            type="date"
            required
            value={reportDate}
            onChange={(e) => handleDateChange(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm font-semibold border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          {reportId && (
            <p className="mt-1 text-[11px] text-slate-500">
              Vous pouvez modifier cette date puis cliquer sur <strong>Enregistrer</strong> pour la mettre à jour.
            </p>
          )}
        </div>
      </div>

      {/* Exercice & Avancement */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            Exercice / Étape en cours
          </label>
          <select
            value={exerciseId}
            onChange={(e) => handleExerciseChange(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm font-medium border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="">-- Sélectionner un exercice --</option>
            {currentProject?.exercises?.map((ex) => {
              const savedForEx = projectReports.find(
                (r) => String(r.exerciseId ?? '') === String(ex.id)
              );
              return (
                <option key={ex.id} value={ex.id}>
                  {ex.code} — {ex.title}{' '}
                  {savedForEx ? `✓ (${formatDateFr(savedForEx.reportDate)})` : ''}
                </option>
              );
            })}
          </select>
          {selectedExercise && (
            <div className="mt-2.5 p-3 rounded-xl bg-emerald-50/70 border border-emerald-200/80 text-xs text-slate-700 space-y-1">
              <div>
                <strong className="text-slate-900">Objectif :</strong> {selectedExercise.objective}
              </div>
              <div className="text-emerald-800 font-semibold">
                Livrable attendu : {selectedExercise.deliverable}
              </div>
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-bold text-slate-700">
              Pourcentage d'avancement global du projet
            </label>
            <span className="px-2.5 py-0.5 rounded-lg bg-emerald-50 text-emerald-800 text-sm font-extrabold border border-emerald-200">
              {progressPercent}%
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="5"
            value={progressPercent}
            onChange={(e) => setProgressPercent(Number(e.target.value))}
            className="w-full accent-emerald-600 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-400 font-semibold mt-1">
            <span>0%</span>
            <span>25%</span>
            <span>50%</span>
            <span>75%</span>
            <span>100%</span>
          </div>
        </div>
      </div>

      {/* Tâches réalisées + Suggestions en 1 clic */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-3.5">
        <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
          <CheckSquare className="w-4 h-4 text-emerald-600" />
          Tâches réalisées ({tasks.filter((t) => t.completed).length}/{tasks.length})
        </h2>

        {suggestions.length > 0 && (
          <div className="space-y-1.5">
            <div className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
              <ListPlus className="w-3.5 h-3.5 text-teal-600" />
              Ajout rapide pour {selectedExercise?.code} :
            </div>
            <div className="flex flex-wrap gap-1.5">
              {suggestions.map((sug, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => addTask(sug)}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 hover:border-emerald-200 border border-slate-200 text-[11px] font-medium text-slate-700 transition"
                >
                  + {sug}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-2">
          <input
            type="text"
            value={newTaskLabel}
            onChange={(e) => setNewTaskLabel(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addTask();
              }
            }}
            placeholder="Ajouter une tâche personnalisée..."
            className="flex-1 px-3.5 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <button
            type="button"
            onClick={() => addTask()}
            className="px-4 py-2 rounded-xl bg-[#16426B] hover:bg-[#13667A] text-white text-xs font-bold inline-flex items-center gap-1"
          >
            <Plus className="w-4 h-4" /> Ajouter
          </button>
        </div>

        {tasks.length === 0 ? (
          <p className="text-xs text-slate-400">Aucune tâche cochée pour cette séance.</p>
        ) : (
          <div className="space-y-2">
            {tasks.map((t, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200"
              >
                <label className="flex items-center gap-2.5 text-sm text-slate-800 cursor-pointer flex-1">
                  <input
                    type="checkbox"
                    checked={t.completed}
                    onChange={() => toggleTask(idx)}
                    className="w-4 h-4 accent-emerald-600 rounded"
                  />
                  <span className={t.completed ? 'font-medium' : 'text-slate-400 line-through'}>
                    {t.label}
                  </span>
                </label>
                <button
                  type="button"
                  onClick={() => removeTask(idx)}
                  className="text-slate-400 hover:text-red-600 p-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Feuille d'appel interactive */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-emerald-700" />
            Appel du groupe — {presentCount}/{attendances.length} présents ({attendancePct}%)
          </h2>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setAttendances(attendances.map((a) => ({ ...a, present: true })))}
              className="text-xs text-emerald-700 font-bold hover:underline"
            >
              Tous présents
            </button>
            <span className="text-slate-300">|</span>
            <button
              type="button"
              onClick={() => setAttendances(attendances.map((a) => ({ ...a, present: false })))}
              className="text-xs text-slate-500 font-semibold hover:underline"
            >
              Réinitialiser
            </button>
          </div>
        </div>

        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-emerald-500 rounded-full transition-all"
            style={{ width: `${attendancePct}%` }}
          />
        </div>

        {attendances.length === 0 ? (
          <p className="text-xs text-slate-400">Aucun membre affecté à ce groupe.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {attendances.map((a) => (
              <button
                type="button"
                key={a.userId}
                onClick={() => toggleAttendance(a.userId)}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-xs font-bold transition ${
                  a.present
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900 hover:bg-emerald-100'
                    : 'bg-red-50 border-red-200 text-red-800 hover:bg-red-100'
                }`}
              >
                <span className="truncate">{a.fullName}</span>
                <span className="inline-flex items-center gap-1 shrink-0 ml-2">
                  {a.present ? (
                    <>
                      <UserCheck className="w-3.5 h-3.5" /> Présent
                    </>
                  ) : (
                    <>
                      <UserX className="w-3.5 h-3.5" /> Absent
                    </>
                  )}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Blocages */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-500" />
            Blocages rencontrés
          </h2>
          <button
            type="button"
            onClick={addBlocker}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-red-50 text-red-700 border border-red-200 text-xs font-bold hover:bg-red-100 transition"
          >
            <Plus className="w-3.5 h-3.5" /> Signaler un blocage
          </button>
        </div>

        {blockers.length === 0 ? (
          <p className="text-xs text-slate-400">Aucun blocage signalé pour cette séance.</p>
        ) : (
          <div className="space-y-3">
            {blockers.map((b, idx) => (
              <div key={idx} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <textarea
                  rows={2}
                  value={b.description}
                  onChange={(e) => updateBlocker(idx, 'description', e.target.value)}
                  placeholder="Décrire le problème technique, de cote ou de composant..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl bg-white"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-2">
                    <select
                      value={b.severity}
                      onChange={(e) => updateBlocker(idx, 'severity', e.target.value)}
                      className="px-2.5 py-1.5 text-xs font-bold border border-slate-300 rounded-lg bg-white"
                    >
                      <option value="FAIBLE">Gravité : Faible</option>
                      <option value="MOYEN">Gravité : Moyen</option>
                      <option value="CRITIQUE">Gravité : Critique</option>
                    </select>
                    <select
                      value={b.status}
                      onChange={(e) => updateBlocker(idx, 'status', e.target.value)}
                      className="px-2.5 py-1.5 text-xs font-bold border border-slate-300 rounded-lg bg-white"
                    >
                      <option value="OUVERT">Statut : Ouvert</option>
                      <option value="RESOLU">Statut : Résolu</option>
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeBlocker(idx)}
                    className="text-xs text-red-600 font-semibold hover:underline inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Retirer
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Prochaines étapes & Notes */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">Prochaines étapes</label>
          <textarea
            rows={3}
            value={nextSteps}
            onChange={(e) => setNextSteps(e.target.value)}
            placeholder="Actions prévues pour la prochaine séance..."
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">Notes d'atelier</label>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Observations, tolérances mécaniques, matériel requis..."
            className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>

      {/* Captures Fusion 360 & Documents PDF */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-3.5">
        <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
          <ImageIcon className="w-4 h-4 text-emerald-700" />
          Captures Fusion 360 & Documents PDF ({attachments.length})
        </h2>

        {!reportId ? (
          <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 p-3 rounded-xl font-medium">
            Enregistrez d'abord le rapport ci-dessus pour débloquer l'ajout de captures d'écran Fusion 360 ou de fichiers PDF.
          </p>
        ) : (
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={uploadCaption}
              onChange={(e) => setUploadCaption(e.target.value)}
              placeholder="Légende (ex: Vue de dessus boîtier ou Plan côté PDF)"
              className="flex-1 px-3.5 py-2 text-xs border border-slate-300 rounded-xl"
            />
            <label className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#16426B] hover:bg-[#13667A] text-white text-xs font-bold cursor-pointer transition">
              <Upload className="w-3.5 h-3.5" />
              {uploading ? 'Envoi...' : 'Joindre image / PDF'}
              <input
                type="file"
                accept="image/*,application/pdf,.pdf"
                className="hidden"
                onChange={handleFileUpload}
                disabled={uploading}
              />
            </label>
          </div>
        )}

        {attachments.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            {attachments.map((att) => {
              const isPdf =
                att.contentType === 'application/pdf' ||
                att.originalName?.toLowerCase().endsWith('.pdf');
              return (
                <div key={att.id} className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                  {att.contentType?.startsWith('image/') ? (
                    <img
                      src={att.downloadUrl}
                      alt={att.caption || att.originalName}
                      className="w-full h-36 object-cover bg-white"
                    />
                  ) : isPdf ? (
                    <a
                      href={att.downloadUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full h-36 bg-rose-50/70 hover:bg-rose-50 flex flex-col items-center justify-center gap-1.5 text-rose-700 transition"
                    >
                      <FileText className="w-9 h-9" />
                      <span className="text-[11px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-rose-100">
                        Document PDF
                      </span>
                    </a>
                  ) : null}
                  <div className="p-2.5 flex items-center justify-between gap-2 text-xs">
                    <a
                      href={att.downloadUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="truncate text-unipod-navy font-semibold hover:underline"
                    >
                      {att.caption || att.originalName}
                    </a>
                    <button
                      type="button"
                      onClick={() => handleDeleteAttachment(att.id)}
                      className="text-slate-400 hover:text-red-600 shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </form>
  );
}
