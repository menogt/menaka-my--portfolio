export interface UiRefs {
  veil: HTMLElement;
  nav: HTMLElement;
  stageUi: HTMLElement;
  stageTrack: HTMLElement;
  hero: HTMLElement;
  scrollCue: HTMLElement;
  inside: HTMLElement;
  vibeCopy: HTMLElement;
  keyCopy: HTMLElement;
  final: HTMLElement;
  labels: HTMLElement;
}

export const STAGE_SECTIONS = {
  overview: 0,
  craft: 0.34,
  disciplines: 0.57,
  detail: 0.88,
} as const;

export type StageSectionName = keyof typeof STAGE_SECTIONS;

export type NavSection = "overview" | "craft" | "work" | "experience" | "contact";

export const isStageSection = (name: string): name is StageSectionName => name in STAGE_SECTIONS;

export const PORTFOLIO_TARGETS = ["featured", "work", "capabilities", "experience", "contact"] as const;
export type PortfolioTarget = (typeof PORTFOLIO_TARGETS)[number];

export const isPortfolioTarget = (name: string): name is PortfolioTarget =>
  (PORTFOLIO_TARGETS as readonly string[]).includes(name);
