import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowUpRight,
  Award,
  BrainCircuit,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  Copy,
  Expand,
  Gamepad2,
  Github,
  Headset,
  Linkedin,
  Mail,
  Workflow,
} from 'lucide-react';
import { Navbar } from './components/Navbar';
import { LightboxModal } from './components/LightboxModal';
import { Background3D } from './components/Background3D';
import { PixelDitherFade } from './components/PixelDitherFade';
import { PortraitParticles } from './components/PortraitParticles';
import { PotionMortarArtwork } from './components/PotionMortarArtwork';
import {
  PROFILE,
  PROJECTS,
  PROJECT_FILTERS,
  SKILL_GROUPS,
  type ProjectFilter,
  type ProjectItem,
  type SkillGroup,
} from './data/portfolio';

function renderSkillIcon(iconName: SkillGroup['iconName']) {
  const iconClass = 'h-5 w-5 text-sky-400';
  switch (iconName) {
    case 'code':
      return <Code2 className={iconClass} />;
    case 'vr':
      return <Headset className={iconClass} />;
    case 'ai':
      return <BrainCircuit className={iconClass} />;
    case 'workflow':
      return <Workflow className={iconClass} />;
  }
}

function renderStatusIcon(statusTone: ProjectItem['statusTone']) {
  if (statusTone === 'published') {
    return <CheckCircle2 className="h-3.5 w-3.5 text-sky-400 shrink-0" />;
  }
  if (statusTone === 'available') {
    return <Gamepad2 className="h-3.5 w-3.5 text-indigo-300 shrink-0" />;
  }
  return <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" />;
}

