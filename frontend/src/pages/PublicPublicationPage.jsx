import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Cpu,
  Download,
  Droplets,
  ExternalLink,
  Eye,
  FileText,
  Layers,
  LogIn,
  Menu,
  Play,
  Printer,
  Quote,
  Ruler,
  ShieldCheck,
  Sprout,
  TrendingUp,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { api, resolveApiUrl } from '../api/client';
import { useAuth } from '../context/AuthContext';
import UniPodLogo from '../components/UniPodLogo';
import {
  ARTICLE_SECTIONS as SECTIONS,
  NAV_TABS,
  TAB_HEROES,
  HERO_SLIDES,
  PROJECT_SPECS,
  TESTIMONIALS,
  ALL_GALLERY_PHOTOS,
  GALLERY_VIDEOS,
} from '../data/showcaseData';

const DEFAULT_OVERVIEW = [
  {
    projectId: 1,
    projectCode: 'P1',
    projectTitle: 'Smart MED BOX',
    projectDescription:
      'Boîtier électronique de rappel de médicaments : ESP32, RTC DS3231, écran LCD, LED/buzzer et 4 compartiments Matin/Midi/Soir/Nuit modélisés sous Fusion 360.',
    progressPercent: 0,
    memberCount: 7,
    reportsCount: 0,
    chiefName: null,
  },
  {
    projectId: 2,
    projectCode: 'P2',
    projectTitle: 'Smart AGRO Station',
    projectDescription:
      'Station d’arrosage autonome : support bois en L, bac de culture découpe laser 5 mm, pompe 12 V, capteur d’humidité du sol et boîtier électronique étanche.',
    progressPercent: 0,
    memberCount: 8,
    reportsCount: 0,
    chiefName: null,
  },
];

