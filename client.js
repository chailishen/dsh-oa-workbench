window.__ModuleLoader__.load({
  id: '@local/dsh-oa-workbench',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const {
      useCallback, useEffect, useMemo, useRef, useState,
    } = React;

    const PANEL_ID = 'oa-workbench';
    const API_ROOT = '/api/oa-workbench';
    const PAGE_SIZE = 5;

    const ICON_PATHS = {
      calendar: 'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4m10-4v4M3 10h18M8 15h2m4 0h2',
      refresh: 'M20 11a8 8 0 0 0-14-5L3 9m0-6v6h6m-5 4a8 8 0 0 0 14 5l3-3m0 6v-6h-6',
      search: 'M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
      down: 'M6 9l6 6 6-6',
      left: 'M15 6l-6 6 6 6',
      right: 'M9 6l6 6-6 6',
      close: 'M6 6l12 12M6 18L18 6',
      clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
      star: 'M10 3C11 10 12 11 19 13C12 14 11 16 10 22C8 15 8 15 1 13C8 11 8 10 10 3ZM19 1v6m-3-3h6',
      plane: 'M2 14l8-4V4a2 2 0 0 1 4 0v6l8 4v2l-8-2v5l3 2v1l-5-1-5 1v-1l3-2v-5l-8 2z',
      bill: 'M4 3h16v18l-4-2-4 2-4-2-4 2zM9 7l3 3 3-3m-6 4h6m-6 3h6m-3-4v7',
      seal: 'M5 17v-2q0-2 2-2h2q2-1 0-5c-3-7 9-7 6 0q-2 4 0 5h2q2 0 2 2v2zM4 21h16',
      leave: 'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M9 15l2 2 4-4',
      sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
      moon: 'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z',
      external: 'M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5',
      inbox: 'M4 5h16v14H4zM4 14h5l1 2h4l1-2h5',
      brief: 'M4 8h16v12H4zM9 8V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M4 13h16',
      user: 'M20 21a8 8 0 1 0-16 0M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
    };

    const PALETTE = [
      ['#2468eb', '#e6f0ff'],
      ['#079c83', '#dcf7f1'],
      ['#8052e9', '#f1eaff'],
      ['#e98425', '#fff0de'],
      ['#1687ce', '#e3f5ff'],
    ];

    const HERO_ART = `
<svg viewBox="0 0 1000 165" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
<defs>
<linearGradient id="oaq-sky" x2="0" y2="1"><stop stop-color="#aed7ff"/><stop offset=".74" stop-color="#eff8ff"/></linearGradient>
<linearGradient id="oaq-water" x2=".1" y2="1"><stop stop-color="#c0e6ff"/><stop offset="1" stop-color="#6cb5f6"/></linearGradient>
<linearGradient id="oaq-hill" x2=".6" y2="1"><stop stop-color="#7fb7ff"/><stop offset="1" stop-color="#367de9"/></linearGradient>
<linearGradient id="oaq-air" x2="1" y2=".4"><stop stop-color="#8cceff"/><stop offset=".5" stop-color="#428aff"/><stop offset="1" stop-color="#194add"/></linearGradient>
<g id="oaq-cloud"><path fill="white" opacity=".78" d="M0 21Q5 12 20 14Q30 -9 55 7Q64 -2 75 12Q87 9 92 16Q105 15 113 21Z"/></g>
<g id="oaq-pine"><path fill="currentColor" d="M0 0l-7 18h3l-7 13h5l-8 14H14L6 31h5L4 18h3z"/></g>
<g id="oaq-aero"><path d="M-8 31L-4 45M8 31L4 45" stroke="#4f75ae" fill="none"/><path d="M-5 43H5L4 50H-4Z" fill="#ac6745"/><path d="M-8 35C-15 25-36 6-32-12C-26-44 26-44 32-12C36 6 15 25 8 35Z" fill="url(#oaq-air)"/><path fill="#fff" opacity=".93" d="M-6 35C-17 15-37-21-8-35C-25-18-11 15-3 35ZM5 35C15 9 20-22 3-36C31-29 24 6 8 35Z"/><path d="M-8 33H8L6 37H-6Z" fill="#2157c6"/></g>
</defs>
<path d="M0 0H1000V165H0Z" fill="url(#oaq-sky)"/>
<circle cx="635" cy="79" r="39" fill="#fff8dd"/><circle cx="635" cy="79" r="48" fill="#fff" opacity=".19"/>
<use href="#oaq-cloud" transform="translate(318 42) scale(1.32)"/><use href="#oaq-cloud" transform="translate(526 31) scale(.54)"/><use href="#oaq-cloud" transform="translate(837 28) scale(1.3)"/><use href="#oaq-cloud" transform="translate(688 63) scale(.63)"/>
<path d="M0 110L233 78L295 88L388 67L510 93L580 79L621 94L725 74L772 86L885 58L1000 68V150H0" fill="#bddcff"/>
<path d="M0 99L156 85L295 103L428 78L564 106L665 96L776 110L900 82L1000 101V129H0" fill="#98c9ff"/>
<path d="M0 118H1000V165H0" fill="url(#oaq-water)"/>
<path fill="#68a8f6" d="M0 76Q236 78 340 105Q447 87 583 118H0M660 118Q787 85 850 94L1000 64V119Z"/>
<path fill="#eefaff" opacity=".8" d="M364 122h221l-90 2zM458 134h110l-41 2zM629 127h118l-70 2zM584 151h167l-82 3zM360 156h160l-26 2zM593 121h56l-25 2z"/>
<g class="oaq-boat"><path fill="#3268bd" d="M563 143h37l-6 5h-25z"/><path fill="#fff" d="M583 105v36h-19zM586 117l12 24h-12z"/><path fill="#ff975f" d="M583 105l-8 3 8 2z"/></g>
<path fill="url(#oaq-hill)" d="M0 112Q185 96 262 119T477 143L339 165H0M701 141Q831 99 882 109L1000 72V146Z"/>
<g color="#397fe1"><use href="#oaq-pine" x="888" y="79"/><use href="#oaq-pine" x="915" y="69"/><use href="#oaq-pine" x="955" y="55"/><use href="#oaq-pine" x="977" y="51"/></g>
<path fill="#2866c9" d="M655 165Q744 134 806 136T1000 91V165Z"/>
<g color="#2458b0"><use href="#oaq-pine" transform="translate(862 100) scale(1.2)"/><use href="#oaq-pine" transform="translate(896 94) scale(1.6)"/><use href="#oaq-pine" transform="translate(943 83) scale(1.8)"/><use href="#oaq-pine" transform="translate(985 52) scale(2.5)"/></g>
<path d="M760 165Q852 137 903 143L1000 103V165Z" fill="#214fa5"/>
<g transform="translate(782 53)"><g class="oaq-balloon"><use href="#oaq-aero"/></g></g>
<g transform="translate(491 58) scale(.42)"><g class="oaq-smallball"><use href="#oaq-aero"/></g></g>
<path d="M656 38q5-3 10 2q1-6 8-7M681 48q4-2 7 1q1-4 6-5M626 27q4-2 7 1q1-4 6-5" stroke="#437fcb" fill="none" stroke-width="1.7" stroke-linecap="round"/>
</svg>`;

    const CSS = `
.oaq-root {
  --oaq-accent: var(--dsw-alias-state-business-primary, var(--dsw-alias-brand-primary, #2466ed));
  --oaq-bg: var(--dsw-alias-bg-base, #f4f7fb);
  --oaq-surface: var(--dsw-alias-bg-layer-1, #ffffff);
  --oaq-surface-2: var(--dsw-alias-bg-layer-2, #f8fafd);
  --oaq-text: var(--dsw-alias-label-primary, #17263e);
  --oaq-muted: var(--dsw-alias-label-secondary, #758399);
  --oaq-border: var(--dsw-alias-border-l1, #e9edf4);
  --oaq-border-strong: var(--dsw-alias-border-l2, #dfe5ee);
  --oaq-warn: var(--dsw-alias-state-warn-primary, #b76a0d);
  --oaq-ok: var(--dsw-alias-state-success-primary, #15865e);
  --oaq-error: var(--dsw-alias-state-error-primary, #d34545);
  min-height: 100%;
  overflow-x: hidden;
  background: var(--oaq-bg);
  color: var(--oaq-text);
  font-size: 14px;
  line-height: 1.5;
  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
  isolation: isolate;
}
.oaq-root *, .oaq-root *::before, .oaq-root *::after { box-sizing: border-box; }
.oaq-root :where(button, input, select) { font: inherit; color: inherit; }
.oaq-root :where(button, select) { cursor: pointer; }
.oaq-root :where(button) { border: 0; background: none; padding: 0; display: inline-flex; align-items: center; justify-content: center; gap: 6px; }
.oaq-root :where(button):hover { color: var(--oaq-accent); }
.oaq-root :where(button):disabled { opacity: .38; cursor: default; }
.oaq-root :where(button):disabled:hover { color: inherit; }
.oaq-root a { color: var(--oaq-accent); text-decoration: none; }
.oaq-root a:hover { text-decoration: underline; }
.oaq-root h1, .oaq-root h2, .oaq-root h3, .oaq-root p { margin: 0; }
.oaq-root :focus-visible { outline: 2px solid var(--oaq-accent); outline-offset: 2px; }
.oaq-icon { width: 17px; height: 17px; display: block; flex: none; }
.oaq-wrap { width: min(95%, 1500px); margin: 0 auto; }
.oaq-page { min-height: 100%; }
.oaq-header { background: var(--oaq-surface); border-bottom: 1px solid var(--oaq-border); }
.oaq-header-inner { min-height: 64px; display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.oaq-brand { display: flex; align-items: center; gap: 10px; font-size: 19px; font-weight: 650; letter-spacing: .3px; white-space: nowrap; }
.oaq-brand-mark { width: 32px; height: 34px; display: block; flex: none; }
.oaq-env { margin-left: 2px; font-size: 12px; font-weight: 400; letter-spacing: 0; color: var(--oaq-muted); background: var(--oaq-surface-2); border: 1px solid var(--oaq-border); border-radius: 6px; padding: 2px 8px; }
.oaq-env.is-test { color: var(--oaq-warn); border-color: color-mix(in srgb, var(--oaq-warn) 25%, transparent); background: color-mix(in srgb, var(--oaq-warn) 9%, transparent); }
.oaq-userbar { display: flex; align-items: center; gap: 14px; min-width: 0; }
.oaq-date { display: inline-flex; align-items: center; gap: 7px; font-size: 13px; color: var(--oaq-muted); white-space: nowrap; }
.oaq-refresh { color: var(--oaq-muted); font-size: 13px; white-space: nowrap; }
.oaq-refresh .oaq-icon { width: 15px; height: 15px; }
.oaq-refresh.is-busy .oaq-icon { animation: oaq-spin .75s linear infinite; }
.oaq-divider { width: 1px; height: 18px; background: var(--oaq-border-strong); }
.oaq-person { display: flex; align-items: center; gap: 9px; min-width: 0; }
.oaq-person b { font-weight: 550; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 150px; }
.oaq-avatar { display: inline-grid; place-items: center; width: 32px; height: 32px; border-radius: 50%; background: color-mix(in srgb, var(--oaq-accent) 15%, transparent); color: var(--oaq-accent); font-weight: 600; flex: none; }
.oaq-main { padding: 20px 0 36px; }
.oaq-hero { position: relative; overflow: hidden; border-radius: 16px; min-height: 150px; display: flex; align-items: center; padding: 24px 3.4%; margin-bottom: 20px; background: linear-gradient(106deg, #e3eeff, #cce4ff 65%, #a8d6ff); }
.oaq-art-layer { position: absolute; inset: 0 0 0 auto; width: 78%; height: 100%; pointer-events: none; -webkit-mask-image: linear-gradient(90deg, transparent, #000 27%); mask-image: linear-gradient(90deg, transparent, #000 27%); }
.oaq-art-layer svg { display: block; width: 100%; height: 100%; }
.oaq-greeting { position: relative; z-index: 1; max-width: min(68%, 720px); }
.oaq-greeting-title { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: clamp(25px, 2.05vw, 33px); letter-spacing: .6px; color: #142c51; font-weight: 650; line-height: 1.25; }
.oaq-greeting-icon { width: 28px; height: 28px; color: #f1a51e; }
.oaq-greeting-sub { margin-top: 10px; color: #486282; font-size: 15px; }
.oaq-greeting-sub b { font-size: 19px; color: #155ddd; margin: 0 3px; }
.oaq-greeting-note { display: inline-flex; align-items: center; gap: 8px; margin-top: 8px; padding: 4px 9px; border-radius: 7px; background: rgba(255, 255, 255, .6); color: #6b4b17; font-size: 12px; }
.oaq-greeting-note button { color: #155ddd; text-decoration: underline; font-size: 12px; }
.oaq-boat { animation: oaq-drift 18s ease-in-out infinite alternate; }
.oaq-balloon { animation: oaq-float 5s ease-in-out infinite; }
.oaq-smallball { animation: oaq-float 7s -2s ease-in-out infinite; }
.oaq-layout { display: grid; grid-template-columns: minmax(0, 1fr) clamp(300px, 24.3vw, 365px); gap: 20px; align-items: start; }
.oaq-lists { min-width: 0; display: grid; gap: 20px; }
.oaq-panel { min-width: 0; overflow: hidden; border-radius: 15px; border: 1px solid var(--oaq-border); background: var(--oaq-surface); box-shadow: 0 2px 5px rgba(39, 62, 105, .03); }
.oaq-panel-top { min-height: 55px; padding: 20px 23px 0; display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.oaq-heading { display: flex; align-items: center; gap: 10px; font-size: 18px; font-weight: 650; white-space: nowrap; }
.oaq-heading::before { content: ""; width: 4px; height: 18px; border-radius: 4px; background: var(--oaq-accent); display: block; }
.oaq-inline-loading { display: inline-flex; color: var(--oaq-muted); }
.oaq-inline-loading .oaq-icon { width: 14px; height: 14px; animation: oaq-spin .8s linear infinite; }
.oaq-tools { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; justify-content: flex-end; min-width: 0; }
.oaq-control { display: inline-flex; align-items: center; gap: 7px; height: 34px; padding: 0 10px; border: 1px solid var(--oaq-border-strong); border-radius: 8px; color: var(--oaq-muted); background: var(--oaq-surface); font-size: 13px; }
.oaq-control:focus-within { border-color: var(--oaq-accent); }
.oaq-control .oaq-icon { width: 16px; height: 16px; }
.oaq-search { width: 184px; }
.oaq-search input { width: 100%; border: 0; outline: 0; background: transparent; color: var(--oaq-text); padding: 0; }
.oaq-search input::placeholder { color: var(--oaq-muted); opacity: .8; }
.oaq-search input::-webkit-search-cancel-button { display: none; }
.oaq-search-clear { color: var(--oaq-muted); width: 18px; height: 18px; border-radius: 50%; flex: none; }
.oaq-search-clear .oaq-icon { width: 13px; height: 13px; }
.oaq-filter { position: relative; padding: 0; max-width: 210px; overflow: hidden; }
.oaq-filter select { appearance: none; -webkit-appearance: none; height: 100%; max-width: 100%; padding: 0 30px 0 11px; border: 0; outline: 0; background: transparent; color: var(--oaq-text); text-overflow: ellipsis; }
.oaq-filter > .oaq-icon { position: absolute; right: 8px; pointer-events: none; width: 15px; height: 15px; }
.oaq-notice { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin: 12px 23px 0; padding: 9px 12px; border-radius: 8px; background: color-mix(in srgb, var(--oaq-warn) 10%, transparent); color: var(--oaq-warn); font-size: 12px; }
.oaq-notice.is-error { background: color-mix(in srgb, var(--oaq-error) 9%, transparent); color: var(--oaq-error); }
.oaq-notice button { color: inherit; font-size: 12px; text-decoration: underline; flex: none; }
.oaq-tabs { display: flex; gap: clamp(18px, 2vw, 34px); border-bottom: 1px solid var(--oaq-border); padding: 0 23px; overflow-x: auto; scrollbar-width: none; margin-top: 4px; }
.oaq-tabs::-webkit-scrollbar { display: none; }
.oaq-tab { position: relative; padding: 14px 0 12px; white-space: nowrap; color: var(--oaq-muted); font-size: 13px; gap: 5px; flex: none; }
.oaq-tab:hover { color: var(--oaq-accent); }
.oaq-tab.is-on { color: var(--oaq-accent); font-weight: 600; }
.oaq-tab.is-on::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 2px; border-radius: 2px 2px 0 0; background: var(--oaq-accent); }
.oaq-count { font-size: 12px; line-height: 18px; padding: 0 6px; border-radius: 6px; background: var(--oaq-surface-2); color: var(--oaq-muted); font-weight: 400; }
.oaq-tab.is-on .oaq-count { color: var(--oaq-accent); background: color-mix(in srgb, var(--oaq-accent) 11%, transparent); }
.oaq-table-wrap { min-height: 364px; overflow-x: auto; }
.oaq-table { width: 100%; min-width: 590px; border-spacing: 0; border-collapse: collapse; table-layout: fixed; text-align: left; }
.oaq-table th { height: 39px; padding: 0 8px; background: var(--oaq-surface-2); color: var(--oaq-muted); font-size: 13px; font-weight: 400; white-space: nowrap; }
.oaq-table th:first-child, .oaq-table td:first-child { padding-left: 23px; }
.oaq-table th:last-child, .oaq-table td:last-child { padding-right: 21px; text-align: right; }
.oaq-table td { height: 65px; padding: 0 8px; border-bottom: 1px solid var(--oaq-border); color: var(--oaq-muted); font-size: 13px; vertical-align: middle; }
.oaq-table tbody tr:hover { background: color-mix(in srgb, var(--oaq-accent) 3%, transparent); }
.oaq-table tbody tr:last-child td { border-bottom: 0; }
.oaq-table td.oaq-empty-cell { height: 220px; text-align: center; color: var(--oaq-muted); }
.oaq-name-cell { min-width: 0; max-width: 100%; }
.oaq-root .oaq-title-button { display: block; width: 100%; max-width: 100%; min-width: 0; text-align: left; color: var(--oaq-text); font-size: 14px; font-weight: 500; line-height: 1.35; overflow: hidden; }
.oaq-root .oaq-title-button:hover { color: var(--oaq-accent); text-decoration: underline; text-underline-offset: 3px; }
.oaq-title-text { display: block; width: 100%; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.oaq-sub { display: flex; align-items: center; gap: 4px; margin-top: 4px; max-width: 100%; min-width: 0; overflow: hidden; color: var(--oaq-muted); font-size: 12px; line-height: 18px; white-space: nowrap; }
.oaq-sub-text { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.oaq-sub .oaq-icon { width: 13px; height: 13px; }
.oaq-sub.is-late { color: var(--oaq-warn); }
.oaq-sender { display: flex; align-items: center; gap: 7px; min-width: 0; white-space: nowrap; }
.oaq-sender .oaq-sub-initial, .oaq-initial { display: inline-grid; place-items: center; width: 26px; height: 26px; border-radius: 50%; background: var(--oaq-tile-bg, #e6f0ff); color: var(--oaq-tile-ink, #2468eb); font-size: 12px; flex: none; }
.oaq-sender span:last-child { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.oaq-node { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.oaq-time-cell { display: flex; flex-direction: column; align-items: flex-end; gap: 3px; }
.oaq-time { font-variant-numeric: tabular-nums; white-space: nowrap; }
.oaq-origin-link { display: inline-flex; align-items: center; gap: 2px; font-size: 12px; white-space: nowrap; }
.oaq-origin-link .oaq-icon { width: 12px; height: 12px; }
.oaq-badge { display: inline-flex; align-items: center; gap: 6px; padding: 3px 9px; border-radius: 6px; font-size: 12px; line-height: 1.4; white-space: nowrap; background: color-mix(in srgb, var(--oaq-muted) 12%, transparent); color: var(--oaq-muted); }
.oaq-badge::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: currentColor; flex: none; }
.oaq-badge.is-warn { color: var(--oaq-warn); background: color-mix(in srgb, var(--oaq-warn) 12%, transparent); }
.oaq-badge.is-ok { color: var(--oaq-ok); background: color-mix(in srgb, var(--oaq-ok) 12%, transparent); }
.oaq-badge.is-error { color: var(--oaq-error); background: color-mix(in srgb, var(--oaq-error) 11%, transparent); }
.oaq-badge.is-plain::before { display: none; }
.oaq-link-button { color: var(--oaq-accent); font-size: 13px; gap: 2px; white-space: nowrap; }
.oaq-link-button .oaq-icon { width: 14px; height: 14px; }
.oaq-pager { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 13px 21px; color: var(--oaq-muted); font-size: 13px; flex-wrap: wrap; }
.oaq-pages { display: flex; align-items: center; gap: 6px; }
.oaq-pages button { min-width: 28px; height: 28px; border: 1px solid var(--oaq-border-strong); border-radius: 6px; color: var(--oaq-muted); }
.oaq-pages button.is-current { color: var(--oaq-accent); border-color: color-mix(in srgb, var(--oaq-accent) 40%, transparent); background: color-mix(in srgb, var(--oaq-accent) 9%, transparent); }
.oaq-pages button:not(:disabled):hover { color: var(--oaq-accent); border-color: color-mix(in srgb, var(--oaq-accent) 40%, transparent); }
.oaq-pages span { min-width: 18px; text-align: center; }
.oaq-pages .oaq-prev-next { padding: 0 5px; }
.oaq-pages .oaq-prev-next .oaq-icon { width: 15px; height: 15px; }
.oaq-aside { position: sticky; top: 16px; padding: 0 21px; align-self: start; background: linear-gradient(155deg, color-mix(in srgb, var(--oaq-accent) 8%, var(--oaq-surface)), var(--oaq-surface) 30%); }
.oaq-smart-head { display: flex; align-items: center; gap: 8px; padding: 23px 0 16px; }
.oaq-smart-head .oaq-icon { width: 23px; height: 23px; color: var(--oaq-accent); }
.oaq-smart-head h2 { font-size: 18px; font-weight: 650; white-space: nowrap; }
.oaq-smart-tag { margin-left: 2px; padding: 3px 8px; border-radius: 6px; background: color-mix(in srgb, var(--oaq-accent) 10%, transparent); color: var(--oaq-accent); font-size: 12px; white-space: nowrap; }
.oaq-rec-list { min-height: 60px; }
.oaq-rec { display: flex; align-items: center; gap: 12px; min-height: 86px; padding: 10px 0; border-top: 1px solid var(--oaq-border); }
.oaq-rec:first-child { border-top: 0; }
.oaq-tile { display: inline-grid; place-items: center; width: 43px; height: 43px; border-radius: 13px; flex: none; background: var(--oaq-tile-bg, #e6f0ff); color: var(--oaq-tile-ink, #2468eb); }
.oaq-tile .oaq-icon { width: 25px; height: 25px; }
.oaq-rec-text { min-width: 0; flex: 1; }
.oaq-rec-text h3 { font-size: 15px; font-weight: 550; line-height: 1.35; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.oaq-rec-text p { margin-top: 5px; color: var(--oaq-muted); font-size: 12px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.oaq-launch { margin-left: auto; padding: 6px 14px; border: 1px solid color-mix(in srgb, var(--oaq-accent) 35%, transparent); border-radius: 8px; background: color-mix(in srgb, var(--oaq-accent) 5%, var(--oaq-surface)); color: var(--oaq-accent); font-size: 13px; white-space: nowrap; flex: none; }
.oaq-launch:hover { color: #fff; background: var(--oaq-accent); }
.oaq-aside-empty { padding: 20px 0 28px; color: var(--oaq-muted); font-size: 13px; text-align: center; }
.oaq-aside .oaq-notice { margin: 8px 0 0; }
.oaq-skeleton { display: block; border-radius: 6px; background: linear-gradient(90deg, var(--oaq-surface-2), color-mix(in srgb, var(--oaq-muted) 12%, var(--oaq-surface-2)), var(--oaq-surface-2)); background-size: 200% 100%; animation: oaq-shimmer 1.4s linear infinite; }
.oaq-skeleton-title { width: 62%; height: 13px; }
.oaq-skeleton-sub { width: 38%; height: 10px; margin-top: 8px; }
.oaq-skeleton-row { display: flex; align-items: center; gap: 12px; padding: 14px 0; border-top: 1px solid var(--oaq-border); }
.oaq-skeleton-row:first-child { border-top: 0; }
.oaq-skeleton-tile { width: 43px; height: 43px; border-radius: 13px; flex: none; }
.oaq-skeleton-lines { flex: 1; }
.oaq-empty { padding: 58px 12px; text-align: center; color: var(--oaq-muted); font-size: 13px; }
.oaq-empty button { margin-left: 4px; color: var(--oaq-accent); font-size: 13px; }
.oaq-drawer-layer { position: fixed; inset: 0; z-index: 1000; display: flex; justify-content: flex-end; background: rgba(12, 24, 44, .38); animation: oaq-fade .18s ease-out; }
.oaq-drawer { width: min(445px, 100vw); height: 100%; overflow-y: auto; background: var(--oaq-surface); color: var(--oaq-text); padding: 0 25px 28px; box-shadow: -10px 0 35px rgba(24, 43, 67, .18); animation: oaq-slide .22s ease-out; }
.oaq-drawer-top { position: sticky; top: 0; z-index: 2; display: flex; align-items: center; justify-content: space-between; gap: 10px; height: 70px; border-bottom: 1px solid var(--oaq-border); background: var(--oaq-surface); }
.oaq-drawer-close { width: 30px; height: 30px; border-radius: 8px; background: var(--oaq-surface-2); color: var(--oaq-muted); flex: none; }
.oaq-drawer-close .oaq-icon { width: 16px; height: 16px; }
.oaq-summary { margin: 24px 0; padding: 18px; border-radius: 12px; background: color-mix(in srgb, var(--oaq-accent) 7%, var(--oaq-surface)); }
.oaq-summary h3 { font-size: 16px; line-height: 1.45; overflow-wrap: anywhere; }
.oaq-summary p { margin: 6px 0 12px; color: var(--oaq-muted); font-size: 13px; overflow-wrap: anywhere; }
.oaq-detail-line { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; padding: 14px 0; border-bottom: 1px solid var(--oaq-border); font-size: 13px; }
.oaq-detail-line > span:first-child { color: var(--oaq-muted); flex: none; }
.oaq-detail-line > span:last-child { text-align: right; overflow-wrap: anywhere; }
.oaq-drawer h3.oaq-section-title { margin-top: 22px; font-size: 15px; font-weight: 600; }
.oaq-section-head { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; margin-top: 22px; }
.oaq-section-head h3 { margin: 0; font-size: 15px; font-weight: 600; }
.oaq-section-hint { color: var(--oaq-muted); font-size: 12px; white-space: nowrap; }
.oaq-drawer-warning { margin-top: 10px; padding: 9px 11px; border-radius: 8px; background: color-mix(in srgb, var(--oaq-warn) 10%, transparent); color: var(--oaq-warn); font-size: 12px; line-height: 1.6; }
.oaq-timeline { margin: 18px 4px 4px 8px; }
.oaq-event { position: relative; padding: 0 0 25px 22px; border-left: 2px solid color-mix(in srgb, var(--oaq-accent) 22%, transparent); }
.oaq-event:last-child { border-color: transparent; padding-bottom: 4px; }
.oaq-event::before { content: ""; position: absolute; top: 6px; left: -7px; width: 8px; height: 8px; border: 2px solid var(--oaq-surface); border-radius: 50%; background: var(--oaq-accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--oaq-accent) 12%, transparent); }
.oaq-event-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
.oaq-event-head b { font-size: 14px; font-weight: 600; overflow-wrap: anywhere; }
.oaq-event-action { color: var(--oaq-accent); font-size: 12px; white-space: nowrap; }
.oaq-event-action.is-returned { color: var(--oaq-error); }
.oaq-event-meta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin: 5px 0 0; color: var(--oaq-muted); font-size: 12px; }
.oaq-opinion { margin-top: 10px; padding: 11px 12px; border-radius: 8px; background: var(--oaq-surface-2); color: var(--oaq-muted); font-size: 13px; white-space: pre-wrap; overflow-wrap: anywhere; }
.oaq-log-state { margin-top: 18px; padding: 20px 12px; text-align: center; color: var(--oaq-muted); font-size: 13px; border: 1px dashed var(--oaq-border-strong); border-radius: 10px; }
.oaq-log-state.is-error { color: var(--oaq-error); background: color-mix(in srgb, var(--oaq-error) 6%, transparent); }
.oaq-log-state button { margin-left: 8px; color: var(--oaq-accent); text-decoration: underline; }
.oaq-drawer-note { margin-top: 22px; color: var(--oaq-muted); font-size: 12px; line-height: 1.7; }
.oaq-drawer-link { display: inline-flex; align-items: center; gap: 4px; margin-top: 18px; font-size: 13px; }
.oaq-drawer-link .oaq-icon { width: 14px; height: 14px; }
.oaq-toast { position: fixed; left: 50%; bottom: 30px; z-index: 1100; transform: translate(-50%, 12px); max-width: min(90vw, 520px); padding: 12px 18px; border-radius: 10px; background: #172843; color: #fff; font-size: 13px; line-height: 1.5; text-align: center; box-shadow: 0 6px 30px rgba(18, 42, 81, .22); opacity: 0; pointer-events: none; transition: opacity .18s ease, transform .18s ease; }
.oaq-toast.is-on { opacity: 1; transform: translate(-50%, 0); }
@keyframes oaq-float { 50% { transform: translateY(-5px); } }
@keyframes oaq-drift { to { transform: translateX(-30px); } }
@keyframes oaq-spin { to { transform: rotate(360deg); } }
@keyframes oaq-shimmer { to { background-position: -200% 0; } }
@keyframes oaq-fade { from { opacity: 0; } }
@keyframes oaq-slide { from { transform: translateX(100%); } }
@media (max-width: 1120px) {
  .oaq-wrap { width: 96%; }
  .oaq-layout { grid-template-columns: minmax(0, 1fr) clamp(280px, 25vw, 310px); gap: 14px; }
  .oaq-lists { gap: 14px; }
  .oaq-hero { margin-bottom: 14px; }
  .oaq-aside { padding: 0 15px; }
  .oaq-rec { gap: 9px; }
  .oaq-tabs { gap: 16px; }
  .oaq-tab { font-size: 12.5px; }
  .oaq-search { width: 145px; }
  .oaq-date { display: none; }
}
@media (max-width: 900px) {
  .oaq-layout { grid-template-columns: minmax(0, 1fr); }
  .oaq-aside { position: static; padding: 0 20px; }
  .oaq-rec-list { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); column-gap: 24px; }
  .oaq-rec:nth-child(2) { border-top: 0; }
  .oaq-greeting { max-width: 80%; }
  .oaq-art-layer { width: 70%; opacity: .88; }
  .oaq-header-inner { min-height: 56px; }
}
@media (max-width: 620px) {
  .oaq-wrap { width: 94%; }
  .oaq-main { padding-top: 12px; }
  .oaq-hero { min-height: 136px; padding: 20px 6%; }
  .oaq-greeting { max-width: 100%; }
  .oaq-art-layer { opacity: .45; width: 100%; }
  .oaq-person b { display: none; }
  .oaq-divider { display: none; }
  .oaq-panel-top { padding: 16px 16px 0; }
  .oaq-tabs { padding: 0 16px; margin-top: 8px; }
  .oaq-table th:first-child, .oaq-table td:first-child { padding-left: 16px; }
  .oaq-table th:last-child, .oaq-table td:last-child { padding-right: 16px; }
  .oaq-notice { margin: 12px 16px 0; }
  .oaq-tools { width: 100%; justify-content: flex-start; }
  .oaq-search { flex: 1; min-width: 130px; width: auto; }
  .oaq-filter { max-width: 46%; flex: 1; }
  .oaq-pager { padding: 12px 16px; }
}
@media (prefers-reduced-motion: reduce) {
  .oaq-root *, .oaq-root *::before, .oaq-root *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }
}
`;

    function Icon({ name, className = '', style }) {
      return h('svg', {
        className: `oaq-icon ${className}`.trim(),
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.8,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
        focusable: false,
        style,
      }, h('path', { d: ICON_PATHS[name] || ICON_PATHS.brief }));
    }

    function BrandMark() {
      return h('svg', {
        className: 'oaq-brand-mark', viewBox: '0 0 34 34', 'aria-hidden': true,
      },
        h('defs', null,
          h('linearGradient', { id: 'oaq-logo-gradient', x2: 1, y2: 1 },
            h('stop', { stopColor: '#54aaff' }),
            h('stop', { offset: 1, stopColor: '#174ee8' }))),
        h('path', { fill: 'url(#oaq-logo-gradient)', d: 'M2 10Q2 8 4 7L16 1Q17 0 19 1L31 7Q34 9 31 11L18 18Q17 19 15 18L3 12Q2 11 2 10' }),
        h('path', { fill: '#2866ed', d: 'M2 15l14 7q1 .5 2 0l14-7v5l-14 7q-1 .5-2 0L2 20z' }),
        h('path', { fill: '#79acff', d: 'M2 23l14 7q1 .5 2 0l14-7v4l-14 7h-2L2 27z' }));
    }

    function PanelIcon() {
      return h('svg', {
        width: 17, height: 17, viewBox: '0 0 24 24', fill: 'none',
        stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round',
        'aria-hidden': true,
      },
        h('rect', { x: 3.5, y: 4.5, width: 17, height: 15, rx: 3 }),
        h('path', { d: 'M3.5 12.5h4.8l1.5 2.1h4.4l1.5-2.1h4.8M8 8.7h8M8 15.5h5.2' }));
    }

    function toneStyle(seed) {
      let hash = 0;
      for (let i = 0; i < seed.length; i += 1) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
      const [ink, bg] = PALETTE[hash % PALETTE.length];
      return { '--oaq-tile-ink': ink, '--oaq-tile-bg': bg };
    }

    function initialOf(name) {
      const text = String(name || '').trim();
      return text ? Array.from(text)[0] : '—';
    }

    function pad2(number) {
      return String(number).padStart(2, '0');
    }

    function formatHeaderDate(now) {
      const date = new Date(now);
      return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日　星期${'日一二三四五六'[date.getDay()]}`;
    }

    function formatDateTime(epoch) {
      if (epoch === null || epoch === undefined || !Number.isFinite(epoch)) return '—';
      const date = new Date(epoch);
      if (Number.isNaN(date.getTime())) return '—';
      return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())} ${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
    }

    function elapsedText(now, epoch) {
      if (epoch === null || epoch === undefined || !Number.isFinite(epoch)) return '—';
      const minutes = Math.max(0, Math.floor((now - epoch) / 60000));
      if (minutes < 1) return '刚刚';
      const hours = Math.floor(minutes / 60);
      if (hours >= 24) return `${Math.floor(hours / 24)}天${hours % 24}小时`;
      if (hours > 0) return `${hours}小时${minutes % 60}分钟`;
      return `${minutes}分钟`;
    }

    function greetingForHour(hour) {
      if (hour < 5) return '晚上好';
      if (hour < 9) return '早上好';
      if (hour < 12) return '上午好';
      if (hour < 14) return '中午好';
      if (hour < 18) return '下午好';
      return '晚上好';
    }

    function safeLink(url) {
      const text = String(url || '').trim();
      return /^https?:\/\//i.test(text) ? text : '';
    }

    function workflowIcon(name) {
      const text = String(name || '');
      if (text.includes('出差') || text.includes('差旅') && text.includes('申请')) return 'plane';
      if (text.includes('报销') || text.includes('费用')) return 'bill';
      if (text.includes('请假') || text.includes('休假') || text.includes('假')) return 'leave';
      if (text.includes('用印') || text.includes('合同') || text.includes('公章')) return 'seal';
      if (text.includes('采购')) return 'brief';
      return 'star';
    }

    function workflowTone(name) {
      const text = String(name || '');
      if (text.includes('出差') || text.includes('差旅')) return ['#2468eb', '#e6f0ff'];
      if (text.includes('报销') || text.includes('费用')) return ['#1687ce', '#e3f5ff'];
      if (text.includes('请假') || text.includes('休假')) return ['#079c83', '#dcf7f1'];
      if (text.includes('用印') || text.includes('合同')) return ['#8052e9', '#f1eaff'];
      if (text.includes('采购')) return ['#e98425', '#fff0de'];
      return ['#2468eb', '#e6f0ff'];
    }

    async function api(action, params = {}) {
      const query = new URLSearchParams();
      query.set('action', action);
      for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== null && value !== '') query.set(key, String(value));
      }
      let response;
      try {
        response = await fetch(`${API_ROOT}?${query.toString()}`, {
          method: 'GET',
          credentials: 'same-origin',
          headers: { Accept: 'application/json' },
        });
      } catch {
        throw new Error('无法连接 OA 工作台服务，请检查网络后重试。');
      }
      let payload = null;
      try {
        payload = await response.json();
      } catch {
        // Handled below with a status-based message.
      }
      if (!response.ok || !payload?.ok) {
        const error = new Error(payload?.error?.message || `OA 服务请求失败（${response.status}）`);
        error.code = payload?.error?.code;
        throw error;
      }
      return payload.data;
    }

    function useLoad(loader, queryKey = '') {
      const [state, setState] = useState({ data: null, loading: true, error: null, key: queryKey });
      const [attempt, setAttempt] = useState(0);
      const runId = useRef(0);
      useEffect(() => {
        const current = ++runId.current;
        setState(previous => previous.key === queryKey
          ? { ...previous, loading: true, error: null }
          : { data: null, loading: true, error: null, key: queryKey });
        Promise.resolve().then(loader).then(data => {
          if (current !== runId.current) return;
          setState({ data, loading: false, error: null, key: queryKey });
        }).catch(error => {
          if (current !== runId.current) return;
          setState(previous => ({ ...previous, loading: false, error, key: queryKey }));
        });
        return () => {
          if (current === runId.current) runId.current += 1;
        };
      }, [loader, attempt, queryKey]);
      const reload = useCallback(() => setAttempt(value => value + 1), []);
      const current = state.key === queryKey;
      return {
        ...state,
        data: current ? state.data : null,
        loading: current ? state.loading : true,
        reload,
      };
    }

    function useNow() {
      const [now, setNow] = useState(() => Date.now());
      useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), 30000);
        return () => clearInterval(timer);
      }, []);
      return now;
    }

    function useDebounced(value, delay = 350) {
      const [debounced, setDebounced] = useState(value);
      useEffect(() => {
        const timer = setTimeout(() => setDebounced(value), delay);
        return () => clearTimeout(timer);
      }, [value, delay]);
      return debounced;
    }

    function useToast() {
      const [message, setMessage] = useState('');
      const timer = useRef(null);
      useEffect(() => () => clearTimeout(timer.current), []);
      const show = useCallback(text => {
        setMessage(text);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setMessage(''), 3200);
      }, []);
      return [message, show];
    }

    function Notice({ tone = 'warn', children, onRetry }) {
      return h('div', { className: `oaq-notice${tone === 'error' ? ' is-error' : ''}`, role: 'status' },
        h('span', null, children),
        onRetry ? h('button', { type: 'button', onClick: onRetry }, '重试') : null);
    }

    function StatusBadge({ category, label }) {
      const toneClass = category === 'progress'
        ? ' is-warn'
        : category === 'completed'
          ? ' is-ok'
          : category === 'returned'
            ? ' is-error'
            : '';
      return h('span', { className: `oaq-badge${toneClass}${!label ? ' is-plain' : ''}` }, label || '—');
    }

    function Tabs({ items, active, onChange }) {
      return h('div', { className: 'oaq-tabs', role: 'group', 'aria-label': '流程列表分类' },
        items.map(item => h('button', {
          key: item.key,
          type: 'button',
          'aria-pressed': active === item.key,
          className: `oaq-tab${active === item.key ? ' is-on' : ''}`,
          onClick: () => onChange(item.key),
        }, item.label, item.count !== null && item.count !== undefined
          ? h('span', { className: 'oaq-count' }, String(item.count))
          : null)));
    }

    function SearchBox({ value, onChange, placeholder, label }) {
      return h('label', { className: 'oaq-control oaq-search' },
        h(Icon, { name: 'search' }),
        h('input', {
          type: 'search',
          value,
          placeholder,
          'aria-label': label,
          autoComplete: 'off',
          spellCheck: false,
          onChange: event => onChange(event.target.value),
        }),
        value ? h('button', {
          type: 'button',
          className: 'oaq-search-clear',
          'aria-label': '清空搜索',
          onClick: () => onChange(''),
        }, h(Icon, { name: 'close' })) : null);
    }

    function WorkflowFilter({ value, onChange, workflows }) {
      const groups = useMemo(() => {
        const byType = new Map();
        for (const workflow of workflows || []) {
          if (!workflow?.id) continue;
          const typeName = workflow.typeName || '其他';
          if (!byType.has(typeName)) byType.set(typeName, []);
          byType.get(typeName).push(workflow);
        }
        return [...byType.entries()].map(([typeName, items]) => ({
          typeName,
          items: items.slice().sort((a, b) => String(a.name).localeCompare(String(b.name), 'zh-CN')),
        }));
      }, [workflows]);
      return h('label', { className: 'oaq-control oaq-filter' },
        h('select', {
          value,
          'aria-label': '筛选流程类型',
          onChange: event => onChange(event.target.value),
        },
          h('option', { value: '' }, '全部类型'),
          groups.map(group => h('optgroup', { key: group.typeName, label: group.typeName },
            group.items.map(workflow => h('option', { key: workflow.id, value: workflow.id }, workflow.name))))),
        h(Icon, { name: 'down' }));
    }

    function PageNumbers({ current, total, onPage }) {
      const entries = [];
      for (let page = 1; page <= total; page += 1) {
        if (total > 5 && page !== 1 && page !== total && Math.abs(page - current) > 1) {
          if (page === 2 || page === total - 1) entries.push({ key: `gap-${page}`, label: '…' });
          continue;
        }
        entries.push({ key: page, page });
      }
      return h('div', { className: 'oaq-pages' },
        h('button', {
          type: 'button', className: 'oaq-prev-next', 'aria-label': '上一页',
          disabled: current <= 1, onClick: () => onPage(current - 1),
        }, h(Icon, { name: 'left' })),
        entries.map(entry => entry.page
          ? h('button', {
            key: entry.key,
            type: 'button',
            className: entry.page === current ? 'is-current' : '',
            'aria-current': entry.page === current ? 'page' : undefined,
            'aria-label': `第 ${entry.page} 页`,
            onClick: () => onPage(entry.page),
          }, String(entry.page))
          : h('span', { key: entry.key, 'aria-hidden': true }, entry.label)),
        h('button', {
          type: 'button', className: 'oaq-prev-next', 'aria-label': '下一页',
          disabled: current >= total, onClick: () => onPage(current + 1),
        }, h(Icon, { name: 'right' })));
    }

    function Pager({ page, totalPages, totalItems, onPage }) {
      return h('div', { className: 'oaq-pager' },
        h('span', { 'aria-live': 'polite' }, `共 ${totalItems} 条`),
        h(PageNumbers, { current: page, total: totalPages, onPage }));
    }

    function SkeletonRows({ columns }) {
      return [0, 1, 2, 3].map(index => h('tr', { key: index, 'aria-hidden': true },
        h('td', { colSpan: columns },
          h('span', { className: 'oaq-skeleton oaq-skeleton-title' }),
          h('span', { className: 'oaq-skeleton oaq-skeleton-sub' }))));
    }

    function EmptyRow({ columns, filtered, onReset, emptyText }) {
      return h('tr', null, h('td', { colSpan: columns, className: 'oaq-empty-cell' },
        h('div', { className: 'oaq-empty' },
          filtered ? '暂无符合条件的流程' : emptyText,
          filtered && onReset ? h('button', { type: 'button', onClick: onReset }, '重置筛选') : null)));
    }

    function mergeWorkflowOptions(catalogItems, items) {
      const byId = new Map();
      for (const workflow of catalogItems || []) {
        if (workflow?.id) byId.set(String(workflow.id), {
          id: String(workflow.id),
          name: workflow.name || '',
          typeName: workflow.typeName || '',
        });
      }
      for (const item of items || []) {
        const id = String(item?.workflowId || '');
        if (id && !byId.has(id) && item.workflowName) {
          byId.set(id, {
            id,
            name: item.workflowName,
            typeName: item.workflowTypeName || '',
          });
        }
      }
      return [...byId.values()];
    }

    function TodoPanel({ refreshTick, now, onOpen, onLoadingChange }) {
      const [tab, setTab] = useState('all');
      const [page, setPage] = useState(1);
      const [titleDraft, setTitleDraft] = useState('');
      const [workflowId, setWorkflowId] = useState('');
      const queryTitle = useDebounced(titleDraft.trim(), 350);
      const loader = useCallback(() => api('todos', { title: queryTitle, workflowId }), [queryTitle, workflowId, refreshTick]);
      const state = useLoad(loader, `${queryTitle}\u0000${workflowId}`);
      useEffect(() => { onLoadingChange('todo', state.loading); }, [onLoadingChange, state.loading]);
      const data = state.data;
      const items = data?.items || [];

      useEffect(() => { setPage(1); }, [tab, queryTitle, workflowId]);
      const counts = useMemo(() => {
        if (!data) return { all: null, today: null, over24: null, over72: null };
        const nowMs = now;
        const midnight = new Date(nowMs);
        midnight.setHours(0, 0, 0, 0);
        const start = midnight.getTime();
        let today = 0;
        let over24 = 0;
        let over72 = 0;
        for (const item of items) {
          if (item.receivedAt === null || item.receivedAt === undefined) continue;
          if (item.receivedAt >= start && item.receivedAt <= nowMs) today += 1;
          const age = nowMs - item.receivedAt;
          if (age > 24 * 3600 * 1000) over24 += 1;
          if (age > 72 * 3600 * 1000) over72 += 1;
        }
        const complete = data.complete === true;
        return {
          all: data.allCount,
          today: complete ? today : null,
          over24: complete ? over24 : null,
          over72: complete ? over72 : null,
        };
      }, [data, items, now]);

      let rows = items;
      if (tab === 'today') {
        const midnight = new Date(now);
        midnight.setHours(0, 0, 0, 0);
        rows = items.filter(item => item.receivedAt !== null && item.receivedAt !== undefined
          && item.receivedAt >= midnight.getTime() && item.receivedAt <= now);
      } else if (tab === 'over24') {
        rows = items.filter(item => item.receivedAt !== null && item.receivedAt !== undefined
          && now - item.receivedAt > 24 * 3600 * 1000);
      } else if (tab === 'over72') {
        rows = items.filter(item => item.receivedAt !== null && item.receivedAt !== undefined
          && now - item.receivedAt > 72 * 3600 * 1000);
      }
      const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
      useEffect(() => {
        if (page > totalPages) setPage(totalPages);
      }, [page, totalPages]);
      const safePage = Math.min(page, totalPages);
      const visible = rows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
      const filtered = Boolean(queryTitle || workflowId);
      const workflowOptions = useMemo(
        () => mergeWorkflowOptions(data?.workflowOptions || [], items),
        [data, items],
      );
      const tabs = [
        { key: 'all', label: '全部', count: counts.all },
        { key: 'today', label: '今日新增', count: counts.today },
        { key: 'over24', label: '停留超24小时', count: counts.over24 },
        { key: 'over72', label: '停留超3天', count: counts.over72 },
      ];
      const resetFilters = () => {
        setTitleDraft('');
        setWorkflowId('');
        setTab('all');
        setPage(1);
      };
      const errorNotice = state.error && data
        ? h(Notice, { tone: 'error', onRetry: state.reload }, '刷新失败，当前显示上次加载的结果。')
        : data?.warning ? h(Notice, null, data.warning) : null;

      return h('section', { className: 'oaq-panel', 'aria-labelledby': 'oaq-todo-heading' },
        h('div', { className: 'oaq-panel-top' },
          h('h2', { className: 'oaq-heading', id: 'oaq-todo-heading' }, '待办中心',
            state.loading && data ? h('span', { className: 'oaq-inline-loading', 'aria-label': '加载中' }, h(Icon, { name: 'refresh' })) : null),
          h('div', { className: 'oaq-tools' },
            h(SearchBox, { value: titleDraft, onChange: setTitleDraft, placeholder: '搜索流程名称', label: '待办中心搜索流程名称' }),
            h(WorkflowFilter, { value: workflowId, onChange: setWorkflowId, workflows: workflowOptions }))),
        errorNotice,
        h(Tabs, { items: tabs, active: tab, onChange: setTab }),
        h('div', { className: 'oaq-table-wrap' },
          h('table', { className: 'oaq-table', 'aria-label': '待办中心', 'aria-busy': state.loading },
            h('colgroup', null,
              h('col'), h('col', { style: { width: '112px' } }),
              h('col', { style: { width: '160px' } }), h('col', { style: { width: '150px' } })),
            h('thead', null, h('tr', null,
              h('th', null, '流程名称'), h('th', null, '发起人'),
              h('th', null, '当前环节'), h('th', null, '接收时间'))),
            h('tbody', null,
              !data && state.loading ? h(SkeletonRows, { columns: 4 })
                : !data && state.error
                  ? h('tr', null, h('td', { colSpan: 4, className: 'oaq-empty-cell' },
                    h('div', { className: 'oaq-log-state is-error' }, state.error.message,
                      h('button', { type: 'button', onClick: state.reload }, '重试'))))
                  : visible.length === 0
                    ? h(EmptyRow, { columns: 4, filtered, onReset: resetFilters, emptyText: '暂无待办' })
                    : visible.map(item => h('tr', { key: item.requestId },
                      h('td', null,
                        h('div', { className: 'oaq-name-cell' },
                          h('button', {
                            type: 'button', className: 'oaq-title-button', title: item.requestName || '',
                            onClick: () => onOpen(item),
                          }, h('span', { className: 'oaq-title-text' }, item.requestName || '—')),
                          h('div', { className: `oaq-sub${item.receivedAt !== null && now - item.receivedAt > 72 * 3600 * 1000 ? ' is-late' : ''}` },
                            h(Icon, { name: 'clock' }),
                            h('span', { className: 'oaq-sub-text' }, `已停留 ${elapsedText(now, item.receivedAt)}`)))),
                      h('td', null, h('div', { className: 'oaq-sender' },
                        h('span', { className: 'oaq-sub-initial', style: toneStyle(item.creatorName || item.requestId) }, initialOf(item.creatorName)),
                        h('span', { title: item.creatorName || '' }, item.creatorName || '—'))),
                      h('td', null, h('span', { className: 'oaq-node', title: item.currentNodeNames || '' }, item.currentNodeNames || '—')),
                      h('td', null, h('div', { className: 'oaq-time-cell' },
                        h('span', { className: 'oaq-time' }, formatDateTime(item.receivedAt)),
                        safeLink(item.pcUrl) ? h('a', {
                          className: 'oaq-origin-link', href: safeLink(item.pcUrl), target: '_blank', rel: 'noopener noreferrer',
                        }, 'OA 原单', h(Icon, { name: 'external' })) : null))))))),
        h(Pager, { page: safePage, totalPages, totalItems: rows.length, onPage: setPage }));
    }

    function MinePanel({ refreshTick, now, onOpen, onLoadingChange }) {
      const [tab, setTab] = useState('all');
      const [page, setPage] = useState(1);
      const [titleDraft, setTitleDraft] = useState('');
      const [workflowId, setWorkflowId] = useState('');
      const queryTitle = useDebounced(titleDraft.trim(), 350);
      const loader = useCallback(() => api('mine', { title: queryTitle, workflowId }), [queryTitle, workflowId, refreshTick]);
      const state = useLoad(loader, `${queryTitle}\u0000${workflowId}`);
      useEffect(() => { onLoadingChange('mine', state.loading); }, [onLoadingChange, state.loading]);
      const data = state.data;
      const items = data?.items || [];

      useEffect(() => { setPage(1); }, [tab, queryTitle, workflowId]);
      const counts = useMemo(() => {
        if (!data) return { all: null, progress: null, completed: null, returned: null };
        const complete = data.complete === true;
        const countsByStatus = { progress: 0, completed: 0, returned: 0 };
        for (const item of items) {
          if (item.statusCategory in countsByStatus) countsByStatus[item.statusCategory] += 1;
        }
        return {
          all: data.allCount,
          progress: complete ? countsByStatus.progress : null,
          completed: complete ? countsByStatus.completed : null,
          returned: complete ? countsByStatus.returned : null,
        };
      }, [data, items]);
      const rows = tab === 'all' ? items : items.filter(item => item.statusCategory === tab);
      const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
      useEffect(() => { if (page > totalPages) setPage(totalPages); }, [page, totalPages]);
      const safePage = Math.min(page, totalPages);
      const visible = rows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
      const filtered = Boolean(queryTitle || workflowId);
      const workflowOptions = useMemo(
        () => mergeWorkflowOptions(data?.workflowOptions || [], items),
        [data, items],
      );
      const tabs = [
        { key: 'all', label: '全部', count: counts.all },
        { key: 'progress', label: '审批中', count: counts.progress },
        { key: 'completed', label: '已完成', count: counts.completed },
        { key: 'returned', label: '已退回', count: counts.returned },
      ];
      const resetFilters = () => {
        setTitleDraft('');
        setWorkflowId('');
        setTab('all');
        setPage(1);
      };
      const errorNotice = state.error && data
        ? h(Notice, { tone: 'error', onRetry: state.reload }, '刷新失败，当前显示上次加载的结果。')
        : data?.warning ? h(Notice, null, data.warning) : null;

      return h('section', { className: 'oaq-panel', 'aria-labelledby': 'oaq-mine-heading' },
        h('div', { className: 'oaq-panel-top' },
          h('h2', { className: 'oaq-heading', id: 'oaq-mine-heading' }, '我发起的',
            state.loading && data ? h('span', { className: 'oaq-inline-loading', 'aria-label': '加载中' }, h(Icon, { name: 'refresh' })) : null),
          h('div', { className: 'oaq-tools' },
            h(SearchBox, { value: titleDraft, onChange: setTitleDraft, placeholder: '搜索流程名称', label: '我发起的搜索流程名称' }),
            h(WorkflowFilter, { value: workflowId, onChange: setWorkflowId, workflows: workflowOptions }))),
        errorNotice,
        h(Tabs, { items: tabs, active: tab, onChange: setTab }),
        h('div', { className: 'oaq-table-wrap' },
          h('table', { className: 'oaq-table', 'aria-label': '我发起的', 'aria-busy': state.loading },
            h('colgroup', null,
              h('col'), h('col', { style: { width: '150px' } }),
              h('col', { style: { width: '100px' } }), h('col', { style: { width: '112px' } })),
            h('thead', null, h('tr', null,
              h('th', null, '流程名称'), h('th', null, '流程类型'),
              h('th', null, '流程状态'), h('th', null, '操作'))),
            h('tbody', null,
              !data && state.loading ? h(SkeletonRows, { columns: 4 })
                : !data && state.error
                  ? h('tr', null, h('td', { colSpan: 4, className: 'oaq-empty-cell' },
                    h('div', { className: 'oaq-log-state is-error' }, state.error.message,
                      h('button', { type: 'button', onClick: state.reload }, '重试'))))
                  : visible.length === 0
                    ? h(EmptyRow, { columns: 4, filtered, onReset: resetFilters, emptyText: '还没有我发起的流程' })
                    : visible.map(item => h('tr', { key: item.requestId },
                      h('td', null,
                        h('div', { className: 'oaq-name-cell' },
                          h('button', {
                            type: 'button', className: 'oaq-title-button', title: item.requestName || '',
                            onClick: () => onOpen(item),
                          }, h('span', { className: 'oaq-title-text' }, item.requestName || '—')))),
                      h('td', null, h('span', { className: 'oaq-node', title: item.workflowName || '' }, item.workflowName || '—')),
                      h('td', null, h(StatusBadge, { category: item.statusCategory, label: item.statusLabel })),
                      h('td', null, h('button', {
                        type: 'button', className: 'oaq-link-button', onClick: () => onOpen(item),
                      }, '查看进度', h(Icon, { name: 'right' })))))))),
        h(Pager, { page: safePage, totalPages, totalItems: rows.length, onPage: setPage }));
    }

    function SmartPanel({ refreshTick, onLaunch, onLoadingChange }) {
      const loader = useCallback(() => api('smart'), [refreshTick]);
      const state = useLoad(loader, 'smart');
      useEffect(() => { onLoadingChange('smart', state.loading); }, [onLoadingChange, state.loading]);
      const data = state.data;
      const items = data?.items || [];

      return h('aside', { className: 'oaq-panel oaq-aside', 'aria-labelledby': 'oaq-smart-heading' },
        h('div', { className: 'oaq-smart-head' },
          h(Icon, { name: 'star' }),
          h('h2', { id: 'oaq-smart-heading' }, '智能发起'),
          h('span', { className: 'oaq-smart-tag' }, '猜你想要')),
        state.error && data ? h(Notice, { tone: 'error', onRetry: state.reload }, '刷新失败，显示上次结果。') : null,
        data?.warning ? h(Notice, null, data.warning) : null,
        !data && state.loading
          ? h('div', { className: 'oaq-rec-list', 'aria-busy': 'true', 'aria-label': '正在加载智能发起推荐' },
            [0, 1, 2, 3, 4].map(index => h('div', { key: index, className: 'oaq-skeleton-row', 'aria-hidden': true },
              h('span', { className: 'oaq-skeleton oaq-skeleton-tile' }),
              h('div', { className: 'oaq-skeleton-lines' },
                h('span', { className: 'oaq-skeleton oaq-skeleton-title' }),
                h('span', { className: 'oaq-skeleton oaq-skeleton-sub' })))))
          : !data && state.error
            ? h('div', { className: 'oaq-log-state is-error' }, state.error.message,
              h('button', { type: 'button', onClick: state.reload }, '重试'))
            : items.length === 0
              ? h('div', { className: 'oaq-aside-empty' }, '暂无可推荐流程')
              : h('div', { className: 'oaq-rec-list' },
                items.map((item, index) => {
                  const [ink, bg] = workflowTone(item.name);
                  return h('div', { className: 'oaq-rec', key: item.workflowId || `${item.name}-${index}` },
                    h('span', { className: 'oaq-tile', style: { '--oaq-tile-ink': ink, '--oaq-tile-bg': bg } },
                      h(Icon, { name: workflowIcon(item.name) })),
                    h('div', { className: 'oaq-rec-text' },
                      h('h3', { title: item.name }, item.name || '—'),
                      h('p', { title: item.reason || '' }, item.reason || '常用入口')),
                    h('button', {
                      type: 'button', className: 'oaq-launch', 'aria-label': `发起${item.name || ''}`,
                      title: '发起功能将在后续版本开放',
                      onClick: () => onLaunch(item),
                    }, '发起'));
                })));
    }

    function Drawer({ drawer, onClose }) {
      const open = Boolean(drawer);
      const kind = drawer?.kind;
      const item = drawer?.item;
      const [logState, setLogState] = useState({ data: null, loading: false, error: null });
      const [logAttempt, setLogAttempt] = useState(0);
      const closeRef = useRef(null);
      const drawerRef = useRef(null);
      const previousFocusRef = useRef(null);

      useEffect(() => {
        if (!open) return undefined;
        previousFocusRef.current = document.activeElement;
        const onKeyDown = event => {
          if (event.key === 'Escape') {
            onClose();
            return;
          }
          if (event.key !== 'Tab') return;
          const root = drawerRef.current;
          if (!root) return;
          const focusable = [...root.querySelectorAll(
            'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
          )].filter(el => el.getAttribute('aria-hidden') !== 'true');
          if (!focusable.length) {
            event.preventDefault();
            root.focus();
            return;
          }
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          if (!root.contains(document.activeElement)) {
            event.preventDefault();
            first.focus();
          } else if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        };
        window.addEventListener('keydown', onKeyDown);
        requestAnimationFrame(() => closeRef.current?.focus());
        return () => {
          window.removeEventListener('keydown', onKeyDown);
          if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
            previousFocusRef.current.focus();
          }
        };
      }, [open, onClose]);

      useEffect(() => {
        if (!open || kind !== 'mine' || !item?.requestId) return undefined;
        let alive = true;
        setLogState({ data: null, loading: true, error: null });
        api('logs', { requestId: item.requestId }).then(data => {
          if (alive) setLogState({ data, loading: false, error: null });
        }).catch(error => {
          if (alive) setLogState({ data: null, loading: false, error });
        });
        return () => { alive = false; };
      }, [open, kind, item?.requestId, logAttempt]);

      if (!open) return null;
      const titleId = 'oaq-drawer-title';
      const link = safeLink(kind === 'mine' ? item.formUrl : item.pcUrl);
      const summaryMeta = kind === 'mine'
        ? `申请 ID ${item.requestId}　·　${item.workflowName || '—'}`
        : `申请 ID ${item.requestId}${item.requestName ? `　·　${item.currentNodeNames || '—'}` : ''}`;
      return h('div', {
        className: 'oaq-drawer-layer',
        onMouseDown: event => { if (event.target === event.currentTarget) onClose(); },
      }, h('div', {
        className: 'oaq-drawer', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': titleId,
        tabIndex: -1, ref: drawerRef,
      },
        h('div', { className: 'oaq-drawer-top' },
          h('h2', { className: 'oaq-heading', id: titleId }, kind === 'mine' ? '申请进度' : '待办详情'),
          h('button', {
            type: 'button', className: 'oaq-drawer-close', 'aria-label': '关闭', ref: closeRef, onClick: onClose,
          }, h(Icon, { name: 'close' }))),
        h('div', { className: 'oaq-summary' },
          h('h3', null, item.requestName || '—'),
          h('p', null, summaryMeta),
          kind === 'mine'
            ? h(StatusBadge, { category: item.statusCategory, label: item.statusLabel })
            : h('span', { className: 'oaq-badge is-warn is-plain' }, '待办')),
        kind === 'todo'
          ? h(React.Fragment, null,
            h('div', { className: 'oaq-detail-line' }, h('span', null, '发起人'), h('span', null, item.creatorName || '—')),
            h('div', { className: 'oaq-detail-line' }, h('span', null, '当前环节'), h('span', null, item.currentNodeNames || '—')),
            h('div', { className: 'oaq-detail-line' }, h('span', null, '接收时间'), h('span', null, formatDateTime(item.receivedAt))),
            h('div', { className: 'oaq-detail-line' }, h('span', null, '已停留'), h('span', null, elapsedText(Date.now(), item.receivedAt))),
            link ? h('a', { className: 'oaq-drawer-link', href: link, target: '_blank', rel: 'noopener noreferrer' },
              '打开 OA 原单', h(Icon, { name: 'external' })) : null,
            h('p', { className: 'oaq-drawer-note' }, '以上为 OA 待办信息。当前版本仅支持查看，具体办理请打开 OA 原单。'))
          : h(React.Fragment, null,
            h('div', { className: 'oaq-section-head' },
              h('h3', null, '审批记录'),
              h('span', { className: 'oaq-section-hint' }, `单次最多 ${logState.data?.limit ?? 100} 条`)),
            logState.data?.warning
              ? h('div', { className: 'oaq-drawer-warning', role: 'status' }, logState.data.warning)
              : null,
            logState.loading
              ? h('div', { className: 'oaq-log-state', 'aria-live': 'polite' }, '正在加载审批记录…')
              : logState.error
                ? h('div', { className: 'oaq-log-state is-error' }, logState.error.message,
                  h('button', { type: 'button', onClick: () => setLogAttempt(value => value + 1) }, '重试'))
                : logState.data && logState.data.items.length > 0
                  ? h('div', { className: 'oaq-timeline' },
                    logState.data.items.map((log, index) => h('div', { className: 'oaq-event', key: log.id || `${log.at}-${index}` },
                      h('div', { className: 'oaq-event-head' },
                        h('b', null, log.stepName || '审批节点'),
                        h('span', {
                          className: `oaq-event-action${(String(log.actionName || '').includes('退回') || /REJECT/i.test(String(log.actionRaw || ''))) ? ' is-returned' : ''}`,
                        }, log.actionName || '记录')),
                      h('div', { className: 'oaq-event-meta' },
                        h('span', null, log.displayName),
                        h('span', null, '·'),
                        h('span', null, formatDateTime(log.at))),
                      log.content ? h('div', { className: 'oaq-opinion' }, log.content) : null)))
                  : h('div', { className: 'oaq-log-state' }, '暂无审批记录'),
            link ? h('a', { className: 'oaq-drawer-link', href: link, target: '_blank', rel: 'noopener noreferrer' },
              '打开 OA 原单', h(Icon, { name: 'external' })) : null,
            h('p', { className: 'oaq-drawer-note' }, '审批记录由 OA 返回；未返回的发起时间、当前审批人和后续节点不会在此推断。'))));
    }

    function App() {
      const now = useNow();
      const [refreshTick, setRefreshTick] = useState(0);
      const [drawer, setDrawer] = useState(null);
      const [loadingMap, setLoadingMap] = useState({});
      const [toast, showToast] = useToast();
      const markLoading = useCallback((kind, loading) => {
        setLoadingMap(previous => (previous[kind] === loading ? previous : { ...previous, [kind]: loading }));
      }, []);

      const summaryLoader = useCallback(() => api('summary'), [refreshTick]);
      const summary = useLoad(summaryLoader, 'summary');
      const summaryData = summary.data;
      const name = summaryData?.profile?.name || '';
      const todoCount = summaryData?.todoCount;
      const hour = new Date(now).getHours();
      const greeting = greetingForHour(hour);
      const isDaytime = hour >= 5 && hour < 18;
      const busy = Boolean(summary.loading || loadingMap.todo || loadingMap.mine || loadingMap.smart);

      const onRefresh = () => setRefreshTick(value => value + 1);
      const openTodo = item => setDrawer({ kind: 'todo', item });
      const openMine = item => setDrawer({ kind: 'mine', item });
      const closeDrawer = useCallback(() => setDrawer(null), []);
      const launch = item => showToast(`「${item.name}」的发起入口将在后续版本开放。`);
      const env = summaryData?.environment === 'production'
        ? { label: '正式环境', className: '' }
        : summaryData?.environment === 'test'
          ? { label: '测试环境', className: ' is-test' }
          : null;
      const subline = summaryData && todoCount !== null && todoCount !== undefined
        ? (todoCount === 0
          ? h('p', { className: 'oaq-greeting-sub' }, '目前没有待办')
          : h('p', { className: 'oaq-greeting-sub' }, '目前有 ', h('b', null, String(todoCount)), ' 条待办'))
        : null;
      const summaryIssue = summary.error ? '账号与待办信息加载失败' : (summaryData?.warning || null);
      const summaryNotice = summaryIssue
        ? h('div', { className: 'oaq-greeting-note' },
          h('span', null, summaryIssue),
          h('button', { type: 'button', onClick: summary.reload }, '重试'))
        : null;

      return h(React.Fragment, null,
        h('style', null, CSS),
        h('div', { className: 'oaq-root' },
          h('div', {
            className: 'oaq-page',
            inert: drawer ? true : undefined,
            'aria-hidden': drawer ? 'true' : undefined,
          },
            h('header', { className: 'oaq-header' },
              h('div', { className: 'oaq-wrap oaq-header-inner' },
                h('div', { className: 'oaq-brand' },
                  h(BrandMark),
                  h('span', null, 'OA 工作台'),
                  env ? h('span', { className: `oaq-env${env.className}` }, env.label) : null),
                h('div', { className: 'oaq-userbar' },
                  h('span', { className: 'oaq-date' }, h(Icon, { name: 'calendar' }), formatHeaderDate(now)),
                  h('button', {
                    type: 'button', className: `oaq-refresh${busy ? ' is-busy' : ''}`,
                    'aria-label': '刷新数据', 'aria-busy': busy, onClick: onRefresh,
                  }, h(Icon, { name: 'refresh' }), '刷新'),
                  name ? h(React.Fragment, null,
                    h('span', { className: 'oaq-divider' }),
                    h('div', { className: 'oaq-person' },
                      h('span', { className: 'oaq-avatar' }, initialOf(name)),
                      h('b', null, name))) : null))),
            h('main', { className: 'oaq-main' },
              h('div', { className: 'oaq-wrap' },
                h('section', { className: 'oaq-hero', 'aria-labelledby': 'oaq-greeting-heading' },
                  h('div', { className: 'oaq-art-layer', dangerouslySetInnerHTML: { __html: HERO_ART } }),
                  h('div', { className: 'oaq-greeting' },
                    h('h1', { className: 'oaq-greeting-title', id: 'oaq-greeting-heading' },
                      name ? `${name}，${greeting}！` : `${greeting}！`,
                      h(Icon, { name: isDaytime ? 'sun' : 'moon', className: 'oaq-greeting-icon' })),
                    subline,
                    summaryNotice)),
                h('div', { className: 'oaq-layout' },
                  h('div', { className: 'oaq-lists' },
                    h(TodoPanel, { refreshTick, now, onOpen: openTodo, onLoadingChange: markLoading }),
                    h(MinePanel, { refreshTick, now, onOpen: openMine, onLoadingChange: markLoading })),
                  h(SmartPanel, { refreshTick, onLaunch: launch, onLoadingChange: markLoading }))))),
          h(Drawer, { drawer, onClose: closeDrawer }),
          h('div', {
            className: `oaq-toast${toast ? ' is-on' : ''}`,
            role: 'status', 'aria-live': 'polite',
          }, toast)));
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        ctx.effect(() => {
          const offMain = ctx.slots.inject('main', () => ctx.slots.register({
            name: 'main', key: PANEL_ID,
          }, App));
          const offSide = ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
            name: 'sidebar.panellist', id: PANEL_ID, order: 36, label: 'OA工作台',
          }, PanelIcon));
          return () => {
            offMain();
            offSide();
          };
        }, 'OA工作台侧栏入口与主页面');
      },
    };
  },
});