export default function App() {
  const shouldReduceMotion = useReducedMotion();
  const [activeFilter, setActiveFilter] = useState<ProjectFilter>('Todos');
  const [photoError, setPhotoError] = useState(false);
  const [projectImgErrors, setProjectImgErrors] = useState<Record<string, boolean>>({});
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [lightboxProject, setLightboxProject] = useState<ProjectItem | null>(null);

  const filteredProjects =
    activeFilter === 'Todos'
      ? PROJECTS
      : PROJECTS.filter((project) => project.filterCategory === activeFilter);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      // Fallback: open mail client if clipboard permission is unavailable
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  const fadeUp = shouldReduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 12 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] as const },
      };

  return (
    <div className="relative min-h-screen bg-[#06090F] text-slate-100">
      <Background3D />

      <div className="relative z-10">
        <Navbar />

        <main>
        {/* HERO SECTION */}
        <section
          id="inicio"
          className="mx-auto max-w-6xl px-4 pt-12 pb-16 sm:px-6 sm:pt-16 sm:pb-20 lg:px-8 lg:pt-20"
        >
          <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left column: Typographic hierarchy & primary actions */}
            <motion.div
              {...fadeUp}
              className="flex flex-col justify-center lg:col-span-7"
            >
              <p className="font-mono-tech text-xs font-medium tracking-wide text-sky-400 sm:text-sm">
                PUCV · Ingeniería Informática · Valparaíso
              </p>

              <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-slate-50 text-balance sm:text-5xl lg:text-[3.75rem] lg:leading-[1.06]">
                {PROFILE.name}
              </h1>

              <p className="mt-4 max-w-2xl text-lg font-medium leading-snug text-slate-200 sm:text-xl">
                {PROFILE.role}
              </p>

              <p className="mt-5 max-w-[62ch] text-[15px] leading-[1.7] text-slate-400 sm:text-base">
                {PROFILE.shortBio}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#proyectos"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-sky-500 px-6 py-3 text-sm font-semibold text-slate-950 whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-sky-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#06090F]"
                >
                  <span>Ver Proyectos</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>

                <a
                  href="#contacto"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-700/90 bg-[#0B111C] px-6 py-3 text-sm font-medium text-slate-100 whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-slate-500 hover:bg-[#101827] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                >
                  Contactar
                </a>
              </div>
            </motion.div>

            {/* Right column: Circular profile portrait */}
            <motion.div
              {...(shouldReduceMotion
                ? {}
                : {
                    initial: { opacity: 0, y: 14 },
                    animate: { opacity: 1, y: 0 },
                    transition: { duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] as const },
                  })}
              className="flex items-center justify-center lg:col-span-5"
            >
              <div className="relative aspect-square w-64 sm:w-80 lg:w-[340px] overflow-hidden rounded-full border border-slate-700/80 bg-[#0A0E17] ring-1 ring-sky-400/20 ring-offset-8 ring-offset-[#06090F]">
                {!photoError ? (
                  <>
                    <img
                      src={PROFILE.photoSrc}
                      alt={PROFILE.photoAlt}
                      referrerPolicy="no-referrer"
                      onError={() => setPhotoError(true)}
                      className="h-full w-full object-cover object-top"
                    />
                    <PortraitParticles imageSrc={PROFILE.photoSrc} />
                  </>
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0F172A] to-[#090D16] p-8 text-center">
                    <span className="font-display text-3xl font-bold tracking-tight text-slate-200">
                      FG
                    </span>
                    <span className="mt-2 text-sm text-slate-400">{PROFILE.name}</span>
                  </div>
                )}
              </div>
            </motion.div>
          </div>

          {/* Full-width editorial summary strip below hero split */}
          <div className="mt-12 grid grid-cols-1 divide-y divide-slate-800/80 rounded-xl border border-slate-800/80 bg-[#0A0F18] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <div className="px-6 py-4">
              <p className="text-xs text-slate-400">Formación Académica</p>
              <p className="mt-1 font-display text-sm font-semibold text-slate-100">
                Ingeniería Informática · PUCV
              </p>
            </div>
            <div className="px-6 py-4">
              <p className="text-xs text-slate-400">Hito Destacado</p>
              <p className="mt-1 font-display text-sm font-semibold text-sky-400">
                App VR publicada en Meta Horizon Store
              </p>
            </div>
            <div className="px-6 py-4">
              <p className="text-xs text-slate-400">Enfoque Técnico</p>
              <p className="mt-1 font-display text-sm font-semibold text-slate-100">
                Unreal Engine (C++) · Python · Java / SQL
              </p>
            </div>
          </div>
        </section>

        {/* SOBRE MÍ */}
        <section
          id="sobre-mi"
          className="border-t border-slate-800/70 bg-[#070B12]/70 py-16 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-7">
                <h2 className="font-display text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
                  Sobre mí
                </h2>
                <p className="mt-6 max-w-[68ch] text-[15px] leading-[1.75] text-slate-300 sm:text-base">
                  {PROFILE.aboutParagraph}
                </p>
              </div>

              {/* Highlighted Meta Horizon Store Milestone Card */}
              <div className="lg:col-span-5">
                <div className="overflow-hidden rounded-2xl border border-sky-500/25 bg-[#0B1220] p-6 sm:p-7">
                  <div className="flex items-start justify-between gap-4">
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/10 text-sky-400">
                      <Award className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-medium text-sky-400">
                      Hito en producción
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-lg font-semibold leading-snug text-slate-50">
                    {PROFILE.milestoneTitle}
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                    {PROFILE.milestoneDetail}
                  </p>

                  <div className="mt-6 border-t border-slate-800/80 pt-4">
                    <a
                      href={PROFILE.metaHorizonUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-400 transition-colors hover:text-sky-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-sm"
                    >
                      <span>Ver Cuidarium en Meta Horizon</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* HABILIDADES */}
        <section
          id="habilidades"
          className="border-t border-slate-800/70 py-16 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
                Habilidades técnicas
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-slate-400 sm:text-base">
                Stack orientado al desarrollo en tiempo real, programación de software y entrenamiento de modelos con Python en entornos de laboratorio.
              </p>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {SKILL_GROUPS.map((group) => (
                <article
                  key={group.id}
                  className="rounded-2xl border border-slate-800/80 bg-[#0A0F18] p-6 transition-colors duration-150 hover:border-slate-700"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800 bg-[#0E1524]">
                      {renderSkillIcon(group.iconName)}
                    </div>
                    <h3 className="font-display text-lg font-semibold text-slate-100">
                      {group.category}
                    </h3>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-slate-400">
                    {group.summary}
                  </p>

                  <ul className="mt-5 divide-y divide-slate-800/60 border-t border-slate-800/60">
                    {group.items.map((item) => (
                      <li
                        key={item}
                        className="py-2.5 text-sm font-medium text-slate-200 last:pb-0"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* PROYECTOS */}
        <section
          id="proyectos"
          className="border-t border-slate-800/70 bg-[#070B12]/70 py-16 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-xl">
                <h2 className="font-display text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
                  Proyectos
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-slate-400 sm:text-base">
                  Experiencias interactivas publicadas en Realidad Virtual y videojuegos desarrollados con Unreal Engine.
                </p>
              </div>

              {/* Interactive filter buttons */}
              <div
                role="group"
                aria-label="Filtrar proyectos por categoría"
                className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-800/90 bg-[#0A0F18] p-1.5"
              >
                {PROJECT_FILTERS.map((filter) => {
                  const isActive = activeFilter === filter;
                  return (
                    <button
                      key={filter}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setActiveFilter(filter)}
                      className={`min-h-[38px] rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                        isActive
                          ? 'bg-sky-500 text-slate-950 font-semibold'
                          : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100'
                      }`}
                    >
                      {filter}
                    </button>
                  );
                })}
              </div>
            </div>

            {filteredProjects.length > 0 ? (
              <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredProjects.map((project) => {
                  const hasImgError = projectImgErrors[project.id];
                  const canExpand = Boolean(project.imageSrc && !hasImgError);

                  return (
                    <article
                      key={project.id}
                      className="flex flex-col overflow-hidden rounded-2xl border border-slate-800/85 bg-[#0A0F18] transition-colors duration-150 hover:border-slate-700"
                    >
                      {/* Media / Visual preview */}
                      <div className="relative aspect-video w-full overflow-hidden border-b border-slate-800/80 bg-[#06090F]">
                        {project.imageSrc && !hasImgError ? (
                          <button
                            type="button"
                            onClick={() => setLightboxProject(project)}
                            aria-label={`Ampliar captura de ${project.title}`}
                            className="group relative block h-full w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-400"
                          >
                            <img
                              src={project.imageSrc}
                              alt={project.imageAlt || project.title}
                              referrerPolicy="no-referrer"
                              onError={() =>
                                setProjectImgErrors((prev) => ({
                                  ...prev,
                                  [project.id]: true,
                                }))
                              }
                              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                            />
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent"
                            />
                            <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-md bg-black/75 px-2.5 py-1 text-[11px] font-medium text-slate-200 transition-colors group-hover:bg-sky-500 group-hover:text-slate-950">
                              <Expand className="h-3 w-3" />
                              <span>Ampliar</span>
                            </span>
                          </button>
                        ) : project.artworkVariant === 'potion-mortar' ? (
                          <a
                            href={project.internalUrl || './PotionMortar/'}
                            aria-label={`Abrir página de ${project.title}`}
                            className="block h-full w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-400"
                          >
                            <PotionMortarArtwork />
                          </a>
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-[#0C121E] px-6 text-center">
                            <span className="font-display text-sm font-medium text-slate-400">
                              {project.title}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Card Body */}
                      <div className="flex flex-1 flex-col p-6">
                        {/* Quiet 1-line unboxed status + category kicker */}
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                          <span
                            className={`inline-flex items-center gap-1.5 font-medium ${
                              project.statusTone === 'published'
                                ? 'text-sky-400'
                                : project.statusTone === 'available'
                                  ? 'text-indigo-300'
                                  : 'text-slate-400'
                            }`}
                          >
                            {renderStatusIcon(project.statusTone)}
                            <span>{project.statusLabel}</span>
                          </span>
                          <span aria-hidden="true" className="text-slate-600">
                            ·
                          </span>
                          <span className="text-slate-400">{project.categoryLabel}</span>
                        </div>

                        <h3 className="mt-3 font-display text-xl font-semibold tracking-tight text-slate-50">
                          {project.title}
                        </h3>

                        <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-400">
                          {project.description}
                        </p>

                        {/* Unboxed technology list with typographic separators */}
                        <p className="mt-5 border-t border-slate-800/70 pt-4 text-xs leading-relaxed text-slate-300">
                          {project.technologies.join(' · ')}
                        </p>

                        <div className="mt-5 flex items-center justify-between gap-3">
                          {project.externalUrl ? (
                            <a
                              href={project.externalUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-[#0E1626] px-4 py-2 text-xs font-semibold text-slate-100 whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-sky-400/70 hover:text-sky-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                            >
                              <span>{project.ctaLabel}</span>
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </a>
                          ) : project.internalUrl ? (
                            <a
                              href={project.internalUrl}
                              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-[#0E1626] px-4 py-2 text-xs font-semibold text-slate-100 whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-sky-400/70 hover:text-sky-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                            >
                              <span>{project.ctaLabel}</span>
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </a>
                          ) : (
                            <a
                              href="#contacto"
                              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-[#0D131E] px-4 py-2 text-xs font-medium text-slate-300 whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-slate-600 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                            >
                              <span>{project.ctaLabel}</span>
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </a>
                          )}

                          {canExpand && (
                            <button
                              type="button"
                              onClick={() => setLightboxProject(project)}
                              className="text-xs font-medium text-slate-400 transition-colors hover:text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-sm px-2 py-1"
                            >
                              Ver captura
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              /* Clean empty state when filtering "IA & Python" while Python project is omitted */
              <div className="mt-10 rounded-2xl border border-slate-800/80 bg-[#0A0F18] p-8 sm:p-10 text-center">
                <BrainCircuit className="mx-auto h-7 w-7 text-sky-400/80" />
                <h3 className="mt-4 font-display text-lg font-semibold text-slate-100">
                  Proyectos de IA &amp; Python en preparación
                </h3>
                <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-slate-400">
                  Actualmente estoy organizando mis proyectos académicos de entrenamiento de modelos en Python realizados en laboratorio para publicarlos próximamente en este portafolio.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveFilter('Todos')}
                  className="mt-6 inline-flex min-h-[40px] items-center justify-center rounded-lg border border-slate-700 bg-[#0E1626] px-4 py-2 text-xs font-semibold text-slate-100 transition-colors hover:border-sky-400/70 hover:text-sky-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                >
                  Ver todos los proyectos
                </button>
              </div>
            )}
          </div>
        </section>

        {/* CONTACTO */}
        <section
          id="contacto"
          className="border-t border-slate-800/70 py-16 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-2xl border border-slate-800/85 bg-[#0A0F18] p-7 sm:p-10 lg:p-12">
              <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-6">
                  <h2 className="font-display text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
                    Contacto y redes
                  </h2>
                  <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-slate-400 sm:text-base">
                    ¿Interesado en colaborar en desarrollo de software, experiencias VR con Unreal Engine o proyectos tecnológicos? Escríbeme directamente por correo o conecta en LinkedIn.
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:col-span-6">
                  {/* Direct Mailto */}
                  <a
                    href={`mailto:${PROFILE.email}`}
                    className="flex min-h-[56px] items-center justify-between gap-3 rounded-xl border border-sky-500/40 bg-sky-500/10 px-4 py-3 text-left transition-colors duration-150 hover:border-sky-400 hover:bg-sky-500/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <Mail className="h-5 w-5 text-sky-400 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-sky-300">Correo directo</p>
                        <p className="truncate text-sm font-semibold text-slate-100">
                          {PROFILE.email}
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-sky-400 shrink-0" />
                  </a>

                  {/* Copy Email Helper */}
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="flex min-h-[56px] items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#0D1422] px-4 py-3 text-left transition-colors duration-150 hover:border-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {copiedEmail ? (
                        <Check className="h-5 w-5 text-sky-400 shrink-0" />
                      ) : (
                        <Copy className="h-5 w-5 text-slate-400 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p className="text-xs text-slate-400">Portapapeles</p>
                        <p className="truncate text-sm font-medium text-slate-200">
                          {copiedEmail ? 'Correo copiado' : 'Copiar dirección'}
                        </p>
                      </div>
                    </div>
                  </button>

                  {/* LinkedIn */}
                  <a
                    href={PROFILE.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[56px] items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#0D1422] px-4 py-3 text-left transition-colors duration-150 hover:border-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <Linkedin className="h-5 w-5 text-sky-400 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs text-slate-400">Perfil profesional</p>
                        <p className="truncate text-sm font-medium text-slate-100">
                          LinkedIn
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-slate-400 shrink-0" />
                  </a>

                  {/* Meta Horizon Store */}
                  <a
                    href={PROFILE.metaHorizonUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[56px] items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#0D1422] px-4 py-3 text-left transition-colors duration-150 hover:border-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <Headset className="h-5 w-5 text-sky-400 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs text-slate-400">Meta Horizon Store</p>
                        <p className="truncate text-sm font-medium text-slate-100">
                          Cuidarium VR
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-slate-400 shrink-0" />
                  </a>

                  {/* GitHub (Upcoming) */}
                  <div
                    aria-label="GitHub aún no disponible"
                    className="sm:col-span-2 flex min-h-[52px] items-center justify-between gap-3 rounded-xl border border-dashed border-slate-800 bg-[#090E18] px-4 py-3 text-slate-500"
                  >
                    <div className="flex items-center gap-3">
                      <Github className="h-5 w-5 text-slate-500 shrink-0" />
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm">
                        <span className="font-medium text-slate-400">GitHub</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-xs text-slate-500">
                          Repositorio público en preparación (próximamente)
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-slate-800/80 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} {PROFILE.name} · {PROFILE.location}</p>
          <div className="flex items-center gap-6">
            <a href="#inicio" className="transition-colors hover:text-slate-300">
              Inicio
            </a>
            <a href="#sobre-mi" className="transition-colors hover:text-slate-300">
              Sobre mí
            </a>
            <a href="#proyectos" className="transition-colors hover:text-slate-300">
              Proyectos
            </a>
            <a
              href={`mailto:${PROFILE.email}`}
              className="transition-colors hover:text-slate-300"
            >
              Correo
            </a>
          </div>
        </div>
      </footer>

      {/* Screenshot Lightbox Modal */}
      {lightboxProject && lightboxProject.imageSrc && (
        <LightboxModal
          isOpen={Boolean(lightboxProject)}
          onClose={() => setLightboxProject(null)}
          imageSrc={lightboxProject.imageSrc}
          imageAlt={lightboxProject.imageAlt || lightboxProject.title}
          title={lightboxProject.title}
          subtitle={`${lightboxProject.statusLabel} · ${lightboxProject.categoryLabel}`}
          externalUrl={lightboxProject.externalUrl}
          ctaLabel={lightboxProject.ctaLabel}
        />
      )}
      </div>

      <PixelDitherFade />
    </div>
  );
}
