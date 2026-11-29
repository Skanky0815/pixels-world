interface SectionLink {
  link: HTMLAnchorElement;
  section: HTMLElement;
}

function sectionLinks(header: HTMLElement): SectionLink[] {
  return Array.from(header.querySelectorAll<HTMLAnchorElement>('nav a[href*="#"]')).flatMap(
    (link) => {
      const section = document.getElementById(new URL(link.href).hash.slice(1));

      return section ? [{ link, section }] : [];
    },
  );
}

function markCurrent(sections: SectionLink[], edge: number) {
  const current = sections.reduce(
    (previous, entry) => (entry.section.getBoundingClientRect().top <= edge ? entry : previous),
    sections[0],
  );

  for (const entry of sections) {
    if (entry === current) entry.link.setAttribute('aria-current', 'location');
    else entry.link.removeAttribute('aria-current');
  }
}

/** Keep the visible section marked without changing focus or browser history. */
// eslint-disable-next-line max-lines-per-function -- Scrollwarteschlange, Headerhöhe und Abschnittsmarkierung teilen denselben lokalen Zustand.
export function installLandingNavigation() {
  const header = document.querySelector<HTMLElement>('.landing-header');

  if (!header) return;
  const sections = sectionLinks(header);
  let pending = false;
  const refresh = () => {
    pending = false;
    const height = header.getBoundingClientRect().height;

    markCurrent(sections, height + 32);
    document.documentElement.style.setProperty('--landing-nav-offset', `${height + 24}px`);
  };

  const schedule = () => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(refresh);
  };

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  new ResizeObserver(schedule).observe(header);
  refresh();
}
