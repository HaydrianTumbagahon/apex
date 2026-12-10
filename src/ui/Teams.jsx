import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { teams } from '../data/teamsLive';
import Words from './Words';

gsap.registerPlugin(Flip);

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function relativeLuminance(color) {
  const channels = [1, 3, 5].map((start) => {
    const channel = Number.parseInt(color.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

function teamTextColor(color) {
  const backgroundLuminance = relativeLuminance(color);
  const darkLuminance = relativeLuminance('#080909');
  const contrast = (textLuminance) =>
    (Math.max(backgroundLuminance, textLuminance) + 0.05) /
    (Math.min(backgroundLuminance, textLuminance) + 0.05);
  return contrast(darkLuminance) >= contrast(1) ? '#080909' : '#fff';
}

function Driver({ driver, teamLogo }) {
  const initials = driver.name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2);

  return (
    <li className="ap-team-driver" data-fade>
      <div className="ap-team-driver-portrait">
        <span
          className="ap-team-driver-mark"
          aria-hidden="true"
          style={{ '--team-logo': `url("${teamLogo}")` }}
        />
        {driver.photo && driver.photo !== 'TBA' ? (
          <img src={driver.photo} alt="" />
        ) : (
          <span className="ap-team-driver-placeholder" aria-hidden="true">
            {initials}
          </span>
        )}
      </div>
      <span className="ap-team-driver-name">{driver.name}</span>
      <span className="ap-team-driver-number">{driver.number}</span>
      <dl className="ap-team-driver-stats" data-fade>
        <div>
          <dt>Points</dt>
          <dd>
            {driver.points === undefined ||
            driver.points === null ||
            driver.points === 'TBA'
              ? 'TBA'
              : driver.points}
          </dd>
        </div>
        <div>
          <dt>Wins</dt>
          <dd>
            {driver.wins === undefined ||
            driver.wins === null ||
            driver.wins === 'TBA'
              ? 'TBA'
              : driver.wins}
          </dd>
        </div>
        <div>
          <dt>Podiums</dt>
          <dd>
            {driver.podiums === undefined ||
            driver.podiums === null ||
            driver.podiums === 'TBA'
              ? 'TBA'
              : driver.podiums}
          </dd>
        </div>
        <div>
          <dt>Poles</dt>
          <dd>
            {driver.poles === undefined ||
            driver.poles === null ||
            driver.poles === 'TBA'
              ? 'TBA'
              : driver.poles}
          </dd>
        </div>
        <div>
          <dt>Fastest laps</dt>
          <dd>
            {driver.fastestLaps === undefined ||
            driver.fastestLaps === null ||
            driver.fastestLaps === 'TBA'
              ? 'TBA'
              : driver.fastestLaps}
          </dd>
        </div>
        <div>
          <dt>Best finish</dt>
          <dd>
            {driver.bestFinish === undefined ||
            driver.bestFinish === null ||
            driver.bestFinish === 'TBA'
              ? 'TBA'
              : driver.bestFinish}
          </dd>
        </div>
        <div>
          <dt>Nationality</dt>
          <dd>
            {driver.nationality === undefined ||
            driver.nationality === null ||
            driver.nationality === 'TBA'
              ? 'TBA'
              : driver.nationality}
          </dd>
        </div>
      </dl>
      {driver.note && (
        <p className="ap-team-driver-note" data-fade>
          {driver.note}
        </p>
      )}
    </li>
  );
}

function TeamDetail({ team, panelRef, closeRef, onClose }) {
  const logoScale = team.logoScale ?? 1;
  const wideLogoTeams = ['audi', 'cadillac', 'red-bull-racing'];
  const description = Array.isArray(team.description)
    ? team.description
    : team.description && team.description !== 'TBA'
      ? [team.description]
      : [];
  const driverPoints = team.drivers
    .map((driver) => driver.points)
    .filter((points) => Number.isFinite(points));
  const topDriverPoints = driverPoints.length
    ? Math.max(...driverPoints)
    : 'TBA';
  const stats = [
    {
      label: 'Constructors’ position',
      value: team.standing?.position ?? 'TBA',
    },
    { label: 'Points', value: team.standing?.points ?? 'TBA' },
    { label: 'Race wins', value: team.standing?.wins ?? 'TBA' },
    { label: 'Top driver points', value: topDriverPoints },
  ];
  const factRows = [...(team.facts ?? [])];
  const generatedFacts = [];
  if (team.standing?.wins !== undefined) {
    generatedFacts.push({
      label: 'Constructors’ race wins',
      value: `${team.standing.wins} wins`,
    });
  }
  if (team.nationality) {
    generatedFacts.push({ label: 'Nationality', value: team.nationality });
  }
  if (team.podiums !== undefined) {
    generatedFacts.push({ label: 'Podiums', value: team.podiums });
  }
  if (team.fastestLaps !== undefined) {
    generatedFacts.push({ label: 'Fastest laps', value: team.fastestLaps });
  }
  generatedFacts.forEach((fact) => {
    const existingIndex = factRows.findIndex((row) => row.label === fact.label);
    if (existingIndex < 0) factRows.push(fact);
    else factRows[existingIndex] = fact;
  });
  const carInfo = [
    { label: 'Car', value: team.car || 'TBA' },
    { label: 'Power unit', value: team.pu || 'TBA' },
    { label: 'Chassis', value: team.chassis || 'TBA' },
    { label: 'Season', value: '2026' },
  ];

  return (
    <div className="ap-team-overlay" onClick={onClose}>
      <section
        ref={panelRef}
        className="ap-team-detail"
        role="dialog"
        aria-modal="true"
        aria-labelledby={`ap-team-title-${team.slug}`}
        data-flip-id={`team-${team.slug}`}
        data-lenis-prevent
        style={{ '--tc': team.color, '--team-on': teamTextColor(team.color) }}
        onClick={(event) => event.stopPropagation()}
        onWheel={(event) => event.stopPropagation()}
        onTouchMove={(event) => event.stopPropagation()}
      >
        <button
          ref={closeRef}
          className="ap-team-close"
          type="button"
          aria-label="Close"
          onClick={onClose}
        >
          <span />
          <span />
        </button>
        <div className="ap-team-detail-scroll" data-lenis-prevent>
          <div className="ap-team-detail-layout">
            <div className="ap-team-detail-info">
              <div className="ap-team-detail-logo" data-fade>
                <img
                  src={team.logo}
                  alt={`${team.name} logo`}
                  style={{
                    '--logo-scale': logoScale,
                    '--logo-max-width': `${100 / logoScale}%`,
                    '--logo-max-height': `${100 / logoScale}%`,
                  }}
                />
              </div>
              <h3
                id={`ap-team-title-${team.slug}`}
                className="ap-team-detail-title"
                data-fade
              >
                {team.name}
              </h3>
              <p className="ap-team-full" data-fade>
                {team.full}
              </p>
              <div className="ap-team-leadership">
                <p data-fade>
                  <span>Team CEO</span>
                  <strong>{team.ceo}</strong>
                </p>
                <p data-fade>
                  <span>Team Principal</span>
                  <strong>{team.principal}</strong>
                </p>
              </div>
              <dl className="ap-team-facts">
                <div data-fade>
                  <dt>Base</dt>
                  <dd>{team.base}</dd>
                </div>
                <div data-fade>
                  <dt>Power unit</dt>
                  <dd>{team.pu}</dd>
                </div>
                <div data-fade>
                  <dt>Car</dt>
                  <dd>{team.car}</dd>
                </div>
                {team.owner && (
                  <div data-fade>
                    <dt>Ownership</dt>
                    <dd>{team.owner}</dd>
                  </div>
                )}
              </dl>
            </div>
            <div className="ap-team-driver-zone">
              <section
                className="ap-team-about"
                aria-labelledby={`ap-team-about-${team.slug}`}
              >
                <h4 id={`ap-team-about-${team.slug}`} data-fade>
                  About the team
                </h4>
                {description.map((paragraph, index) => (
                  <p className="ap-team-description" data-fade key={index}>
                    {paragraph}
                  </p>
                ))}
              </section>
              <div className="ap-team-stats" aria-label={`${team.name} stats`}>
                {stats.map((stat) => (
                  <div className="ap-team-stat" data-fade key={stat.label}>
                    <span className="ap-team-stat-value">{stat.value}</span>
                    <span className="ap-team-stat-label">{stat.label}</span>
                  </div>
                ))}
              </div>
              <div className="ap-team-driver-list">
                <ul
                  className="ap-team-drivers"
                  aria-label={`${team.name} drivers`}
                  style={{ '--driver-count': team.drivers.length }}
                >
                  {team.drivers.map((driver) => (
                    <Driver
                      key={driver.slug}
                      driver={driver}
                      teamLogo={team.logo}
                    />
                  ))}
                </ul>
                {team.reserves?.length > 0 && (
                  <p className="ap-team-reserves" data-fade>
                    <span>Reserve drivers</span>
                    {team.reserves.join(', ')}
                  </p>
                )}
              </div>
              <div
                className="ap-team-car-image"
                data-fade
                style={{
                  '--team-logo': `url("${team.logo}")`,
                  '--team-car-mark-size': wideLogoTeams.includes(team.slug)
                    ? '140% auto'
                    : 'auto 250%',
                }}
              >
                <span className="ap-team-car-mark" aria-hidden="true" />
                {team.carImage && (
                  <img
                    src={team.carImage}
                    alt={`${team.name} car`}
                    loading="lazy"
                    decoding="async"
                  />
                )}
              </div>
              <div className="ap-team-car-info" data-fade>
                {carInfo.map((item) => (
                  <div className="ap-team-car-info-item" key={item.label}>
                    <span className="ap-team-car-info-label">{item.label}</span>
                    <span className="ap-team-car-info-value">{item.value}</span>
                  </div>
                ))}
              </div>
              {factRows.length > 0 && (
                <ul className="ap-stats ap-team-description-stats">
                  {factRows.map((fact) => (
                    <li className="ap-stat" data-fade key={fact.label}>
                      <span className="ap-sk">{fact.label}</span>
                      <span className="ap-sv">{fact.value}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function Teams({ item, scrollControl }) {
  const [activeTeam, setActiveTeam] = useState(null);
  const [reducedMotion, setReducedMotion] = useState(prefersReducedMotion);
  const panelRef = useRef(null);
  const closeRef = useRef(null);
  const tileRefs = useRef(new Map());
  const flipState = useRef(null);
  const flipTween = useRef(null);
  const tileTween = useRef(null);
  const contentTween = useRef(null);
  const transitionDirection = useRef(null);
  const activeSlug = useRef(null);
  const scrollLocked = useRef(false);
  const closeTeamRef = useRef(null);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(
    () => () => {
      flipTween.current?.kill();
      tileTween.current?.kill();
      contentTween.current?.kill();
      if (scrollLocked.current) {
        scrollLocked.current = false;
        scrollControl.resume();
      }
    },
    [scrollControl],
  );

  useEffect(() => {
    if (!activeTeam) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeTeamRef.current?.();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTeam]);

  const fadeOtherTiles = (slug, opacity, scale) => {
    const others = [...tileRefs.current.entries()]
      .filter(([teamSlug]) => teamSlug !== slug)
      .map(([, element]) => element);
    tileTween.current?.kill();
    if (reducedMotion) {
      gsap.set(others, { opacity, scale });
      return;
    }
    tileTween.current = gsap.to(others, {
      opacity,
      scale,
      duration: 0.25,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  };

  const openTeam = (team, button) => {
    flipTween.current?.kill();
    contentTween.current?.kill();
    if (!reducedMotion) flipState.current = Flip.getState(button);
    transitionDirection.current = 'open';
    activeSlug.current = team.slug;
    scrollControl.pause();
    scrollLocked.current = true;
    fadeOtherTiles(team.slug, 0.22, 0.985);
    setActiveTeam(team);
  };

  function closeTeam() {
    if (!activeTeam) return;
    contentTween.current?.kill();
    flipTween.current?.kill();
    if (!reducedMotion && panelRef.current)
      flipState.current = Flip.getState(panelRef.current);
    else flipState.current = null;
    transitionDirection.current = 'close';
    activeSlug.current = activeTeam.slug;
    setActiveTeam(null);
  }
  closeTeamRef.current = closeTeam;

  useLayoutEffect(() => {
    const direction = transitionDirection.current;
    if (!direction) return;
    const state = flipState.current;
    flipState.current = null;

    if (direction === 'open' && activeTeam && panelRef.current) {
      const panel = panelRef.current;
      if (state && !reducedMotion)
        flipTween.current = Flip.from(state, {
          targets: panel,
          duration: 0.7,
          ease: 'power3.inOut',
          absolute: true,
        });
      const fadeables = panel.querySelectorAll('[data-fade]');
      if (reducedMotion) {
        gsap.set(fadeables, { autoAlpha: 1, y: 0, clearProps: 'filter' });
      } else {
        contentTween.current = gsap.fromTo(
          fadeables,
          { autoAlpha: 0, y: 10, filter: 'blur(6px)' },
          {
            autoAlpha: 1,
            y: 0,
            filter: 'blur(0px)',
            duration: 0.35,
            stagger: 0.055,
            delay: 0.38,
            ease: 'power2.out',
          },
        );
      }
      closeRef.current?.focus({ preventScroll: true });
      transitionDirection.current = null;
      return;
    }

    if (direction === 'close') {
      const tile = tileRefs.current.get(activeSlug.current);
      const restore = () => {
        fadeOtherTiles(activeSlug.current, 1, 1);
        scrollControl.resume();
        scrollLocked.current = false;
        tile?.focus({ preventScroll: true });
      };
      if (state && !reducedMotion && tile) {
        flipTween.current = Flip.from(state, {
          targets: tile,
          duration: 0.7,
          ease: 'power3.inOut',
          absolute: true,
          onComplete: restore,
        });
      } else {
        restore();
      }
      transitionDirection.current = null;
    }
  }, [activeTeam, reducedMotion, scrollControl]);

  return (
    <div className={`ap-teams${activeTeam ? ' is-open' : ''}`}>
      <div className="ap-teams-head">
        <h2 className="ap-title">
          <Words text={item.title} />
        </h2>
        <p className="ap-body" data-fade>
          {item.body}
        </p>
      </div>
      <div className="ap-teams-list" data-lenis-prevent>
        {teams.map((team) => {
          const selected = activeTeam?.slug === team.slug;
          return (
            <button
              ref={(element) => {
                if (element) tileRefs.current.set(team.slug, element);
                else tileRefs.current.delete(team.slug);
              }}
              key={team.slug}
              className={`ap-team-tile${selected ? ' is-selected' : ''}`}
              type="button"
              aria-label={`Open ${team.name} details`}
              aria-expanded={selected}
              aria-hidden={selected}
              tabIndex={selected ? -1 : 0}
              data-flip-id={selected ? undefined : `team-${team.slug}`}
              data-team={team.slug}
              style={{
                '--tc': team.color,
                '--logo-scale': team.logoScale ?? 1,
              }}
              onClick={(event) => openTeam(team, event.currentTarget)}
            >
              <span className="ap-team-tile-outline" aria-hidden="true">
                <i className="ap-team-line ap-team-line-top" />
                <i className="ap-team-line ap-team-line-left" />
              </span>
              <span className="ap-team-tile-inner">
                <img className="ap-team-tile-logo" src={team.logo} alt="" />
                <span className="sr-only">{team.name}</span>
              </span>
            </button>
          );
        })}
        <span className="ap-team-empty" aria-hidden="true">
          <i className="ap-team-line ap-team-line-top" />
          <i className="ap-team-line ap-team-line-left" />
        </span>
      </div>
      {activeTeam && (
        <TeamDetail
          team={activeTeam}
          panelRef={panelRef}
          closeRef={closeRef}
          onClose={closeTeam}
        />
      )}
    </div>
  );
}
