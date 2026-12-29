import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Cpu,
  Crown,
  Download,
  FileText,
  Image as ImageIcon,
  Layers,
  Megaphone,
  Pin,
  Sprout,
  TrendingUp,
  Users,
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { downloadExcelCsv } from '../utils/excelExport';

export default function DashboardPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedProject, setExpandedProject] = useState(null);
  const [filterProject, setFilterProject] = useState('ALL');
  const [lightboxImg, setLightboxImg] = useState(null);

  const load = () => {
    setLoading(true);
    api
      .getDashboard()
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleToggleBlocker = async (blockerId) => {
    try {
      await api.toggleBlocker(blockerId);
      toast('Statut du blocage mis à jour');
      load();
    } catch (e) {
      toast(e.message, 'error');
    }
  };

  const handleExportAttendanceExcel = () => {
    const reports = data?.recentReports || [];
    if (reports.length === 0) {
      toast('Aucun rapport enregistré pour exporter les présences.', 'info');
      return;
    }
    const headers = ['Date', 'Projet', 'Exercice', 'Participant', 'Statut', 'Avancement (%)'];
    const rows = [];
    reports.forEach((r) => {
      (r.attendances || []).forEach((a) => {
        rows.push([
          r.reportDate,
          `${r.projectCode} - ${r.projectTitle}`,
          r.exerciseCode || '-',
          a.fullName,
          a.present ? 'Présent' : 'Absent',
          r.progressPercent,
        ]);
      });
    });
    downloadExcelCsv('feuille_presence_unipod.csv', headers, rows);
    toast('Feuille de présence Excel téléchargée !');
  };

  const canResolve = (projectId) => {
    if (!user) return false;
    if (user.role === 'ADMIN') return true;
    return user.role === 'CHEF_GROUPE' && user.projectId === projectId;
  };

  const severityStyles = {
    CRITIQUE: {
      badge: 'bg-red-100 text-red-800 border-red-200',
      border: 'border-l-4 border-l-red-500',
    },
    MOYEN: {
      badge: 'bg-amber-100 text-amber-800 border-amber-200',
      border: 'border-l-4 border-l-amber-500',
    },
    FAIBLE: {
      badge: 'bg-sky-100 text-sky-800 border-sky-200',
      border: 'border-l-4 border-l-sky-500',
    },
  };

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-14 bg-slate-200 rounded-xl" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-20 bg-slate-200 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="h-52 bg-slate-200 rounded-2xl" />
          <div className="h-52 bg-slate-200 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm">
        {error}
      </div>
    );
  }

  const projects = data?.projects || [];
  const openBlockers = data?.openBlockers || [];
  const announcements = data?.announcements || [];
  const allReports = data?.recentReports || [];
  const reports = allReports.filter(
    (r) => filterProject === 'ALL' || r.projectCode === filterProject
  );

  const totalMembers = projects.reduce((sum, p) => sum + (p.memberCount || 0), 0);
  const avgProgress =
    projects.length > 0
      ? Math.round(projects.reduce((s, p) => s + (p.progressPercent || 0), 0) / projects.length)
      : 0;

  const latestExerciseByProject = {};
  allReports.forEach((r) => {
    if (!latestExerciseByProject[r.projectId] && r.exerciseCode) {
      latestExerciseByProject[r.projectId] = r.exerciseCode;
    }
  });

  return (
    <div className="space-y-5">
      {/* En-tête sobre sans micro-texte */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#16426B] tracking-tight">
          Suivi des prototypes
        </h1>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleExportAttendanceExcel}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white border border-slate-300 hover:border-[#081624] text-[#081624] text-xs font-bold transition"
          >
            <Download className="w-3.5 h-3.5 text-teal-700" />
            Export Présences
          </button>
          {(user?.role === 'ADMIN' || user?.role === 'CHEF_GROUPE') && (
            <Link
              to="/rapport-quotidien"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-xs transition"
            >
              <ClipboardCheck className="w-3.5 h-3.5" />
              Rapport du jour
            </Link>
          )}
        </div>
      </div>

      {/* Bandeau 4 KPIs en léger dégradé bleu glacé */}
      <div className="rounded-2xl bg-gradient-to-r from-white via-[#F4F9FC] to-[#ECF7F9] border border-sky-200/70 border-t-[3px] border-t-[#165B7A] shadow-sm grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-sky-100 overflow-hidden animate-fade-up">
        {[
          { label: 'Avancement moyen', val: `${avgProgress}%`, icon: TrendingUp },
          { label: 'Membres affectés', val: totalMembers, icon: Users },
          { label: 'Rapports déposés', val: allReports.length, icon: Activity },
          { label: 'Blocages ouverts', val: openBlockers.length, icon: AlertTriangle },
        ].map((k) => {
          const Icon = k.icon;
          return (
            <div
              key={k.label}
              className="px-5 py-5 space-y-2 hover:bg-slate-50/70 transition"
            >
              <Icon className="w-5 h-5 text-teal-600 stroke-[1.75]" />
              <div className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight leading-none">
                {k.val}
              </div>
              <div className="text-xs text-slate-500 font-medium">{k.label}</div>
            </div>
          );
        })}
      </div>

      {/* Fil d'annonces d'atelier (dynamique) */}
      {announcements.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold text-[#16426B] flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-teal-600" />
              Annonces d&apos;atelier ({announcements.length})
            </h2>
            {user?.role === 'ADMIN' && (
              <Link
                to="/projets-admin"
                className="text-xs font-bold text-teal-700 hover:underline"
              >
                Gérer →
              </Link>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {announcements.slice(0, 4).map((a) => (
              <div
                key={a.id}
                className={`p-3.5 rounded-xl border ${
                  a.pinned
                    ? 'bg-amber-50/60 border-amber-200/80'
                    : 'bg-slate-50/70 border-slate-200/70'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  {a.pinned && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                      <Pin className="w-2.5 h-2.5" /> Épinglée
                    </span>
                  )}
                  <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[#16426B] text-[10px] font-bold">
                    {a.category}
                  </span>
                </div>
                <div className="text-xs font-bold text-[#16426B]">{a.title}</div>
                <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">{a.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Cartes Projets P1 & P2 épurées */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {projects.map((p, pIdx) => {
          const isP1 = p.code === 'P1';
          const isExpanded = expandedProject === p.id;
          const activeExCode = latestExerciseByProject[p.id];
          const activeExIndex = p.exercises?.findIndex((e) => e.code === activeExCode) ?? -1;

          return (
            <div
              key={p.id}
              className={`bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 overflow-hidden flex flex-col animate-fade-up stagger-${pIdx + 1}`}
            >
              <div className="p-5 space-y-3.5 flex-1 flex flex-col">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        isP1 ? 'bg-sky-50 text-[#16426B]' : 'bg-teal-50 text-teal-700'
                      }`}
                    >
                      {isP1 ? <Cpu className="w-5 h-5" /> : <Sprout className="w-5 h-5" />}
                    </div>
                    <div>
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-extrabold text-white ${
                          isP1 ? 'bg-[#16426B]' : 'bg-teal-600'
                        }`}
                      >
                        {p.code}
                      </span>
                      <h2 className="text-base font-extrabold text-slate-900 leading-tight mt-0.5">
                        {p.title}
                      </h2>
                    </div>
                  </div>
                  <div
                    className={`text-2xl font-black ${
                      isP1 ? 'text-[#16426B]' : 'text-teal-700'
                    }`}
                  >
                    {p.progressPercent}%
                  </div>
                </div>

                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isP1 ? 'bg-[#16426B]' : 'bg-teal-600'
                    }`}
                    style={{ width: `${p.progressPercent}%` }}
                  />
                </div>

                {/* Stepper compact EX1..EX5 */}
                {p.exercises && p.exercises.length > 0 && (
                  <div className="grid grid-cols-5 gap-1.5">
                    {p.exercises.map((ex, idx) => {
                      const isDone = activeExIndex > idx || p.progressPercent === 100;
                      const isCurrent = activeExIndex === idx && p.progressPercent < 100;
                      return (
                        <div
                          key={ex.id}
                          title={`${ex.code} : ${ex.title}`}
                          className={`py-1 rounded-lg text-center border text-[11px] font-bold ${
                            isDone
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                              : isCurrent
                              ? 'bg-amber-50 border-amber-300 text-amber-900'
                              : 'bg-slate-50 border-slate-200/80 text-slate-400'
                          }`}
                        >
                          {ex.code}
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-slate-600">
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    <strong>{p.memberCount}</strong> membres
                  </span>
                  {p.chiefName ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-[11px] font-semibold">
                      <Crown className="w-3 h-3 text-amber-500" />
                      {p.chiefName}
                    </span>
                  ) : (
                    <Link
                      to={user?.role === 'ADMIN' ? '/participants' : '#'}
                      className="text-[11px] font-semibold text-amber-700 hover:underline"
                    >
                      Chef non désigné
                    </Link>
                  )}
                </div>

                <button
                  onClick={() => setExpandedProject(isExpanded ? null : p.id)}
                  className="w-full flex items-center justify-between text-xs font-semibold text-slate-500 hover:text-slate-900 transition"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5" />
                    Voir les {p.exercises?.length || 0} exercices
                  </span>
                  {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
              </div>

              {isExpanded && (
                <div className="bg-slate-50 border-t border-slate-200 px-5 py-3.5 space-y-2">
                  {p.exercises?.map((ex) => (
                    <div key={ex.id} className="text-xs bg-white p-2.5 rounded-xl border border-slate-200/80">
                      <div className="font-bold text-slate-900">
                        <span className="text-emerald-700">{ex.code}</span> — {ex.title}
                      </div>
                      {ex.deliverable && (
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          Livrable : {ex.deliverable}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Fil d'annonces d'atelier (dynamique) */}
      {announcements.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold text-[#16426B] flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-teal-600" />
              Annonces d&apos;atelier ({announcements.length})
            </h2>
            {user?.role === 'ADMIN' && (
              <Link
                to="/projets-admin"
                className="text-xs font-bold text-teal-700 hover:underline"
              >
                Gérer →
              </Link>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {announcements.slice(0, 4).map((a) => (
              <div
                key={a.id}
                className={`p-3.5 rounded-xl border ${
                  a.pinned
                    ? 'bg-amber-50/60 border-amber-200/80'
                    : 'bg-slate-50/70 border-slate-200/70'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  {a.pinned && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                      <Pin className="w-2.5 h-2.5" /> Épinglée
                    </span>
                  )}
                  <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[#16426B] text-[10px] font-bold">
                    {a.category}
                  </span>
                </div>
                <div className="text-xs font-bold text-[#16426B]">{a.title}</div>
                <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">{a.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Blocages & Historique côte à côte sur grand écran si peu chargé, ou empilés proprement */}
      {openBlockers.length > 0 && (
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-3">
          <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-500" />
            Blocages ouverts ({openBlockers.length})
          </h2>
          <div className="space-y-2">
            {openBlockers.map((b) => {
              const st = severityStyles[b.severity] || severityStyles.MOYEN;
              return (
                <div
                  key={b.id}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3 rounded-xl border border-slate-200 bg-white ${st.border}`}
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-unipod-navy text-white">
                        {b.projectCode}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${st.badge}`}>
                        {b.severity}
                      </span>
                      <span className="text-[11px] text-slate-400">{b.reportDate}</span>
                    </div>
                    <p className="text-xs text-slate-800 font-medium">{b.description}</p>
                  </div>

                  {canResolve(b.projectId) && (
                    <button
                      onClick={() => handleToggleBlocker(b.id)}
                      className="self-start sm:self-center inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shrink-0"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Résoudre
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Historique des rapports */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-emerald-700" />
            Historique des rapports ({reports.length})
          </h2>
          <div className="flex gap-1.5 text-xs">
            {['ALL', 'P1', 'P2'].map((code) => (
              <button
                key={code}
                onClick={() => setFilterProject(code)}
                className={`px-3 py-1 rounded-lg font-bold border transition ${
                  filterProject === code
                    ? 'bg-[#16426B] text-white border-[#16426B]'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {code === 'ALL' ? 'Tous' : code}
              </button>
            ))}
          </div>
        </div>

        {reports.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-400">
            Aucun rapport quotidien enregistré pour le moment.
          </div>
        ) : (
          <div className="space-y-3">
            {reports.map((r) => {
              const presentCount = r.attendances?.filter((a) => a.present).length || 0;
              const totalAtt = r.attendances?.length || 0;
              const doneTasks = r.tasks?.filter((t) => t.completed).length || 0;
              const totalTasks = r.tasks?.length || 0;

              return (
                <div
                  key={r.id}
                  className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/50 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-extrabold text-white ${
                          r.projectCode === 'P1' ? 'bg-blue-700' : 'bg-emerald-700'
                        }`}
                      >
                        {r.projectCode}
                      </span>
                      <span className="text-sm font-bold text-slate-900">{r.reportDate}</span>
                      {r.exerciseCode && (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-900">
                          {r.exerciseCode}
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-extrabold text-emerald-700">
                      {r.progressPercent}%
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-4 text-xs text-slate-600">
                    <span>
                      Par <strong>{r.authorName}</strong>
                    </span>
                    <span>
                      Présents : <strong>{presentCount}/{totalAtt}</strong>
                    </span>
                    <span>
                      Tâches : <strong>{doneTasks}/{totalTasks}</strong>
                    </span>
                  </div>

                  {r.nextSteps && (
                    <div className="text-xs text-slate-700 bg-white p-2.5 rounded-lg border border-slate-200/70">
                      <strong>Suite :</strong> {r.nextSteps}
                    </div>
                  )}

                  {r.attachments && r.attachments.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {r.attachments.map((att) =>
                        att.contentType?.startsWith('image/') ? (
                          <button
                            key={att.id}
                            type="button"
                            onClick={() => setLightboxImg(att)}
                            className="w-20 h-14 rounded-lg overflow-hidden border border-slate-200 hover:border-emerald-500"
                          >
                            <img
                              src={att.downloadUrl}
                              alt={att.caption || att.originalName}
                              className="w-full h-full object-cover"
                            />
                          </button>
                        ) : (
                          <a
                            key={att.id}
                            href={att.downloadUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-xs font-semibold text-rose-700 transition"
                          >
                            <FileText className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                            {att.caption || att.originalName}
                          </a>
                        )
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {lightboxImg && (
        <div
          onClick={() => setLightboxImg(null)}
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl"
          >
            <img
              src={lightboxImg.downloadUrl}
              alt={lightboxImg.caption || lightboxImg.originalName}
              className="w-full max-h-[75vh] object-contain bg-slate-950"
            />
            <div className="p-3 flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-800">
                {lightboxImg.caption || lightboxImg.originalName}
              </span>
              <button
                onClick={() => setLightboxImg(null)}
                className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-slate-700"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