export default function PublicPublicationPage() {
  const { projectCode } = useParams();
  const { user } = useAuth();
  const [overview, setOverview] = useState(DEFAULT_OVERVIEW);
  const [article, setArticle] = useState(null);
  const [slideIdx, setSlideIdx] = useState(0);
  const [activePage, setActivePage] = useState('home'); // 'home' | 'projets' | 'cahier' | 'galerie'
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const [activeSpec, setActiveSpec] = useState('P1');
  const [specTab, setSpecTab] = useState('cotes'); // 'cotes' | 'exercices' | 'pdf'
  const [pdfModal, setPdfModal] = useState(null);
  const [galleryTab, setGalleryTab] = useState('photos'); // 'photos' | 'videos'
  const [showAllPhotos, setShowAllPhotos] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [failedPhotos, setFailedPhotos] = useState({});
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [loading, setLoading] = useState(Boolean(projectCode));
  const [error, setError] = useState('');

  // Morphing header au scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Auto-rotation douce du Hero carousel sur Accueil uniquement
  useEffect(() => {
    if (projectCode || activePage !== 'home') return;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [projectCode, activePage]);

  useEffect(() => {
    setError('');
    if (projectCode) {
      setLoading(true);
      api
        .getPublicProject(projectCode)
        .then(setArticle)
        .catch((e) => setError(e.message))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
      // Hydratation silencieuse depuis l'API sans bloquer l'affichage immédiat de la vitrine
      api
        .getPublicOverview()
        .then((data) => {
          if (Array.isArray(data) && data.length > 0) setOverview(data);
        })
        .catch(() => {
          // On conserve DEFAULT_OVERVIEW pendant le réveil éventuel du backend
        });
    }
  }, [projectCode]);

  const markPhotoFailed = (src) => {
    setFailedPhotos((prev) => ({ ...prev, [src]: true }));
  };

  const selectTab = (tabId) => {
    setActivePage(tabId);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const buildSpecFromItem = (item, idx = 0) => {
    const fallback = PROJECT_SPECS[item.projectCode] || PROJECT_SPECS.P1;
    const rawPhoto = item.photoUrl || fallback.photo;
    const rawPdf = item.pdf || fallback.pdf;
    return {
      code: item.projectCode,
      num: String(item.displayOrder ?? idx + 1).padStart(2, '0'),
      category: item.category || fallback.category,
      badge: item.badge || fallback.badge,
      name: item.projectTitle || fallback.name,
      photo: rawPhoto ? resolveApiUrl(rawPhoto) : fallback.photo,
      pdf: rawPdf
        ? {
            ...rawPdf,
            url: resolveApiUrl(rawPdf.url),
          }
        : fallback.pdf,
      tags: item.tags && item.tags.length > 0 ? item.tags : fallback.tags,
      architecture:
        item.architecture && item.architecture.length > 0
          ? item.architecture
          : fallback.architecture,
      highlights:
        item.highlights && item.highlights.length > 0 ? item.highlights : fallback.highlights,
      controls: item.controls && item.controls.length > 0 ? item.controls : fallback.controls,
      exercises:
        item.exercises && item.exercises.length > 0
          ? item.exercises.map((ex) => ({
              code: ex.code,
              title: ex.title,
              detail: ex.objective || '',
              deliverable: ex.deliverable || '',
            }))
          : fallback.exercises,
    };
  };

  const dynamicSpecs = overview.map((item, idx) => buildSpecFromItem(item, idx));
  const activeSpecIdx = Math.max(
    0,
    dynamicSpecs.findIndex((s) => s.code === activeSpec)
  );
  const spec = dynamicSpecs[activeSpecIdx] || PROJECT_SPECS.P1;
  const totalExercisesCount = dynamicSpecs.reduce((sum, s) => sum + (s.exercises?.length || 0), 0);
  const currentSlide =
    activePage === 'home' ? HERO_SLIDES[slideIdx] : TAB_HEROES[activePage] || HERO_SLIDES[0];
  const showProjets = activePage === 'home' || activePage === 'projets';
  const showCahier = activePage === 'home' || activePage === 'cahier';
  const showGalerie = activePage === 'home' || activePage === 'galerie';
  const avgProgress =
    overview.length > 0
      ? Math.round(overview.reduce((s, p) => s + (p.progressPercent || 0), 0) / overview.length)
      : 0;
  const totalMembers = overview.reduce((s, p) => s + (p.memberCount || 0), 0) || 18;

  return (
    <div className="min-h-screen bg-white flex flex-col text-[#0B1E30]">
      {/* Morphing Dual-State Header (Full-width dark -> Floating centered pill on scroll) */}
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 no-print ${
          scrolled ? 'pt-3 px-4' : 'pt-0 px-0'
        }`}
      >
        <div
          className={`mx-auto transition-all duration-300 flex items-center justify-between ${
            scrolled
              ? 'max-w-2xl h-14 px-4 rounded-full bg-white/95 backdrop-blur-xl border border-slate-200/90 shadow-xl'
              : 'max-w-full h-16 px-4 sm:px-8 bg-white border-b border-slate-200/80'
          }`}
        >
          <Link to={user ? '/public' : '/'} onClick={() => selectTab('home')}>
            <UniPodLogo />
          </Link>

          {!scrolled && !projectCode && (
            <nav className="hidden md:flex items-center gap-6 text-xs font-bold text-slate-600">
              {NAV_TABS.map((tab) => {
                const isActive = activePage === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => selectTab(tab.id)}
                    className={`py-5 -mb-px transition ${
                      isActive
                        ? 'text-teal-700 border-b-2 border-teal-600'
                        : 'border-b-2 border-transparent hover:text-[#16426B]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          )}

          <div className="flex items-center gap-2">
            {projectCode && article && (
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold transition"
              >
                <Printer className="w-3.5 h-3.5" />
                PDF
              </button>
            )}

            <Link
              to={user ? '/' : '/login'}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition"
            >
              {user ? (
                <>
                  Atelier <ArrowRight className="w-3.5 h-3.5" />
                </>
              ) : (
                <>
                  <LogIn className="w-3.5 h-3.5" /> Connexion
                </>
              )}
            </Link>

            {scrolled && (
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
                aria-label="Menu"
              >
                {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            )}
          </div>
        </div>

        {/* Dropdown menu quand la pilule flottante est ouverte */}
        {scrolled && menuOpen && !projectCode && (
          <div className="max-w-xs mx-auto mt-2 p-2 rounded-2xl bg-white/95 backdrop-blur-xl border border-slate-200 shadow-2xl text-slate-800 space-y-1 animate-scale-in">
            {NAV_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => selectTab(tab.id)}
                className={`w-full text-left block px-4 py-2.5 rounded-xl text-xs font-bold transition ${
                  activePage === tab.id
                    ? 'bg-teal-50 text-teal-800'
                    : 'text-slate-700 hover:bg-slate-50 hover:text-[#16426B]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Spacer pour le header fixe */}
      <div className="h-16 no-print" />

      {loading ? (
        <div className="flex-1 py-28 text-center text-sm text-slate-400 animate-pulse">
          Chargement...
        </div>
      ) : error ? (
        <div className="flex-1 max-w-3xl mx-auto p-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3 shadow-sm">
            <p className="text-sm font-medium text-slate-700">{error}</p>
            <Link
              to={user ? '/public' : '/'}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Retour
            </Link>
          </div>
        </div>
      ) : projectCode && article ? (
        /* Vue Article Scientifique Public */
        <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-10">
          <article className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-12 shadow-sm print-container space-y-6 animate-fade-up">
            <div className="no-print">
              <Link
                to={user ? '/public' : '/'}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 hover:underline"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Retour à la vitrine
              </Link>
            </div>

            <header className="border-b-2 border-[#081624] pb-6 text-center space-y-2.5">
              <h1 className="text-xl sm:text-3xl font-extrabold text-[#081624] leading-tight">
                {article.title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 italic">{article.authorsText}</p>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[11px] font-bold text-slate-600">
                <span>
                  {article.projectCode} — {article.projectTitle}
                </span>
                <span>•</span>
                <span>{article.progressPercent}%</span>
              </div>
            </header>

            {SECTIONS.map((sec) => (
              <section key={sec.key} className="space-y-2 page-break-inside-avoid">
                <h2 className="text-sm font-extrabold uppercase tracking-wide text-[#081624] border-b border-slate-100 pb-1">
                  {sec.label}
                </h2>
                <div className="markdown-body text-slate-700 text-sm leading-relaxed">
                  <ReactMarkdown>{article[sec.key] || '_Non renseigné_'}</ReactMarkdown>
                </div>
              </section>
            ))}

            {article.attachments?.length > 0 && (
              <section className="space-y-3 page-break-inside-avoid">
                <h2 className="text-sm font-extrabold uppercase tracking-wide text-[#081624] border-b border-slate-100 pb-1">
                  Figures & Documents PDF
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {article.attachments.map((att, idx) => {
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
                              Consulter le PDF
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
        </main>
      ) : (
        <main className="flex-1">
          {/* ============================================================== */}
          {/* BAND 1 : FULL-BLEED ASYMMETRIC HERO CAROUSEL (DARK)            */}
          {/* ============================================================== */}
          <section className="relative bg-[#16426B] text-white min-h-[540px] sm:min-h-[600px] flex flex-col justify-between overflow-hidden">
            {/* Fond photo ou vidéo plein écran (sauf slide portrait cadrée à droite) */}
            {currentSlide.mediaType === 'video' ? (
              <video
                key={currentSlide.mediaSrc}
                src={currentSlide.mediaSrc}
                autoPlay
                muted
                loop
                playsInline
                className="absolute inset-0 w-full h-full object-cover opacity-90"
              />
            ) : currentSlide.mediaType === 'image' && !failedPhotos[currentSlide.mediaSrc] ? (
              <img
                key={currentSlide.mediaSrc}
                src={currentSlide.mediaSrc}
                alt=""
                onError={() => markPhotoFailed(currentSlide.mediaSrc)}
                className={`absolute inset-0 w-full h-full object-cover ${currentSlide.objectPosition || 'object-center'} opacity-90 transition-opacity duration-700`}
              />
            ) : null}
            <div
              className={`absolute inset-0 bg-gradient-to-r ${currentSlide.accent}`}
            />

            {/* Corps principal du Hero */}
            <div className="relative z-10 max-w-6xl w-full mx-auto px-4 sm:px-8 pt-12 pb-8 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Contenu gauche avec révélation mot-par-mot */}
              <div key={`${activePage}-${slideIdx}`} className="lg:col-span-7 space-y-5">
                <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.05] flex flex-wrap gap-x-3.5 gap-y-1">
                  {currentSlide.title.map((word, idx) => (
                    <span
                      key={idx}
                      className="animate-word"
                      style={{ animationDelay: `${idx * 65}ms` }}
                    >
                      {word}
                    </span>
                  ))}
                </h1>

                <p className="text-sm sm:text-base text-slate-200 max-w-xl leading-relaxed animate-fade-up stagger-2">
                  {currentSlide.subtitle}
                </p>

                <div className="flex flex-wrap items-center gap-5 pt-2 animate-fade-up stagger-3">
                  <a
                    href={currentSlide.ctaHref}
                    className="group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-extrabold shadow-lg transition"
                  >
                    {currentSlide.ctaLabel}
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </a>
                  <a
                    href="#fiches"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-200 hover:text-teal-300 underline underline-offset-4 transition"
                  >
                    Cahier technique <ArrowDown className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {/* Droite : Carte éditoriale sobre */}
              <div className="lg:col-span-5 relative flex flex-col items-center lg:items-end justify-end min-h-[160px] lg:min-h-[340px]">
                <div className="w-full sm:w-64 p-5 rounded-2xl bg-[#16426B]/85 border border-white/15 backdrop-blur-md shadow-2xl">
                  <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-teal-200">
                    {currentSlide.glassEyebrow}
                  </div>
                  <div className="text-lg font-bold text-white mt-1.5">
                    {currentSlide.glassTitle}
                  </div>
                  <div className="w-12 h-1 rounded-full bg-teal-400 mt-3.5" />
                </div>
              </div>
            </div>

            {/* Barre utilitaire basse du Hero */}
            <div className="relative z-10 max-w-6xl w-full mx-auto px-4 sm:px-8 pb-6 pt-4 border-t border-white/10 flex items-center justify-between gap-4">
              <a
                href={currentSlide.ctaHref}
                className="inline-flex items-center gap-3 text-xs font-semibold text-slate-200 hover:text-white group transition"
              >
                <span className="w-9 h-9 rounded-full border border-white/25 flex items-center justify-center group-hover:border-teal-400 group-hover:text-teal-400 transition">
                  <ArrowDown className="w-4 h-4" />
                </span>
                <span className="hidden sm:inline">{currentSlide.ctaLabel}</span>
              </a>

              {activePage === 'home' ? (
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5">
                    {HERO_SLIDES.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSlideIdx(idx)}
                        aria-label={`Slide ${idx + 1}`}
                        className={`h-1 rounded-full transition-all ${
                          idx === slideIdx ? 'w-8 bg-teal-400' : 'w-3 bg-white/30 hover:bg-white/60'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs font-mono font-bold text-slate-200">
                    0{slideIdx + 1} / 0{HERO_SLIDES.length}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() =>
                        setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
                      }
                      className="w-9 h-9 rounded-full border border-white/25 hover:bg-teal-500 hover:border-teal-500 hover:text-slate-950 flex items-center justify-center transition"
                      aria-label="Précédent"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)}
                      className="w-9 h-9 rounded-full border border-white/25 hover:bg-teal-500 hover:border-teal-500 hover:text-slate-950 flex items-center justify-center transition"
                      aria-label="Suivant"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => selectTab('home')}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-200 hover:text-teal-300 transition"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Retour à l’accueil
                </button>
              )}
            </div>
          </section>

          {/* ============================================================== */}
          {/* BAND 2 : TWO STACKED 50/50 SPLIT SHOWCASE CARDS (LIGHT)        */}
          {/* ============================================================== */}
          {showProjets && (
          <>
          <section id="projets" className="bg-white py-16 sm:py-24">
            <div className="max-w-6xl mx-auto px-4 sm:px-8 space-y-12">
              {/* En-tête asymétrique épuré */}
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#16426B] leading-[1.08] max-w-xl">
                  Deux prototypes.{' '}
                  <span className="relative inline-block">
                    <span className="relative z-10">Un atelier.</span>
                    <span className="absolute left-0 bottom-1 w-full h-3 bg-teal-300/50 -z-0 rounded-sm" />
                  </span>
                </h2>

                <a
                  href="#fiches"
                  className="inline-flex items-center gap-2 text-xs font-extrabold text-[#081624] hover:text-teal-700 underline underline-offset-4 transition shrink-0"
                >
                  Consulter le cahier technique <ArrowRight className="w-4 h-4" />
                </a>
              </div>

              {/* Cartes Split 50/50 empilées (Style Pathway 01 & 02) */}
              <div className="space-y-8">
                {overview.map((item, idx) => {
                  const isP1 = idx % 2 === 0;
                  const sp = dynamicSpecs[idx] || buildSpecFromItem(item, idx);
                  const hasPhoto = sp.photo && !failedPhotos[sp.photo];

                  return (
                    <div
                      key={item.projectId}
                      className={`group rounded-3xl overflow-hidden border border-slate-200/90 shadow-md hover:shadow-2xl transition-all duration-500 grid grid-cols-1 lg:grid-cols-12 animate-card-enter stagger-${idx + 1}`}
                    >
                      {/* Moitié gauche : Visuel / Photo + Badge pilule + Grand chiffre 01/02 */}
                      <div
                        className={`lg:col-span-6 relative min-h-[260px] sm:min-h-[320px] flex items-center justify-center overflow-hidden ${
                          isP1
                            ? 'bg-gradient-to-br from-[#0F2C4C] via-[#123A5C] to-[#0D9488]'
                            : 'bg-gradient-to-br from-[#0B2E28] via-[#0F5D4E] to-[#10B981]'
                        }`}
                      >
                        {hasPhoto ? (
                          <img
                            src={sp.photo}
                            alt={item.projectTitle}
                            onError={() => markPhotoFailed(sp.photo)}
                            className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                          />
                        ) : (
                          <div className="relative z-10 flex flex-col items-center gap-3 text-white/90 animate-float-slow">
                            <div className="w-20 h-20 rounded-2xl bg-white/15 border border-white/25 backdrop-blur-md flex items-center justify-center shadow-xl">
                              {isP1 ? <Cpu className="w-10 h-10" /> : <Sprout className="w-10 h-10" />}
                            </div>
                            <span className="text-xs font-mono tracking-wider uppercase text-white/75">
                              {isP1 ? 'ESP32 · RTC · LCD · 4 CASES' : 'POMPE 12V · LASER 5MM · CAPTEUR'}
                            </span>
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/15 pointer-events-none" />

                        {/* Pilule blanche haut-gauche */}
                        <div className="absolute top-5 left-5 z-20 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white text-[#081624] text-xs font-extrabold shadow-md">
                          {isP1 ? (
                            <Cpu className="w-3.5 h-3.5 text-teal-600" />
                          ) : (
                            <Sprout className="w-3.5 h-3.5 text-emerald-600" />
                          )}
                          {sp.badge}
                        </div>

                        {/* Grand chiffre 01 / 02 bas-droite */}
                        <div className="absolute bottom-2 right-5 z-20 text-7xl sm:text-8xl font-black text-white/90 leading-none tracking-tighter select-none drop-shadow">
                          {sp.num}
                        </div>
                      </div>

                      {/* Moitié droite : Surface bleu océan lumineux */}
                      <div className="lg:col-span-6 bg-[#13324D] text-white p-7 sm:p-10 flex flex-col justify-between gap-6">
                        <div className="space-y-4">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-teal-400">
                              PROJET {sp.num} / {sp.category}
                            </span>
                            {item.published ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-teal-500/20 border border-teal-400/30 text-teal-300 text-[11px] font-bold">
                                <CheckCircle2 className="w-3 h-3" /> Publié
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 text-slate-300 text-[11px] font-semibold">
                                <Clock className="w-3 h-3" /> En cours
                              </span>
                            )}
                          </div>

                          <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                            {item.projectTitle}
                          </h3>

                          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                            {item.published && item.abstractText
                              ? item.abstractText
                              : item.description}
                          </p>

                          {/* Barre d'avancement */}
                          <div className="space-y-1.5 pt-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-slate-400 inline-flex items-center gap-1.5">
                                <Users className="w-3.5 h-3.5 text-teal-400" />
                                {item.memberCount} membres
                              </span>
                              <span className="font-extrabold text-teal-300">
                                {item.progressPercent}%
                              </span>
                            </div>
                            <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-teal-400 to-emerald-400 rounded-full transition-all duration-700"
                                style={{ width: `${item.progressPercent}%` }}
                              />
                            </div>
                          </div>
                        </div>

                        {/* Ligne d'action basse avec bouton circulaire teal */}
                        <div className="pt-5 border-t border-white/10 flex items-center justify-between gap-4">
                          {item.published ? (
                            <Link
                              to={`/public/${item.projectCode}`}
                              className="w-full flex items-center justify-between group/btn"
                            >
                              <span className="text-xs sm:text-sm font-bold text-white group-hover/btn:text-teal-300 transition">
                                Lire la restitution &amp; PDF
                              </span>
                              <span className="w-11 h-11 rounded-full bg-teal-500 group-hover/btn:bg-teal-400 text-slate-950 flex items-center justify-center shadow-lg transition">
                                <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-0.5 transition-transform" />
                              </span>
                            </Link>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setActiveSpec(item.projectCode);
                                document.getElementById('fiches')?.scrollIntoView({ behavior: 'smooth' });
                              }}
                              className="w-full flex items-center justify-between group/btn text-left"
                            >
                              <span className="text-xs sm:text-sm font-bold text-slate-200 group-hover/btn:text-teal-300 transition">
                                Voir les cotes &amp; exercices CAO
                              </span>
                              <span className="w-11 h-11 rounded-full bg-teal-500 group-hover/btn:bg-teal-400 text-slate-950 flex items-center justify-center shadow-lg transition">
                                <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-0.5 transition-transform" />
                              </span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* ============================================================== */}
          {/* BAND 3 : 4-COLUMN BORDERED METRICS STRIP (LIGHT SLATE)         */}
          {/* ============================================================== */}
          <section id="stats" className="bg-[#F2F6F8] text-[#0F2537] py-16 sm:py-20 border-y border-slate-200/80">
            <div className="max-w-6xl mx-auto px-4 sm:px-8 space-y-10">
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#16426B]">
                Un suivi concret, étape par étape.
              </h2>

              <div className="rounded-2xl border border-slate-200 bg-white shadow-sm grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-100 overflow-hidden">
                {[
                  { icon: Cpu, value: String(overview.length).padStart(2, '0'), label: 'Prototypes actifs' },
                  { icon: Users, value: String(totalMembers), label: 'Participants' },
                  { icon: Layers, value: String(totalExercisesCount), label: 'Exercices Fusion 360' },
                  { icon: TrendingUp, value: `${avgProgress}%`, label: 'Avancement moyen' },
                ].map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div
                      key={stat.label}
                      className="p-7 sm:p-8 space-y-3 hover:bg-slate-50/80 transition"
                    >
                      <Icon className="w-6 h-6 text-teal-600 stroke-[1.75]" />
                      <div className="text-3xl sm:text-4xl font-black tracking-tight text-[#0F2537]">
                        {stat.value}
                      </div>
                      <div className="text-xs font-medium text-slate-500">{stat.label}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
          </>
          )}

          {/* ============================================================== */}
          {/* BAND 4 : ASYMMETRIC SPLIT CAHIER TECHNIQUE (LIGHT, 35% / 65%)  */}
          {/* ============================================================== */}
          {showCahier && (
          <section id="fiches" className="bg-white py-16 sm:py-24">
            <div className="max-w-6xl mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              {/* Colonne gauche (~35%) */}
              <div className="lg:col-span-4 space-y-5">
                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#16426B] leading-tight">
                  Cotes réelles &amp; Exercices.
                </h2>

                {/* Contrôles circulaires dynamiques */}
                <div className="flex items-center gap-3 pt-1">
                  <button
                    onClick={() => {
                      const prevIdx = (activeSpecIdx - 1 + dynamicSpecs.length) % dynamicSpecs.length;
                      setActiveSpec(dynamicSpecs[prevIdx].code);
                    }}
                    className="w-11 h-11 rounded-full border border-slate-300 text-slate-600 hover:border-teal-600 hover:bg-teal-600 hover:text-white flex items-center justify-center transition"
                    aria-label="Projet précédent"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-xs font-mono font-bold text-slate-600">
                    {String(activeSpecIdx + 1).padStart(2, '0')} / {String(dynamicSpecs.length).padStart(2, '0')}
                  </span>
                  <button
                    onClick={() => {
                      const nextIdx = (activeSpecIdx + 1) % dynamicSpecs.length;
                      setActiveSpec(dynamicSpecs[nextIdx].code);
                    }}
                    className="w-11 h-11 rounded-full border border-slate-300 text-slate-600 hover:border-teal-600 hover:bg-teal-600 hover:text-white flex items-center justify-center transition"
                    aria-label="Projet suivant"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {dynamicSpecs.map((s) => (
                    <button
                      key={s.code}
                      onClick={() => setActiveSpec(s.code)}
                      className={`px-3.5 py-2 rounded-full text-xs font-bold border transition ${
                        spec.code === s.code
                          ? 'bg-[#16426B] text-white border-[#16426B]'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      {s.code} · {s.name}
                    </button>
                  ))}
                </div>

                {/* Carte Support officiel PDF */}
                <div className="p-5 rounded-2xl bg-[#F6F9F8] border border-slate-200/80 space-y-3.5">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#16426B] to-[#13667A] text-white flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#16426B] leading-snug">
                        {spec.pdf.title}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {spec.pdf.pages} · PDF officiel
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setPdfModal(spec.pdf)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full bg-[#16426B] hover:bg-[#13385B] text-white text-xs font-bold transition"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Consulter
                    </button>
                    <a
                      href={spec.pdf.url}
                      download={spec.pdf.fileName}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full bg-white hover:bg-slate-50 text-[#16426B] border border-slate-200 text-xs font-bold transition"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Télécharger
                    </a>
                  </div>
                </div>
              </div>

              {/* Colonne droite (~65%) : Grande carte surface #F6F9F8 avec onglets */}
              <div
                key={`${activeSpec}-${specTab}`}
                className="lg:col-span-8 bg-[#F6F9F8] rounded-2xl border border-slate-200/80 border-t-[3px] border-t-teal-600 p-6 sm:p-8 space-y-6 animate-fade-up"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h3 className="text-xl font-extrabold text-[#16426B] flex items-center gap-2.5">
                    {activeSpec === 'P1' ? (
                      <Cpu className="w-5 h-5 text-teal-600" />
                    ) : (
                      <Droplets className="w-5 h-5 text-teal-600" />
                    )}
                    {spec.name}
                  </h3>

                  {/* Onglets propres */}
                  <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white border border-slate-200 self-start sm:self-auto">
                    <button
                      type="button"
                      onClick={() => setSpecTab('cotes')}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${
                        specTab === 'cotes'
                          ? 'bg-[#16426B] text-white'
                          : 'text-slate-600 hover:text-[#16426B]'
                      }`}
                    >
                      Cotes &amp; Blocs
                    </button>
                    <button
                      type="button"
                      onClick={() => setSpecTab('exercices')}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${
                        specTab === 'exercices'
                          ? 'bg-[#16426B] text-white'
                          : 'text-slate-600 hover:text-[#16426B]'
                      }`}
                    >
                      Exercices &amp; Livrables
                    </button>
                    <button
                      type="button"
                      onClick={() => setSpecTab('pdf')}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${
                        specTab === 'pdf'
                          ? 'bg-teal-600 text-white'
                          : 'text-slate-600 hover:text-[#16426B]'
                      }`}
                    >
                      Aperçu PDF
                    </button>
                  </div>
                </div>

                {specTab === 'cotes' && (
                  <div className="space-y-5">
                    {/* Blocs fonctionnels issus du PDF */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {spec.architecture.map((b) => (
                        <div
                          key={b.num}
                          className="p-3.5 rounded-xl bg-white border border-slate-200/80 flex items-start gap-3"
                        >
                          <span className="w-7 h-7 rounded-lg bg-teal-50 text-teal-700 font-mono text-xs font-extrabold flex items-center justify-center shrink-0">
                            {b.num}
                          </span>
                          <div>
                            <div className="text-xs font-bold text-[#16426B]">{b.title}</div>
                            <p className="text-[11px] text-slate-600 leading-relaxed mt-0.5">
                              {b.detail}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Cotes réelles Fusion 360 */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-slate-200/80">
                      {spec.highlights.map((h) => (
                        <div
                          key={h.label}
                          className="p-4 rounded-xl bg-white border border-slate-200/80 hover:border-teal-500 transition-colors space-y-1"
                        >
                          <div className="text-[11px] font-bold text-teal-700 flex items-center gap-1.5">
                            <Ruler className="w-3.5 h-3.5" /> {h.label}
                          </div>
                          <div className="text-xs font-semibold text-slate-800">{h.value}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {specTab === 'exercices' && (
                  <div className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {spec.exercises.map((ex) => (
                        <div
                          key={ex.code}
                          className="p-4 rounded-xl bg-white border border-slate-200/80 space-y-2"
                        >
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-[#16426B] text-white text-[10px] font-extrabold">
                              {ex.code}
                            </span>
                            <span className="text-xs font-bold text-[#16426B]">{ex.title}</span>
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed">{ex.detail}</p>
                          <div className="pt-1.5 border-t border-slate-100 text-[11px] font-semibold text-teal-700">
                            Livrable : {ex.deliverable}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Points de contrôle issus du PDF */}
                    <div className="p-4 rounded-xl bg-white border border-slate-200/80 space-y-2.5">
                      <div className="text-xs font-bold text-[#16426B]">
                        Points de contrôle avant validation
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {spec.controls.map((ctrl) => (
                          <div
                            key={ctrl}
                            className="flex items-start gap-2 text-xs text-slate-600"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 shrink-0 mt-0.5" />
                            <span>{ctrl}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {specTab === 'pdf' && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-600">{spec.pdf.meta}</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setPdfModal(spec.pdf)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-slate-200 text-[#16426B] font-bold hover:border-teal-500 transition"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          Plein écran
                        </button>
                        <a
                          href={spec.pdf.url}
                          download={spec.pdf.fileName}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-teal-600 hover:bg-teal-700 text-white font-bold transition"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Télécharger
                        </a>
                      </div>
                    </div>
                    <div className="rounded-xl overflow-hidden border border-slate-200 bg-white h-[460px]">
                      <iframe
                        src={`${spec.pdf.url}#toolbar=1&navpanes=0`}
                        title={spec.pdf.title}
                        className="w-full h-full"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
          )}

          {/* ============================================================== */}
          {/* BAND 4B : TÉMOIGNAGES / PAROLE AUX PARTICIPANTS (STYLE ODC)    */}
          {/* ============================================================== */}
          {showGalerie && (
          <>
          <section className="bg-white py-16 sm:py-20 border-t border-slate-200/70">
            <div className="max-w-6xl mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-4 space-y-5">
                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#16426B] leading-tight">
                  Concevoir. Et bien plus encore.
                </h2>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    onClick={() =>
                      setTestimonialIdx(
                        (prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length
                      )
                    }
                    className="w-11 h-11 rounded-full border border-slate-300 hover:bg-teal-600 hover:border-teal-600 hover:text-white text-slate-700 flex items-center justify-center transition"
                    aria-label="Précédent"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-xs font-mono font-bold text-slate-600">
                    0{testimonialIdx + 1} / 0{TESTIMONIALS.length}
                  </span>
                  <button
                    onClick={() =>
                      setTestimonialIdx((prev) => (prev + 1) % TESTIMONIALS.length)
                    }
                    className="w-11 h-11 rounded-full bg-teal-600 hover:bg-teal-700 text-white flex items-center justify-center shadow-sm transition"
                    aria-label="Suivant"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div
                key={testimonialIdx}
                className="lg:col-span-8 bg-[#F6F9F8] rounded-2xl border border-slate-200/80 border-t-[3px] border-t-teal-600 p-7 sm:p-10 space-y-6 animate-fade-up"
              >
                <Quote className="w-8 h-8 text-teal-600/70" />
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-medium">
                  « {TESTIMONIALS[testimonialIdx].quote} »
                </p>
                <div className="pt-5 border-t border-slate-200/80 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-[#16426B] text-white font-extrabold text-sm flex items-center justify-center shrink-0">
                    {TESTIMONIALS[testimonialIdx].initials}
                  </div>
                  <div>
                    <div className="font-extrabold text-sm text-[#16426B]">
                      {TESTIMONIALS[testimonialIdx].name}
                    </div>
                    <div className="text-xs text-slate-500 font-medium">
                      {TESTIMONIALS[testimonialIdx].role}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ============================================================== */}
          {/* BAND 4C : GALERIE PHOTOS & VIDÉOS RÉELLES DE LA FORMATION      */}
          {/* ============================================================== */}
          <section id="galerie" className="bg-[#F7F9FB] py-16 sm:py-20 border-t border-slate-200/80">
            <div className="max-w-6xl mx-auto px-4 sm:px-8 space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#16426B]">
                  La formation en atelier.
                </h2>

                <div className="inline-flex p-1 rounded-full bg-white border border-slate-200 shadow-xs">
                  <button
                    onClick={() => setGalleryTab('photos')}
                    className={`px-4 py-2 rounded-full text-xs font-bold transition ${
                      galleryTab === 'photos'
                        ? 'bg-[#16426B] text-white'
                        : 'text-slate-600 hover:text-[#16426B]'
                    }`}
                  >
                    Photos ({ALL_GALLERY_PHOTOS.length})
                  </button>
                  <button
                    onClick={() => setGalleryTab('videos')}
                    className={`px-4 py-2 rounded-full text-xs font-bold transition inline-flex items-center gap-1.5 ${
                      galleryTab === 'videos'
                        ? 'bg-teal-600 text-white'
                        : 'text-slate-600 hover:text-teal-700'
                    }`}
                  >
                    <Play className="w-3 h-3" />
                    Vidéos ({GALLERY_VIDEOS.length})
                  </button>
                </div>
              </div>

              {galleryTab === 'photos' ? (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
                    {(showAllPhotos ? ALL_GALLERY_PHOTOS : ALL_GALLERY_PHOTOS.slice(0, 12)).map(
                      (src, idx) => {
                        if (failedPhotos[src]) return null;
                        return (
                          <button
                            key={src}
                            type="button"
                            onClick={() => setLightboxIdx(idx)}
                            className="group relative aspect-[4/3] rounded-2xl overflow-hidden bg-slate-200 border border-slate-200/80 shadow-xs hover:shadow-lg transition"
                          >
                            <img
                              src={src}
                              alt={`Atelier UniPod ${idx + 1}`}
                              loading="lazy"
                              onError={() => markPhotoFailed(src)}
                              className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${
                                idx === 0 ? 'object-top' : 'object-center'
                              }`}
                            />
                          </button>
                        );
                      }
                    )}
                  </div>

                  {ALL_GALLERY_PHOTOS.length > 12 && (
                    <div className="text-center">
                      <button
                        type="button"
                        onClick={() => setShowAllPhotos(!showAllPhotos)}
                        className="px-6 py-2.5 rounded-full bg-white hover:bg-[#16426B] hover:text-white border border-slate-300 text-xs font-bold text-[#16426B] transition"
                      >
                        {showAllPhotos
                          ? 'Réduire la galerie'
                          : `Voir toutes les photos (${ALL_GALLERY_PHOTOS.length})`}
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {GALLERY_VIDEOS.map((vid) => (
                    <div
                      key={vid.src}
                      className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs"
                    >
                      <video
                        src={vid.src}
                        controls
                        preload="metadata"
                        className="w-full aspect-video bg-slate-900"
                      />
                      <div className="px-4 py-3 text-xs font-bold text-[#16426B]">
                        {vid.label}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
          </>
          )}

          {/* ============================================================== */}
          {/* BAND 5 : JOIN / NEXT STEP CTA BAND (OCEAN GRADIENT)            */}
          {/* ============================================================== */}
          <section className="bg-gradient-to-r from-[#16426B] via-[#18517A] to-[#13667A] text-white py-16 sm:py-20 border-t border-slate-200">
            <div className="max-w-6xl mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 space-y-3">
                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                  Prêt à mettre à jour votre{' '}
                  <span className="text-teal-300">avancement ?</span>
                </h2>
              </div>

              <div className="lg:col-span-6 space-y-3">
                <Link
                  to={user ? '/participants' : '/login'}
                  className="group flex items-center justify-between p-5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/15 hover:border-teal-400/50 transition"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-teal-500/15 border border-teal-400/30 flex items-center justify-center text-teal-300">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-extrabold text-white">Espace Formateur</div>
                      <div className="text-xs text-slate-400">
                        Gestion des groupes, chefs &amp; export Excel
                      </div>
                    </div>
                  </div>
                  <ArrowUpRight className="w-5 h-5 text-slate-400 group-hover:text-teal-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
                </Link>

                <Link
                  to={user ? '/rapport-quotidien' : '/login'}
                  className="group flex items-center justify-between p-5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/15 hover:border-teal-400/50 transition"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-300">
                      <Wrench className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-extrabold text-white">Espace Chef de groupe</div>
                      <div className="text-xs text-slate-400">
                        Rapport quotidien, appel, blocages &amp; restitution
                      </div>
                    </div>
                  </div>
                  <ArrowUpRight className="w-5 h-5 text-slate-400 group-hover:text-teal-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
                </Link>
              </div>
            </div>
          </section>
        </main>
      )}

      {lightboxIdx !== null && (
        <div
          onClick={() => setLightboxIdx(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xs flex items-center justify-center p-4 no-print"
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            className="absolute top-5 right-5 p-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white transition"
            aria-label="Fermer"
          >
            <X className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIdx(
                (prev) => (prev - 1 + ALL_GALLERY_PHOTOS.length) % ALL_GALLERY_PHOTOS.length
              );
            }}
            className="absolute left-4 sm:left-8 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition"
            aria-label="Précédente"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <img
            src={ALL_GALLERY_PHOTOS[lightboxIdx]}
            alt="Aperçu atelier"
            onClick={(e) => e.stopPropagation()}
            className="max-w-[85vw] max-h-[85vh] w-auto rounded-2xl shadow-2xl object-contain"
          />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIdx((prev) => (prev + 1) % ALL_GALLERY_PHOTOS.length);
            }}
            className="absolute right-4 sm:right-8 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white transition"
            aria-label="Suivante"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Modale lecteur PDF plein écran */}
      {pdfModal && (
        <div
          onClick={() => setPdfModal(null)}
          className="fixed inset-0 z-50 bg-[#0F2537]/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 no-print"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl h-[88vh] bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col border border-slate-200"
          >
            <div className="px-5 py-3.5 bg-gradient-to-r from-[#16426B] via-[#18517A] to-[#13667A] text-white flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <FileText className="w-4 h-4 text-teal-300 shrink-0" />
                <span className="font-bold text-sm truncate">{pdfModal.title}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={pdfModal.url}
                  download={pdfModal.fileName}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-bold transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  Télécharger
                </a>
                <button
                  type="button"
                  onClick={() => setPdfModal(null)}
                  className="p-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white transition"
                  aria-label="Fermer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <iframe
              src={`${pdfModal.url}#toolbar=1`}
              title={pdfModal.title}
              className="w-full flex-1 bg-slate-100"
            />
          </div>
        </div>
      )}

      {/* Footer clair épuré */}
      <footer className="bg-white text-slate-500 border-t border-slate-200 py-8 no-print">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <UniPodLogo />
          <div className="flex items-center gap-5 font-semibold text-slate-600">
            {NAV_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => selectTab(tab.id)}
                className={`transition ${
                  activePage === tab.id ? 'text-teal-700' : 'hover:text-[#16426B]'
                }`}
              >
                {tab.label}
              </button>
            ))}
            <Link to={user ? '/' : '/login'} className="hover:text-[#16426B] transition">
              Connexion
            </Link>
          </div>
          <div className="text-[11px] text-slate-400">© 2026 UniPod UASZ</div>
        </div>
      </footer>
    </div>
  );
}
