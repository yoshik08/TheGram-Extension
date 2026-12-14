// Installs the built extension in the locally installed Chrome and Firefox and
// drives it with the keyboard. Instagram is never contacted: requests to
// https://www.instagram.com/ are answered with the synthetic fixture markup
// from tests/fixtures, so the content script runs on its real match pattern.
//
// Usage: npm run build && node scripts/smoke-browsers.mjs [chrome|firefox|all]
// Paths: CHROME_PATH and FIREFOX_PATH override the default install locations.
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import { feedPageAs, feedPost, mediaInfoJson, photoSrcset, postWithCounts, profileInfoJson, profilePage, reelItem, sponsoredPost, THEME_FIXTURE_CSS } from '../tests/fixtures/instagram.ts';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const FIREFOX = process.env.FIREFOX_PATH ?? 'C:/Program Files/Mozilla Firefox/firefox.exe';
const FIREFOX_ID = 'thegram@thegram';
const FIREFOX_UUID = '6f1b1d2e-7c43-4f0e-9b6a-2a3c9e0d5b11';
// Two synthetic accounts. The page served for instagram.com shows `fixtureAccount` as signed in.
const ALICE = 'smoke.alice';
const BOB = 'smoke.bob';
let fixtureAccount = ALICE;
let galleryMediaFixture = false;
/** When set, media-info answers carry a song credit (the song pill step). */
let musicFixture = false;
// Dark appearance with Instagram-like color variables, for the OLED dark checks.
const fixture = () =>
  `<!doctype html><html class="__fb-dark-mode"><head><title>Instagram fixture</title><style>${THEME_FIXTURE_CSS}</style></head><body>${feedPageAs(
    fixtureAccount,
    feedPost('SMOKE111', { href: '/someone/p/SMOKE111/?utm_source=ig_web_copy_link&igsh=abc' }),
    feedPost('SMOKE222'),
  )}</body></html>`;
/** A synthetic profile page, served at /smoke.someone/ for the Profile tools checks. */
const PROFILE_PATH = '/smoke.someone/';
const profileFixture = (username = 'smoke.someone') =>
  `<!doctype html><html class="__fb-dark-mode"><head><title>Instagram fixture</title><style>${THEME_FIXTURE_CSS}</style></head><body>${profilePage(
    username,
  ).replaceAll('fixture.user', fixtureAccount)}</body></html>`;
const CONTROL = '[data-thegram-control="copy-clean-link"]';
const SYNTHETIC_PICTURE =
  '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="0 0 1080 1080"><rect width="1080" height="1080" fill="#222"/><circle cx="540" cy="540" r="400" fill="#8f89ff"/></svg>';

const results = [];
let step = 'start';
function check(browserName, name, pass, detail = '') {
  results.push({ browser: browserName, check: name, result: pass ? 'pass' : 'FAIL', detail });
}

/** Every request the synthetic Instagram page sent to www.instagram.com, for the ghost mode checks. */
let instagramRequests = [];

async function serveFixture(page) {
  await page.setRequestInterception(true);
  page.on('request', (request) => {
    if (request.url().startsWith('https://www.instagram.com/')) {
      // Only the URL: Firefox's WebDriver BiDi client cannot read request bodies synchronously.
      instagramRequests.push(request.url());
      const path = new URL(request.url()).pathname;
      if (path === '/api/v1/users/web_profile_info/') {
        // A synthetic profile (no numeric id, so Follower analysis still stops), for Profile tools' picture viewer.
        const username = new URL(request.url()).searchParams.get('username') ?? 'someone';
        void request.respond({ status: 200, contentType: 'application/json', body: JSON.stringify(profileInfoJson(username)) });
      } else if (musicFixture && path.startsWith('/api/v1/media/')) {
        const body = mediaInfoJson('SMOKEM', 'someone', { video: true });
        body.items[0].clips_metadata = { music_info: { music_asset_info: { title: 'Smoke Song', display_artist: 'Fixture Band' } } };
        void request.respond({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
      } else if (galleryMediaFixture && path.startsWith('/api/v1/media/')) {
        void request.respond({ status: 200, contentType: 'application/json', body: JSON.stringify(mediaInfoJson('SMOKE111', 'gallery.fixture')) });
      } else if (path.startsWith('/api/')) {
        // Instagram's JSON endpoints: an empty answer, so features report "not available" without any real data.
        void request.respond({ status: 200, contentType: 'application/json', body: '{}' });
      } else {
        void request.respond({ status: 200, contentType: 'text/html; charset=utf-8', body: path === PROFILE_PATH ? profileFixture() : path === `/${fixtureAccount}/` ? profileFixture(fixtureAccount) : fixture() });
      }
    } else if (request.url().startsWith('https://scontent.cdninstagram.com/')) {
      // Synthetic "CDN" pictures: a 1080×1080 drawing, never fetched from Instagram.
      void request.respond({ status: 200, contentType: 'image/svg+xml', body: SYNTHETIC_PICTURE });
    } else if (/^(data:|chrome-extension:|moz-extension:)/.test(request.url())) {
      // Local: data URLs and TheGram's own files (the App lock's framed unlock page and its scripts).
      void request.continue();
    } else {
      void request.abort();
    }
  });
}

function collectErrors(page, sink) {
  page.on('pageerror', (error) => sink.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') sink.push(`console: ${message.text()}`);
  });
}

const countControls = (page) => page.$$eval(CONTROL, (nodes) => nodes.length);

// Puppeteer's WebDriver BiDi client does not observe navigations into Firefox's
// extension process, so goto() times out although the page loads. For
// moz-extension:// pages, wait for the page's own ready selector instead.
async function openExtensionPage(page, url, readySelector) {
  const isFirefoxExtensionPage = url.startsWith('moz-extension:');
  try {
    await page.goto(url, { timeout: isFirefoxExtensionPage ? 4000 : 30000 });
  } catch (error) {
    if (!isFirefoxExtensionPage) throw error;
  }
  await page.waitForSelector(readySelector, { timeout: 10000 });
}

async function waitForControls(page, expected, timeout = 5000) {
  try {
    // Mutation polling: rAF polling never fires in a background tab.
    await page.waitForFunction((sel, n) => document.querySelectorAll(sel).length === n, {
      timeout,
      polling: 'mutation',
    }, CONTROL, expected);
    return true;
  } catch {
    return false;
  }
}

// Firefox's BiDi cannot activate tabs showing extension pages; input still reaches them.
async function front(page) {
  await page.bringToFront().catch(() => undefined);
}

/** The dashboard shows one section at a time: open the page that holds the element, as its link would. */
async function revealIn(page, selector) {
  const moved = await page.evaluate((sel) => {
    const el = document.querySelector(sel);
    const section = el?.closest('main > section');
    if (!section?.hidden) return false;
    location.hash = `#${el.closest('[id]')?.id ?? section.id}`;
    return true;
  }, selector).catch(() => false);
  if (moved) await page.waitForFunction((sel) => !document.querySelector(sel)?.closest('main > section')?.hidden, { timeout: 3000, polling: 50 }, selector).catch(() => undefined);
}

async function pressSwitch(page, selector) {
  await revealIn(page, selector);
  await page.$eval(selector, (control) => {
    const options = control.closest('details');
    if (options) options.open = true;
  });
  await page.focus(selector);
  await page.keyboard.press('Space');
}

const KILL_SWITCH = '.ih-kill .ih-switch';

/**
 * Press the popup's kill switch with the keyboard in a newly opened popup page.
 * A new tab is the active one, which Firefox needs for keyboard input.
 * Returns the page so the caller can read from it, then close it.
 */
async function toggleKillSwitchInNewPopup(browser, base, errors, expectedChecked) {
  const popup = await browser.newPage();
  collectErrors(popup, errors);
  await openExtensionPage(popup, `${base}/popup.html`, KILL_SWITCH);
  await pressSwitch(popup, KILL_SWITCH);
  await popup.waitForFunction(
    (sel, value) => document.querySelector(sel)?.getAttribute('aria-checked') === value,
    { timeout: 3000 },
    KILL_SWITCH,
    String(expectedChecked),
  );
  return popup;
}

/** Open a new popup page and wait until it names `account` (the most recently seen account). */
async function popupShowing(browser, base, errors, account) {
  const popup = await browser.newPage();
  collectErrors(popup, errors);
  await openExtensionPage(popup, `${base}/popup.html`, KILL_SWITCH);
  const shown = await popup
    .waitForFunction(
      (name) => document.querySelector('.ih-account-name')?.textContent === name,
      { timeout: 5000 },
      `@${account}`,
    )
    .then(() => true)
    .catch(() => false);
  return { popup, shown };
}

async function exercise(browserName, browser, base, { restart }) {
  const errors = [];
  fixtureAccount = ALICE;

  // 1. Popup and dashboard open without errors; kill switch by keyboard.
  const popup = await browser.newPage();
  collectErrors(popup, errors);
  step = 'open popup';
  await openExtensionPage(popup, `${base}/popup.html`, KILL_SWITCH);
  check(browserName, 'popup renders', true);
  // The switch exists before the popup has read its state (and the App lock's): wait for the state, not just the element.
  check(
    browserName,
    'popup: TheGram starts active',
    await popup
      .waitForFunction((sel) => document.querySelector(sel)?.getAttribute('aria-checked') === 'true' && !document.querySelector('#app').hidden, { timeout: 5000, polling: 100 }, KILL_SWITCH)
      .then(() => true)
      .catch(() => false),
  );

  {
    // A fresh install opens the dashboard's welcome once and marks it pending.
    const welcome = await popup.evaluate(() => (globalThis.browser ?? globalThis.chrome).storage.local.get('quick:welcome').then((v) => v['quick:welcome'] ?? null));
    const tabs = (await browser.pages()).map((p) => p.url());
    const opened = tabs.some((url) => url.includes('options.html#welcome'));
    const FIRST_RUN = 'first run: a fresh install marks the welcome pending and opens it on the dashboard';
    if (browserName === 'firefox' && welcome === 'pending' && !opened) {
      // Firefox's WebDriver BiDi does not list moz-extension:// tabs the extension opened itself.
      check(browserName, 'first run: a fresh install marks the welcome pending', true, JSON.stringify({ welcome }));
      results.push({ browser: browserName, check: FIRST_RUN, result: 'info', detail: `not verifiable: Firefox's BiDi does not list the extension's own tab; ${JSON.stringify(tabs)}` });
    } else check(browserName, FIRST_RUN, welcome === 'pending' && opened, JSON.stringify({ welcome, opened }));
  }

  const instagram = await browser.newPage();
  const instagramLog = [];
  collectErrors(instagram, instagramLog);
  instagram.on('console', (message) => {
    if (message.type() === 'warn' || message.type() === 'warning') instagramLog.push(`warn: ${message.text()}`);
  });
  await serveFixture(instagram);
  step = 'open instagram fixture';
  await instagram.goto('https://www.instagram.com/');
  check(browserName, 'content script adds one button per post (2)', await waitForControls(instagram, 2));
  const firstButtonLabel = await instagram
    .$eval(CONTROL, (el) => el.getAttribute('aria-label'))
    .catch(() => null);
  check(browserName, 'button has accessible name', firstButtonLabel === 'Copy clean link', String(firstButtonLabel));

  step = 'click control';
  await front(instagram);
  await instagram.click(CONTROL);
  const state = await instagram
    .waitForFunction((sel) => {
      const value = document.querySelector(sel)?.getAttribute('data-state');
      return value && value !== 'idle' ? value : false;
    }, { timeout: 3000 }, CONTROL)
    .then((handle) => handle.jsonValue())
    .catch(() => 'idle');
  check(browserName, 'click copies (button reports copied)', state === 'copied', `data-state=${state}`);
  const clipboard = await instagram
    .evaluate(() => navigator.clipboard.readText())
    .catch((error) => `unreadable: ${error instanceof Error ? error.message : String(error)}`);
  results.push({
    browser: browserName,
    check: 'clipboard holds the clean link (informational)',
    result: clipboard === 'https://www.instagram.com/p/SMOKE111/' ? 'pass' : 'info',
    detail: String(clipboard).slice(0, 80),
  });

  step = 'pause from popup';
  const pausedPopup = await toggleKillSwitchInNewPopup(browser, base, errors, false);
  check(browserName, 'kill switch: removes buttons live, no reload', await waitForControls(instagram, 0));
  const leftovers = await instagram.$$eval('[data-thegram]', (nodes) => nodes.length);
  check(browserName, 'kill switch: no TheGram nodes or styles remain', leftovers === 0, `${leftovers} nodes`);
  const badge = await pausedPopup.evaluate(() => (globalThis.browser ?? globalThis.chrome).action.getBadgeText({}));
  check(browserName, 'kill switch: toolbar badge shows OFF', badge === 'OFF', `badge=${JSON.stringify(badge)}`);
  await pausedPopup.close();
  const nativeStillWorks = await instagram.evaluate(() => {
    let clicked = false;
    const share = document.querySelector('[data-test="share-SMOKE111"]');
    share?.addEventListener('click', () => (clicked = true), { once: true });
    share?.click();
    return clicked;
  });
  check(browserName, 'kill switch: native share control still receives clicks', nativeStillWorks);

  step = 'resume from popup';
  const resumedPopup = await toggleKillSwitchInNewPopup(browser, base, errors, true);
  check(browserName, 'resume: buttons return live', await waitForControls(instagram, 2));
  await resumedPopup.close();

  // 2. Dashboard: keyboard search and a keyboard settings change.
  const dashboard = await browser.newPage();
  collectErrors(dashboard, errors);
  step = 'open dashboard';
  await openExtensionPage(dashboard, `${base}/options.html`, '#feature-copyCleanLink');
  check(browserName, 'dashboard renders', true);
  await dashboard.keyboard.press('/');
  const searchFocused = await dashboard.evaluate(() => document.activeElement?.id === 'dashboard-search');
  check(browserName, 'dashboard: "/" focuses search', searchFocused);
  await dashboard.keyboard.type('reals');
  const typoHit = await dashboard
    .waitForFunction(() => document.querySelector('#search-results [data-setting="copyCleanLink.inReels"]'), {
      timeout: 3000,
    })
    .then(() => true)
    .catch(() => false);
  check(browserName, 'dashboard: typo search "reals" finds the reels option', typoHit);
  await dashboard.keyboard.press('Escape');

  const postsSwitch = '#feature-copyCleanLink [data-setting="copyCleanLink.inPosts"] .ih-switch';
  await pressSwitch(dashboard, postsSwitch);
  check(browserName, 'keyboard setting change: post buttons removed live', await waitForControls(instagram, 0));

  // 3. PRD check 4 on the synthetic page: settings stay with the account they were made for.
  step = 'accounts: popup names the account';
  {
    const { popup: accountPopup, shown } = await popupShowing(browser, base, errors, ALICE);
    check(browserName, `popup names the signed-in account (@${ALICE})`, shown);
    // The real popup asks the Instagram tab under it. Send the same message from an extension page.
    const answer = await accountPopup.evaluate(async () => {
      const api = globalThis.browser ?? globalThis.chrome;
      const [tab] = await api.tabs.query({ url: 'https://www.instagram.com/*' });
      if (!tab?.id) return 'no instagram tab';
      return api.tabs.sendMessage(tab.id, { type: 'thegram:status' });
    }).catch((error) => `error: ${error instanceof Error ? error.message : String(error)}`);
    check(
      browserName,
      'content script answers the popup with the tab’s account',
      answer?.account === ALICE,
      JSON.stringify(answer),
    );
    await accountPopup.close();
  }

  step = 'accounts: switch to the second account';
  fixtureAccount = BOB;
  await instagram.reload();
  check(
    browserName,
    'account switch: second account starts with its own defaults (2 buttons)',
    await waitForControls(instagram, 2),
  );
  const listed = await dashboard
    .waitForFunction(
      (a, b) => document.querySelector(`#profiles [data-account="${a}"]`) && document.querySelector(`#profiles [data-account="${b}"]`),
      { timeout: 5000 },
      ALICE,
      BOB,
    )
    .then(() => true)
    .catch(() => false);
  check(browserName, 'dashboard lists both accounts under Profiles and accounts', listed);

  step = 'accounts: back to the first account';
  fixtureAccount = ALICE;
  await instagram.reload();
  {
    // The popup naming Alice again proves the content script ran on the reloaded page.
    const { popup: backPopup, shown } = await popupShowing(browser, base, errors, ALICE);
    await new Promise((resolve) => setTimeout(resolve, 750));
    const count = await countControls(instagram);
    check(
      browserName,
      'account switch back: first account keeps its change (0 buttons)',
      shown && count === 0,
      `popup named ${ALICE}: ${shown}; buttons: ${count}`,
    );

    step = 'accounts: switch profile from the popup';
    await backPopup.select('#profile-select', `acct-${BOB}`);
    check(
      browserName,
      "popup profile switch: Alice on Bob's profile shows buttons live (2)",
      await waitForControls(instagram, 2),
    );
    await backPopup.select('#profile-select', 'default');
    check(browserName, 'popup profile switch back: buttons removed live (0)', await waitForControls(instagram, 0));
    await backPopup.close();
  }

  // 4. OLED dark: on by default, real cascade of the !important variable overrides, keyboard toggle, kill switch.
  step = 'oled: always on';
  const themeState = () =>
    instagram.evaluate(() => {
      const style = getComputedStyle(document.body);
      return {
        attr: document.documentElement.hasAttribute('data-thegram-oled'),
        secondary: style.getPropertyValue('--ig-secondary-background').trim(),
        elevated: style.getPropertyValue('--ig-elevated-background').trim(),
        text: style.getPropertyValue('--ig-primary-text').trim(),
        light: style.getPropertyValue('--surface-background').trim(),
        body: style.backgroundColor,
      };
    });
  const waitForOled = (on) =>
    instagram
      .waitForFunction((value) => document.documentElement.hasAttribute('data-thegram-oled') === value, {
        timeout: 5000,
        polling: 'mutation',
      }, on)
      .then(() => true)
      .catch(() => false);
  // Full OLED is the default: black from the first paint, menus included.
  await waitForOled(true);
  const byDefault = await themeState();
  check(
    browserName,
    'OLED dark (default, Full OLED): dark grey surfaces and menus are black; text and light surfaces untouched',
    byDefault.attr &&
      byDefault.secondary === '0, 0, 0' &&
      byDefault.elevated === '0, 0, 0' &&
      byDefault.body === 'rgb(0, 0, 0)' &&
      byDefault.text === '245, 245, 245' &&
      byDefault.light === '#e4e6eb',
    JSON.stringify(byDefault),
  );
  const alwaysOn = await dashboard.evaluate(() => {
    const card = document.querySelector('#feature-oledTheme');
    return { switch: Boolean(card?.querySelector('.ih-switch')), label: card?.querySelector('.ih-always-on')?.textContent };
  });
  check(browserName, 'OLED dark: always on, the dashboard shows no switch for it', !alwaysOn.switch && alwaysOn.label === 'Always on', JSON.stringify(alwaysOn));
  // Since the 2026-12-09 redesign: true black, a plain page header (no fill, no hard shadow), Attenly's bundled faces.
  const dashboardTheme = await dashboard.evaluate(async () => {
    await document.fonts.ready;
    const title = getComputedStyle(document.querySelector('.ih-settings-intro'));
    return {
      canvas: getComputedStyle(document.body).backgroundColor,
      header: title.backgroundColor,
      shadow: title.boxShadow,
      geist: document.fonts.check('16px Geist'),
      archivo: document.fonts.check('700 32px Archivo'),
      bodyFont: getComputedStyle(document.body).fontFamily.split(',')[0].trim(),
    };
  });
  check(browserName, 'TheGram settings: true black canvas, plain header without hard shadows, bundled Geist and Archivo loaded',
    dashboardTheme.canvas === 'rgb(0, 0, 0)' && dashboardTheme.header === 'rgba(0, 0, 0, 0)' && dashboardTheme.shadow === 'none'
      && dashboardTheme.geist && dashboardTheme.archivo && /Geist/.test(dashboardTheme.bodyFont),
    JSON.stringify(dashboardTheme));

  step = 'oled: kill switch';
  const pausedAgain = await toggleKillSwitchInNewPopup(browser, base, errors, false);
  const restoredByPause = (await waitForOled(false)) && (await themeState()).secondary === '18, 18, 18';
  check(browserName, "OLED dark: kill switch restores Instagram's colors live", restoredByPause);
  await pausedAgain.close();
  const resumedAgain = await toggleKillSwitchInNewPopup(browser, base, errors, true);
  check(browserName, 'OLED dark: resume applies it again', await waitForOled(true));
  await resumedAgain.close();


  // 5. Ghost mode: what actually leaves the browser, observed at the network layer.
  step = 'ghost: signals with ghost mode off';
  const GHOST_SWITCH = '.ih-qa-ghost .ih-switch';
  const sendSignals = async () => {
    instagramRequests = [];
    const page = await instagram.evaluate(async () => {
      const story = await fetch('/api/graphql?smoke=story', {
        method: 'POST',
        body: 'fb_api_req_friendly_name=PolarisStoriesV3SeenMutation&variables=%7B%7D',
      }).then((r) => r.status, (e) => `error ${e.message}`);
      const read = await new Promise((resolve) => {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', '/api/graphql?smoke=read');
        xhr.setRequestHeader('X-FB-Friendly-Name', 'useIGDMarkThreadAsReadMutation');
        xhr.onload = () => resolve(xhr.status);
        xhr.onerror = () => resolve('error');
        xhr.send('variables=%7B%7D');
      });
      // A forwarded frame reaches the native send, which rejects this stand-in socket.
      let typing;
      try {
        WebSocket.prototype.send.call({ url: 'wss://edge-chat.instagram.com/chat' }, '{"payload":"{\\"is_typing\\":1}"}');
        typing = 'held back';
      } catch {
        typing = 'sent';
      }
      const other = await fetch('/api/graphql?smoke=other', {
        method: 'POST',
        body: 'fb_api_req_friendly_name=PolarisFeedTimelineQuery',
      }).then((r) => r.status, (e) => `error ${e.message}`);
      return { story, read, typing, other };
    });
    await new Promise((resolve) => setTimeout(resolve, 300));
    const reached = (marker) => instagramRequests.some((url) => url.includes(`smoke=${marker}`));
    return { ...page, storyReached: reached('story'), readReached: reached('read'), otherReached: reached('other') };
  };
  const shimConfig = () =>
    instagram.evaluate(() => window[Symbol.for('thegram.ghost-shim')]?.config ?? 'no shim');
  const waitForShim = (enabled) =>
    instagram
      .waitForFunction(
        (on) => {
          const config = window[Symbol.for('thegram.ghost-shim')]?.config;
          return config && config.storySeen === on && config.dmRead === on && config.typing === on;
        },
        // Interval polling: animation frames never fire in a background tab, and no DOM changes.
        { timeout: 5000, polling: 100 },
        enabled,
      )
      .then(() => true)
      .catch(() => false);

  const offResult = await sendSignals();
  check(
    browserName,
    'ghost mode off (default): story view, read receipt and typing are sent',
    offResult.storyReached && offResult.readReached && offResult.typing === 'sent' && offResult.otherReached,
    JSON.stringify(offResult),
  );

  step = 'ghost: turn on from the popup';
  {
    const ghostPopup = await browser.newPage();
    collectErrors(ghostPopup, errors);
    await openExtensionPage(ghostPopup, `${base}/popup.html`, GHOST_SWITCH);
    await pressSwitch(ghostPopup, GHOST_SWITCH);
    check(browserName, 'ghost mode: popup switch by keyboard reaches the page script', await waitForShim(true), JSON.stringify(await shimConfig()));
    await ghostPopup.close();
  }
  const onResult = await sendSignals();
  check(
    browserName,
    'ghost mode on: story view, read receipt and typing never reach the network',
    !onResult.storyReached && !onResult.readReached && onResult.typing === 'held back',
    JSON.stringify(onResult),
  );
  check(
    browserName,
    'ghost mode on: Instagram gets a normal 200 and other requests still go out',
    onResult.story === 200 && onResult.read === 200 && onResult.otherReached && onResult.other === 200,
    JSON.stringify(onResult),
  );
  {
    const statusPage = await browser.newPage();
    await openExtensionPage(statusPage, `${base}/popup.html`, KILL_SWITCH);
    const status = await statusPage
      .evaluate(async () => {
        const api = globalThis.browser ?? globalThis.chrome;
        const [tab] = await api.tabs.query({ url: 'https://www.instagram.com/*' });
        return api.tabs.sendMessage(tab.id, { type: 'thegram:status' });
      })
      .catch((error) => ({ error: String(error) }));
    const held = status?.ghost?.held;
    check(
      browserName,
      'ghost mode: the tab reports what it held back (for the popup)',
      status?.ghost?.shim === true && held?.storySeen >= 1 && held?.dmRead >= 1 && held?.typing >= 1,
      JSON.stringify(status?.ghost ?? status),
    );
    await statusPage.close();
  }

  step = 'ghost: kill switch';
  {
    const paused = await toggleKillSwitchInNewPopup(browser, base, errors, false);
    const released = await waitForShim(false);
    const pausedResult = await sendSignals();
    check(
      browserName,
      'ghost mode: kill switch lets every signal through again',
      released && pausedResult.storyReached && pausedResult.readReached && pausedResult.typing === 'sent',
      JSON.stringify(pausedResult),
    );
    await paused.close();
    const resumed = await toggleKillSwitchInNewPopup(browser, base, errors, true);
    check(browserName, 'ghost mode: resume holds signals back again', await waitForShim(true));
    await resumed.close();
  }

  step = 'ghost: turn off from the popup';
  {
    const ghostPopup = await browser.newPage();
    collectErrors(ghostPopup, errors);
    await openExtensionPage(ghostPopup, `${base}/popup.html`, GHOST_SWITCH);
    await pressSwitch(ghostPopup, GHOST_SWITCH);
    const off = await waitForShim(false);
    const afterOff = await sendSignals();
    check(
      browserName,
      'ghost mode turned off: signals are sent again',
      off && afterOff.storyReached && afterOff.readReached && afterOff.typing === 'sent',
      JSON.stringify(afterOff),
    );
    await ghostPopup.close();
  }

  // 6. The ghost button inside Instagram's page.
  step = 'ghost button: present and operable by keyboard';
  const buttonState = () =>
    instagram.evaluate(() => {
      const host = document.documentElement.querySelector('[data-thegram="ghost-button"]');
      const root = host?.shadowRoot;
      if (!root) return null;
      return {
        parent: host.parentElement === document.documentElement,
        pressed: root.querySelector('.ghost')?.getAttribute('aria-pressed'),
        name: root.querySelector('.ghost')?.getAttribute('aria-label'),
        panelOpen: root.querySelector('.panel')?.hidden === false,
        position: getComputedStyle(host).position,
        focused: root.activeElement?.className ?? null,
      };
    });
  const waitForButton = (test) =>
    instagram
      .waitForFunction(
        (testSource) => {
          const host = document.documentElement.querySelector('[data-thegram="ghost-button"]');
          return new Function('host', `return (${testSource})(host)`)(host);
        },
        { timeout: 5000, polling: 100 },
        test.toString(),
      )
      .then(() => true)
      .catch(() => false);
  const present = await waitForButton((host) => Boolean(host?.shadowRoot?.querySelector('.ghost')));
  const initial = await buttonState();
  check(
    browserName,
    'ghost button: in the page, on <html>, fixed, named, ghost mode off',
    present && initial?.parent && initial.position === 'fixed' && initial.name === 'Ghost mode' && initial.pressed === 'false',
    JSON.stringify(initial),
  );
  await front(instagram);
  await instagram.evaluate(() =>
    document.documentElement.querySelector('[data-thegram="ghost-button"]').shadowRoot.querySelector('.ghost').focus(),
  );
  await instagram.keyboard.press('Enter');
  const turnedOn = (await waitForShim(true)) && (await waitForButton((host) => host?.hasAttribute('data-on')));
  const viaButton = await sendSignals();
  check(
    browserName,
    'ghost button: Enter turns ghost mode on; signals stay off the network',
    turnedOn && !viaButton.storyReached && !viaButton.readReached && viaButton.typing === 'held back',
    JSON.stringify(viaButton),
  );
  // Counts cover the page's lifetime: the ghost mode checks above already held back 3 here.
  const counted = await waitForButton((host) => Number(host?.shadowRoot?.querySelector('.count')?.textContent) >= 6);
  const shown = await instagram.evaluate(
    () => document.documentElement.querySelector('[data-thegram="ghost-button"]')?.shadowRoot?.querySelector('.count')?.textContent,
  );
  check(browserName, 'ghost button: count includes the 3 signals just held back (3 earlier + 3)', counted, `count=${shown}`);
  await instagram.evaluate(() =>
    document.documentElement.querySelector('[data-thegram="ghost-button"]').shadowRoot.querySelector('.more').focus(),
  );
  await instagram.keyboard.press('Enter');
  const opened = await buttonState();
  await instagram.keyboard.press('Escape');
  const closed = await buttonState();
  check(
    browserName,
    'ghost button: chevron opens the panel with focus inside; Escape closes it',
    opened?.panelOpen && opened.focused === 'switch' && closed && !closed.panelOpen && closed.focused === 'more',
    JSON.stringify({ opened, closed }),
  );
  {
    const paused = await toggleKillSwitchInNewPopup(browser, base, errors, false);
    const gone = await waitForButton((host) => host === null);
    check(browserName, 'ghost button: kill switch removes it', gone);
    await paused.close();
    const resumed = await toggleKillSwitchInNewPopup(browser, base, errors, true);
    await waitForButton((host) => Boolean(host));
    await resumed.close();
  }
  // Leave ghost mode off for the checks that follow.
  await instagram.evaluate(() =>
    document.documentElement.querySelector('[data-thegram="ghost-button"]').shadowRoot.querySelector('.ghost').click(),
  );
  check(browserName, 'ghost button: a click turns ghost mode off again', await waitForShim(false));

  // 7. Clean feed (PRD check 6), video speed and confirm actions, inside Instagram's page.
  step = 'clean feed: sponsored post hidden by default';
  await instagram.evaluate((html) => document.querySelector('.feed').insertAdjacentHTML('beforeend', html), sponsoredPost('SMOKEAD'));
  const adHidden = (value) =>
    instagram
      .waitForFunction(
        (want) => {
          const ad = document.querySelector('[data-test="post-SMOKEAD"]');
          if (!ad || (ad.getAttribute('data-thegram-hidden') === 'sponsored') !== want) return false;
          const box = ad.getBoundingClientRect();
          // Hidden in place: no height, but a real position right after the post before it.
          // Instagram's feed measures posts from their positions; display:none reports the
          // top of the screen and made the live feed jump (2026-12-14).
          const before = ad.previousElementSibling?.getBoundingClientRect();
          const inPlace = getComputedStyle(ad).display !== 'none' && box.height === 0 && (!before || Math.abs(box.top - before.bottom) < 1);
          return want ? inPlace && getComputedStyle(ad).visibility === 'hidden' : box.height > 0;
        },
        { timeout: 5000, polling: 100 },
        value,
      )
      .then(() => true)
      .catch(() => false);
  check(browserName, 'clean feed: a sponsored post disappears by default', await adHidden(true));
  const CLEAN_SWITCH = '#feature-cleanFeed .ih-card-head .ih-switch';
  await front(dashboard);
  await pressSwitch(dashboard, CLEAN_SWITCH);
  const back = await adHidden(false);
  await pressSwitch(dashboard, CLEAN_SWITCH);
  const again = await adHidden(true);
  check(browserName, 'PRD check 6: turning Clean feed off by keyboard brings the post back; on hides it again', back && again);

  step = 'fewer distractions';
  await instagram.evaluate((html) => document.querySelector('.feed').insertAdjacentHTML('beforeend', html), postWithCounts('SMOKECNT'));
  const countHidden = (value) =>
    instagram
      .waitForFunction(
        (want) => {
          const count = document.querySelector('[data-test="like-count-SMOKECNT"]');
          const year = document.querySelector('[data-test="caption-year-SMOKECNT"]');
          return count && year && (getComputedStyle(count).display === 'none') === want && getComputedStyle(year).display !== 'none';
        },
        { timeout: 5000, polling: 100 },
        value,
      )
      .then(() => true)
      .catch(() => false);
  const QUIET_SWITCH = '#feature-distractions .ih-card-head .ih-switch';
  const offByDefault = await countHidden(false);
  await front(dashboard);
  await pressSwitch(dashboard, QUIET_SWITCH);
  const quietOn = await countHidden(true);
  await pressSwitch(dashboard, QUIET_SWITCH);
  const quietOff = await countHidden(false);
  check(
    browserName,
    'fewer distractions: off by default; on by keyboard hides a like count but not a caption number; off shows it again',
    offByDefault && quietOn && quietOff,
    JSON.stringify({ offByDefault, quietOn, quietOff }),
  );

  step = 'video speed';
  await instagram.evaluate(
    (html) => document.querySelector('.feed').insertAdjacentHTML('beforeend', html),
    reelItem('SMOKEV', { withCaptionOverlay: true }),
  );
  const speedButton = await instagram
    .waitForFunction(() => document.querySelector('[data-test="video-SMOKEV"] [data-thegram-control="video-speed"]'), {
      timeout: 5000,
      polling: 100,
    })
    .then(() => true)
    .catch(() => false);
  // No front(instagram) here: Firefox cannot re-activate the dashboard tab afterwards for keyboard input.
  const speed = await instagram.evaluate(() => {
    const button = document.querySelector('[data-test="video-SMOKEV"] [data-thegram-control="video-speed"]');
    button?.click();
    const video = document.querySelector('[data-test="video-el-SMOKEV"]');
    return { rate: video?.playbackRate, label: button?.textContent };
  });
  check(browserName, 'video speed: button on the reel changes its speed to 1.25×', speedButton && speed.rate === 1.25 && speed.label === '1.25×', JSON.stringify(speed));
  const placement = await instagram.evaluate(() => {
    const player = document.querySelector('[data-test="video-SMOKEV"]');
    const button = player.querySelector('[data-thegram-control="video-speed"]')?.getBoundingClientRect();
    if (!button) return null;
    const mute = player.querySelector('[data-test="audio-SMOKEV"]').getBoundingClientRect();
    const caption = player.querySelector('[data-test="caption-SMOKEV"]').getBoundingClientRect();
    return {
      muteGap: mute.left - button.right,
      bottomOffset: mute.bottom - button.bottom,
      captionGap: button.left - caption.right,
    };
  });
  check(
    browserName,
    'video speed: button sits beside mute and clears the reel caption',
    placement !== null && Math.abs(placement.muteGap - 8) < 1 && Math.abs(placement.bottomOffset) < 1 && placement.captionGap >= 0,
    JSON.stringify(placement),
  );

  step = 'video controls';
  const videoControls = await instagram.evaluate(() => {
    const player = document.querySelector('[data-test="video-SMOKEV"]');
    const seek = player?.querySelector('[data-thegram-control="video-seek"] input');
    const pip = player?.querySelector('[data-thegram-control="video-pip"]');
    return {
      seekName: seek?.getAttribute('aria-label') ?? null,
      seekType: seek?.getAttribute('type') ?? null,
      pipSupported: document.pictureInPictureEnabled === true,
      pipShown: Boolean(pip),
      pipName: pip?.getAttribute('aria-label') ?? null,
      pipInStrip: pip?.parentElement?.hasAttribute('data-thegram-strip') ?? null,
    };
  });
  check(browserName, 'video controls: named seek bar on the reel', videoControls.seekName === 'Seek video' && videoControls.seekType === 'range', JSON.stringify(videoControls));
  check(
    browserName,
    'video controls: picture-in-picture button only where the page may open it, in the strip',
    videoControls.pipSupported ? videoControls.pipShown && videoControls.pipName === 'Picture in picture' && videoControls.pipInStrip === true : !videoControls.pipShown,
    JSON.stringify(videoControls),
  );

  step = 'downloads';
  const downloadButton = await instagram.evaluate(() => {
    const button = document.querySelector('[data-test="post-SMOKE222"] [data-thegram-control="download"]');
    if (!button) return null;
    const previous = button.previousElementSibling;
    // Copy clean link is off in posts by now (the persistence check turned it off), so Share comes right before.
    return {
      name: button.getAttribute('aria-label'),
      after: previous?.getAttribute('data-thegram-control') ?? (previous?.querySelector('svg[aria-label="Share Post"], svg[aria-label="Share"]') ? 'share' : null),
    };
  });
  check(browserName, 'downloads: named button right after Share (or Copy clean link) in a post', downloadButton?.name === 'Download' && ['share', 'copy-clean-link'].includes(downloadButton.after), JSON.stringify(downloadButton));
  const before = instagramRequests.length;
  const destinations = await instagram.evaluate(() => {
    document.querySelector('[data-test="post-SMOKE222"] [data-thegram-control="download"]')?.click();
    return [...document.querySelector('[data-thegram="download-menu"]').shadowRoot.querySelectorAll('[role="menuitem"]')].map((item) => item.textContent);
  });
  check(browserName, 'downloads: the icon opens two destinations before fetching media',
    JSON.stringify(destinations) === JSON.stringify(['Download locally', 'Save to Gallery']) && instagramRequests.length === before,
    JSON.stringify(destinations));
  await instagram.evaluate(() => document.querySelector('[data-thegram="download-menu"]').shadowRoot.querySelector('[data-id="local"]').click());
  const downloadAnswer = await instagram
    .waitForFunction(() => document.querySelector('[data-test="post-SMOKE222"] [data-thegram-control="download"]')?.getAttribute('data-state') === 'error', { timeout: 5000, polling: 100 })
    .then(() => instagram.evaluate(() => document.querySelector('[data-test="post-SMOKE222"] [data-thegram-control="download"]').getAttribute('aria-label')))
    .catch(() => null);
  const lookups = instagramRequests.slice(before).filter((url) => url.includes('/api/v1/media/'));
  check(
    browserName,
    'downloads: one media-info lookup on click; an empty answer is explained, nothing downloaded',
    lookups.length === 1 && downloadAnswer === "Couldn't read this post's files",
    JSON.stringify({ lookups, downloadAnswer }),
  );

  step = 'confirm actions';
  const CONFIRM_SWITCH = '#feature-confirmActions .ih-card-head .ih-switch';
  await front(dashboard);
  await pressSwitch(dashboard, CONFIRM_SWITCH);
  const confirmReady = await instagram
    .waitForFunction(() => document.documentElement.querySelector('[data-thegram="confirm-actions"]'), { timeout: 10000, polling: 100 })
    .then(() => true)
    .catch(() => false);
  const held = await instagram.evaluate(() => {
    const host = document.documentElement.querySelector('[data-thegram="confirm-actions"]');
    if (!host?.shadowRoot) return { error: host ? 'no shadow root' : 'feature not running' };
    let likes = 0;
    const like = document.querySelector('[data-test="like-SMOKE222"]');
    like.addEventListener('click', () => likes++);
    like.click();
    const root = host.shadowRoot;
    const asked = root.querySelector('p')?.textContent;
    const before = likes;
    root.querySelector('.confirm')?.click();
    return { asked, before, after: likes };
  });
  check(
    browserName,
    'confirm actions: a like waits for "Like this post?" and happens once after confirming',
    confirmReady && held.asked === 'Like this post?' && held.before === 0 && held.after === 1,
    `${JSON.stringify(held)} switch=${await dashboard.$eval(CONFIRM_SWITCH, (el) => el.getAttribute('aria-checked')).catch(() => '?')} log=${instagramLog.filter((l) => l.includes('TheGram')).join(' | ').slice(0, 300)}`,
  );
  await front(dashboard);
  await pressSwitch(dashboard, CONFIRM_SWITCH);

  // Prove the error capture works on extension pages before trusting "no errors".
  await dashboard.evaluate(() => console.error('thegram-smoke-probe'));
  await new Promise((resolve) => setTimeout(resolve, 500));
  const captureWorks = errors.some((entry) => entry.includes('thegram-smoke-probe'));
  const realErrors = errors.filter((entry) => !entry.includes('thegram-smoke-probe'));
  if (captureWorks) {
    check(browserName, 'no errors in popup or dashboard', realErrors.length === 0, realErrors.join(' | '));
  } else {
    results.push({
      browser: browserName,
      check: 'no errors in popup or dashboard',
      result: 'info',
      detail: 'not verifiable: the harness receives no console events from extension pages in this browser',
    });
  }

  step = 'profile tools';
  await instagram.goto(`https://www.instagram.com${PROFILE_PATH}`);
  const profileButton = await instagram
    .waitForFunction(() => document.querySelector('[data-thegram-control="profile-menu"]'), { timeout: 10000, polling: 100 })
    .then(() => true)
    .catch(() => false);
  const profileTools = await instagram.evaluate(() => {
    const button = document.querySelector('[data-thegram-control="profile-menu"]');
    button?.click();
    const root = document.documentElement.querySelector('[data-thegram="profile-menu"]')?.shadowRoot;
    const followers = document.querySelector('[data-test="followers-count"]');
    return {
      name: button?.getAttribute('aria-label') ?? null,
      expanded: button?.getAttribute('aria-expanded') ?? null,
      items: root ? Array.from(root.querySelectorAll('[role="menuitem"]'), (b) => b.firstChild?.textContent) : [],
      exactCount: followers ? getComputedStyle(followers, '::before').content : null,
    };
  });
  check(
    browserName,
    'profile tools: menu button beside the username opens a menu with the copy items',
    profileButton && profileTools.name === 'Profile tools' && profileTools.expanded === 'true' && profileTools.items.includes('Copy username'),
    JSON.stringify(profileTools),
  );
  check(browserName, 'profile tools: "12.5K" followers shows the exact "12,534"', profileTools.exactCount === '"12,534"', JSON.stringify(profileTools.exactCount));

  step = 'profile picture viewer';
  await instagram.waitForFunction(
    () => {
      const root = document.documentElement.querySelector('[data-thegram="profile-menu"]')?.shadowRoot;
      return Array.from(root?.querySelectorAll('[role="menuitem"]') ?? []).some((b) => b.textContent.startsWith('View profile picture') && b.getAttribute('aria-disabled') !== 'true');
    },
    { timeout: 5000, polling: 100 },
  ).catch(() => undefined);
  await instagram.evaluate(() => {
    const root = document.documentElement.querySelector('[data-thegram="profile-menu"]').shadowRoot;
    Array.from(root.querySelectorAll('[role="menuitem"]')).find((b) => b.textContent.startsWith('View profile picture'))?.click();
  });
  const viewerShown = await instagram
    .waitForFunction(
      () => {
        const img = document.documentElement.querySelector('[data-thegram="image-viewer"]')?.shadowRoot?.querySelector('img');
        return img && img.complete && img.naturalWidth > 0;
      },
      { timeout: 5000, polling: 100 },
    )
    .then(() =>
      instagram.evaluate(() => {
        const root = document.documentElement.querySelector('[data-thegram="image-viewer"]').shadowRoot;
        const img = root.querySelector('img').getBoundingClientRect();
        const fits = img.top >= 0 && img.left >= 0 && img.bottom <= innerHeight && img.right <= innerWidth;
        root.querySelector('button[aria-label="Zoom in"]').click();
        const zoomed = getComputedStyle(root.querySelector('img')).transform;
        root.querySelector('[role="dialog"]').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        return {
          fits,
          zoomed: zoomed !== 'none',
          closed: document.documentElement.querySelector('[data-thegram="image-viewer"]').hidden,
          focusBack: document.activeElement?.getAttribute('data-thegram-control') ?? null,
        };
      }),
    )
    .catch((error) => ({ error: String(error).slice(0, 100) }));
  check(
    browserName,
    'profile tools: "View profile picture" shows the full-size picture fitted to the window, zooms, and Escape returns focus to the menu button',
    viewerShown.fits && viewerShown.zoomed && viewerShown.closed && viewerShown.focusBack === 'profile-menu',
    JSON.stringify(viewerShown),
  );

  step = 'watchlist';
  const WATCH_SWITCH = '#feature-watchlist .ih-card-head .ih-switch';
  await instagram.keyboard.press('Escape');
  await dashboard.evaluate((sel) => document.querySelector(sel).click(), WATCH_SWITCH);
  const watchButton = await instagram
    .waitForFunction(() => document.querySelector('[data-thegram-control="watch-profile"]')?.getAttribute('aria-label'), { timeout: 10000, polling: 100 })
    .then((handle) => handle.jsonValue())
    .catch(() => null);
  const watchRequestsBefore = instagramRequests.filter((url) => url.includes('web_profile_info')).length;
  await instagram.evaluate(() => document.querySelector('[data-thegram-control="watch-profile"]')?.click());
  const watching = await instagram
    .waitForFunction(() => document.querySelector('[data-thegram-control="watch-profile"]')?.getAttribute('aria-pressed') === 'true', { timeout: 5000, polling: 100 })
    .then(() => true)
    .catch(() => false);
  const inDashboard = await dashboard
    .waitForFunction(() => Array.from(document.querySelectorAll('#watchlist .ih-list-title')).some((a) => a.textContent === '@smoke.someone'), { timeout: 5000, polling: 100 })
    .then(() => true)
    .catch(() => false);
  await new Promise((resolve) => setTimeout(resolve, 500));
  const watchLookups = instagramRequests.filter((url) => url.includes('web_profile_info')).length - watchRequestsBefore;
  // The first check may be answered from what the page already loaded (src/instagram/page-cache.ts): at most one request, and the profile must have been read.
  const watchChecked = await dashboard
    .waitForFunction(
      () => Array.from(document.querySelectorAll('#watchlist .ih-list-item')).some((row) => row.querySelector('.ih-list-title')?.textContent === '@smoke.someone' && /^Checked /.test(row.querySelector('.ih-list-detail')?.textContent ?? '')),
      { timeout: 5000, polling: 100 },
    )
    .then(() => true)
    .catch(() => false);
  await dashboard.evaluate((sel) => document.querySelector(sel).click(), WATCH_SWITCH);
  const watchGone = await instagram
    .waitForFunction(() => !document.querySelector('[data-thegram-control="watch-profile"]'), { timeout: 5000, polling: 100 })
    .then(() => true)
    .catch(() => false);
  check(
    browserName,
    'watchlist: the eye button watches the profile (read once, from the page or one lookup), the dashboard lists it as checked; off removes the button',
    watchButton === 'Watch @smoke.someone for changes' && watching && inDashboard && watchLookups <= 1 && watchChecked && watchGone,
    JSON.stringify({ watchButton, watching, inDashboard, watchLookups, watchChecked, watchGone }),
  );

  step = 'profile notes';
  const noteResult = {};
  try {
    await revealIn(dashboard, '#notes');
    await dashboard.evaluate(() => document.querySelector('#notes').scrollIntoView());
    await dashboard.evaluate(() => {
      const card = document.querySelector('#notes');
      card.querySelector('input').value = '@smoke.someone';
      card.querySelector('textarea').value = 'Private smoke note';
      card.querySelector('form').requestSubmit();
    });
    noteResult.saved = await dashboard
      .waitForFunction(() => document.querySelector('#notes [data-note="smoke.someone"]'), { timeout: 5000, polling: 100 })
      .then(() => true)
      .catch(() => false);
    noteResult.chip = await instagram
      .waitForFunction(() => document.querySelector('[data-thegram-control="profile-note"]'), { timeout: 5000, polling: 100 })
      .then(() =>
        instagram.evaluate(() => {
          const chip = document.querySelector('[data-thegram-control="profile-note"]');
          return { closed: chip.shadowRoot === null, pageCanRead: document.body.innerText.includes('Private smoke note'), shown: chip.getBoundingClientRect().height > 0 };
        }),
      )
      .catch(() => null);
    await instagram.evaluate(() => document.querySelector('[data-thegram-control="profile-menu"]').click());
    noteResult.menuItem = await instagram.evaluate(() =>
      Array.from(document.documentElement.querySelector('[data-thegram="profile-menu"]').shadowRoot.querySelectorAll('[role="menuitem"]')).some((b) => b.textContent.startsWith('Edit your note')),
    );
    await instagram.keyboard.press('Escape');
    await dashboard.evaluate(() => document.querySelector('#notes [aria-label="Delete the note about @smoke.someone"]').click());
    noteResult.removed = await instagram
      .waitForFunction(() => !document.querySelector('[data-thegram-control="profile-note"]'), { timeout: 5000, polling: 100 })
      .then(() => true)
      .catch(() => false);
  } catch (error) {
    noteResult.error = String(error).slice(0, 160);
  }
  check(
    browserName,
    'profile notes: a note written in the dashboard shows on the profile in a closed shadow root the page cannot read; the menu offers to edit it; deleting removes it',
    noteResult.saved === true && noteResult.chip?.closed === true && noteResult.chip?.pageCanRead === false && noteResult.chip?.shown === true && noteResult.menuItem === true && noteResult.removed === true,
    JSON.stringify(noteResult),
  );

  step = 'follower analysis';
  await instagram.goto(`https://www.instagram.com/${fixtureAccount}/`);
  const analysis = await instagram
    .waitForFunction(() => document.querySelector('[data-thegram-control="follower-analysis"]'), { timeout: 10000, polling: 100 })
    .then(async () => {
      await instagram.evaluate(() => document.querySelector('[data-thegram-control="follower-analysis"]').click());
      await instagram.waitForFunction(() => document.documentElement.querySelector('[data-thegram="follower-analysis-dialog"]')?.shadowRoot?.querySelector('button.primary'), { timeout: 5000, polling: 100 });
      await instagram.evaluate(() => document.documentElement.querySelector('[data-thegram="follower-analysis-dialog"]').shadowRoot.querySelector('button.primary').click());
      await instagram.waitForFunction(
        () => /unexpected/.test(document.documentElement.querySelector('[data-thegram="follower-analysis-dialog"]')?.shadowRoot?.querySelector('[role="status"]')?.textContent ?? ''),
        { timeout: 10000, polling: 100 },
      );
      return instagram.evaluate(() => {
        const root = document.documentElement.querySelector('[data-thegram="follower-analysis-dialog"]').shadowRoot;
        return { modal: root.querySelector('[role="dialog"]').getAttribute('aria-modal'), status: root.querySelector('[role="status"]').textContent, lists: root.querySelectorAll('summary').length };
      });
    })
    .catch((error) => ({ error: String(error).slice(0, 120) }));
  check(
    browserName,
    'follower analysis: on your own profile the dialog opens; Scan with no real data stops with a message and shows no results',
    analysis.modal === 'true' && /unexpected/.test(analysis.status ?? '') && analysis.lists === 0,
    JSON.stringify(analysis),
  );

  step = 'instagram menu entry';
  await instagram.evaluate(() =>
    document.body.insertAdjacentHTML(
      'beforeend',
      `<div role="dialog" data-test="more"><div><div><a href="/accounts/edit/" role="link"><span>Settings</span></a></div>
       <div><a href="/your_activity/" role="link"><span>Your activity</span></a></div></div></div>`,
    ),
  );
  const menuEntry = await instagram
    .waitForFunction(() => document.querySelector('[data-test="more"] [data-thegram-control="instagram-menu-entry"]')?.textContent, { timeout: 5000, polling: 100 })
    .then((handle) => handle.jsonValue())
    .catch(() => null);
  check(browserName, 'TheGram in Instagram\'s menu: "TheGram settings" appears in the More menu', menuEntry === 'TheGram settings', JSON.stringify(menuEntry));

  step = 'story tools';
  await instagram.goto('https://www.instagram.com/stories/smoke.someone/3141592653589793238/');
  const storyMenu = await instagram
    .waitForFunction(() => document.querySelector('[data-thegram-control="story-tools"]'), { timeout: 10000, polling: 100 })
    .then(() =>
      instagram.evaluate(() => {
        const button = document.querySelector('[data-thegram-control="story-tools"]');
        button.click();
        const root = document.documentElement.querySelector('[data-thegram="story-menu"]')?.shadowRoot;
        return {
          name: button.getAttribute('aria-label'),
          position: getComputedStyle(button).position,
          items: root ? Array.from(root.querySelectorAll('[role="menuitem"]'), (b) => b.textContent) : [],
        };
      }),
    )
    .catch(() => null);
  check(
    browserName,
    'story tools: on a story page, a fixed named button opens Copy story link and Download story',
    storyMenu?.name === 'Story tools' && storyMenu.position === 'fixed' && storyMenu.items.join('|') === 'Copy story link|Download story',
    JSON.stringify(storyMenu),
  );

  step = 'message templates';
  await instagram.goto('https://www.instagram.com/direct/t/1/');
  await instagram.evaluate(() =>
    document.querySelector('main').insertAdjacentHTML(
      'beforeend',
      '<div class="composer"><div class="holder"><div role="textbox" contenteditable="true" aria-label="Message" data-test="box"></div></div></div>',
    ),
  );
  const templates = await instagram
    .waitForFunction(() => document.querySelector('[data-thegram-control="dm-templates"]'), { timeout: 5000, polling: 100 })
    .then(() =>
      instagram.evaluate(() => {
        const box = document.querySelector('[data-test="box"]');
        box.textContent = 'See you at six';
        document.querySelector('[data-thegram-control="dm-templates"]').click();
        const root = document.documentElement.querySelector('[data-thegram="templates-menu"]')?.shadowRoot;
        const items = root ? Array.from(root.querySelectorAll('[role="menuitem"]')) : [];
        items.at(-1)?.click();
        return { items: items.map((b) => b.textContent) };
      }),
    )
    .catch(() => null);
  const savedTemplate = await instagram
    .waitForFunction(
      () => document.documentElement.querySelector('[data-thegram="templates-menu"]')?.shadowRoot?.querySelector('[role="status"]')?.textContent === 'Template saved',
      { timeout: 5000, polling: 100 },
    )
    .then(() => true)
    .catch(() => false);
  const templateInDashboard = await dashboard
    .waitForFunction(() => Array.from(document.querySelectorAll('#feature-dmTemplates textarea')).some((t) => t.value === 'See you at six'), { timeout: 5000, polling: 100 })
    .then(() => true)
    .catch(() => false);
  check(
    browserName,
    'message templates: the button beside the message box saves typed text; the dashboard shows it',
    templates?.items.at(-1) === 'Save this message as a template' && savedTemplate && templateInDashboard,
    JSON.stringify({ templates, savedTemplate, templateInDashboard }),
  );

  step = 'hidden words and accounts';
  await instagram.goto('https://www.instagram.com/');
  await instagram.waitForSelector('[data-test="post-SMOKE111"]');
  const setAccounts = (value) =>
    dashboard.evaluate((text) => {
      const card = document.querySelector('#feature-contentFilters');
      const area = card.querySelectorAll('textarea')[1];
      area.value = text;
      Array.from(card.querySelectorAll('button')).find((b) => b.textContent === 'Save lists').click();
    }, value);
  await setAccounts('@someone');
  const folded = await instagram
    .waitForFunction(() => document.querySelector('[data-test="post-SMOKE111"] [data-thegram-control="filtered-note"]')?.textContent, { timeout: 5000, polling: 100 })
    .then((handle) => handle.jsonValue())
    .catch(() => null);
  await setAccounts('');
  const unfolded = await instagram
    .waitForFunction(() => !document.querySelector('[data-thegram-control="filtered-note"]'), { timeout: 5000, polling: 100 })
    .then(() => true)
    .catch(() => false);
  check(
    browserName,
    'hidden accounts: saving @someone in the dashboard folds their posts live; clearing the list brings them back',
    typeof folded === 'string' && folded.includes('@someone') && unfolded,
    JSON.stringify({ folded, unfolded }),
  );

  step = 'like thresholds';
  await instagram.evaluate(() =>
    document.querySelector('.feed').insertAdjacentHTML(
      'beforeend',
      '<article data-test="post-VIRAL"><div class="header"><a href="/someone/">someone</a></div><div><section><div class="row"><span><div role="button"><svg aria-label="Like"></svg></div></span><span><div role="button"><svg aria-label="Comment"></svg></div></span><div role="button"><svg aria-label="Share Post"></svg></div></div></section></div><section><a href="/p/VIRAL/liked_by/">2.4M likes</a></section></article>',
    ),
  );
  const setMaxLikes = (value) =>
    dashboard.evaluate((v) => {
      const select = document.querySelector('[data-setting="contentFilters.maxLikes"] select');
      select.value = String(v);
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }, value);
  await setMaxLikes(1_000_000);
  const viral = await instagram
    .waitForFunction(() => document.querySelector('[data-test="post-VIRAL"] [data-thegram-control="filtered-note"]')?.textContent, { timeout: 5000, polling: 100 })
    .then((handle) => handle.jsonValue())
    .catch(() => null);
  await setMaxLikes(0);
  const viralBack = await instagram
    .waitForFunction(() => !document.querySelector('[data-test="post-VIRAL"] [data-thegram-control="filtered-note"]'), { timeout: 5000, polling: 100 })
    .then(() => true)
    .catch(() => false);
  check(
    browserName,
    'like thresholds: "more than 1,000,000 likes" in the dashboard folds a 2.4M-like post live, with the reason; no limit brings it back',
    typeof viral === 'string' && viral.includes('more than 1,000,000 likes') && viralBack,
    JSON.stringify({ viral, viralBack }),
  );

  step = 'simplify';
  const SIMPLIFY_SWITCH = '#feature-simplify .ih-card-head .ih-switch';
  await dashboard.evaluate((sel) => document.querySelector(sel).click(), SIMPLIFY_SWITCH);
  const reelsHidden = await instagram
    .waitForFunction(() => document.querySelector('[data-test="nav"] a[href="/reels/"]')?.closest('[data-thegram-trim]') !== null, { timeout: 5000, polling: 100 })
    .then(() => instagram.evaluate(() => getComputedStyle(document.querySelector('[data-test="nav"] a[href="/reels/"]')).display === 'none' || document.querySelector('[data-test="nav"] a[href="/reels/"]').getClientRects().length === 0))
    .catch(() => false);
  await dashboard.evaluate((sel) => document.querySelector(sel).click(), SIMPLIFY_SWITCH);
  const reelsBack = await instagram
    .waitForFunction(() => !document.querySelector('[data-thegram-trim]'), { timeout: 5000, polling: 100 })
    .then(() => true)
    .catch(() => false);
  check(browserName, 'simplify: turning it on hides the Reels entry in the sidebar; off brings it back', reelsHidden && reelsBack, JSON.stringify({ reelsHidden, reelsBack }));

  step = 'messages-only schedule';
  // A schedule that does not apply right now: Weekends on a weekday, Work hours at a weekend.
  const now = new Date();
  const offSchedule = now.getDay() === 0 || now.getDay() === 6 ? 1 : 4;
  /** Set a dashboard setting once its control is enabled (dependent options wait for their parent), and confirm it took. */
  const setSetting = async (id, value) => {
    const control = `[data-setting="${id}"] select, [data-setting="${id}"] .ih-switch`;
    await dashboard.waitForFunction((sel) => {
      const el = document.querySelector(sel);
      return el && !el.disabled && el.getAttribute('aria-disabled') !== 'true';
    }, { timeout: 5000, polling: 100 }, control);
    await dashboard.evaluate(
      (sel, v) => {
        const el = document.querySelector(sel);
        if (el.tagName === 'SELECT') {
          el.value = String(v);
          el.dispatchEvent(new Event('change', { bubbles: true }));
        } else if ((el.getAttribute('aria-checked') === 'true') !== v) el.click();
      },
      control,
      value,
    );
    await dashboard.waitForFunction(
      (sel, v) => {
        const el = document.querySelector(sel);
        return el.tagName === 'SELECT' ? el.value === String(v) : (el.getAttribute('aria-checked') === 'true') === v;
      },
      { timeout: 5000, polling: 100 },
      control,
      value,
    );
  };
  await dashboard.evaluate((sel) => document.querySelector(sel).click(), SIMPLIFY_SWITCH);
  await setSetting('simplify.messagesOnly', true);
  await setSetting('simplify.messagesOnlySchedule', offSchedule);
  await instagram.goto('https://www.instagram.com/');
  await instagram.waitForSelector('[data-test="post-SMOKE111"]');
  await new Promise((resolve) => setTimeout(resolve, 1500));
  const outside = await instagram.evaluate(() => !document.querySelector('[data-thegram-control="messages-only-note"]') && !document.querySelector('[data-test="nav"] a[href="/"]')?.closest('[data-thegram-trim]'));
  await setSetting('simplify.messagesOnlySchedule', 0);
  const always = await instagram
    .waitForFunction(() => document.querySelector('[data-thegram-control="messages-only-note"]'), { timeout: 5000, polling: 100 })
    .then(() => true)
    .catch(() => false);
  await setSetting('simplify.messagesOnly', false);
  await dashboard.evaluate((sel) => document.querySelector(sel).click(), SIMPLIFY_SWITCH);
  await instagram
    .waitForFunction(() => !document.querySelector('[data-thegram-control="messages-only-note"]') && !document.querySelector('[data-thegram-trim]'), { timeout: 5000, polling: 100 })
    .catch(() => undefined);
  check(
    browserName,
    'messages-only schedule: outside its hours Home stays as usual; "Always" covers Home with the note',
    outside && always,
    JSON.stringify({ offSchedule, outside, always }),
  );

  step = 'gallery';
  // Real files from disk, as a user would add them: a 1×1 PNG, a short WAV and a text file (refused).
  const galleryFiles = mkdtempSync(join(tmpdir(), 'thegram-gallery-files-'));
  writeFileSync(join(galleryFiles, 'beach.png'), Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64'));
  const wav = Buffer.alloc(44 + 800);
  wav.write('RIFF', 0);
  wav.writeUInt32LE(36 + 800, 4);
  wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(8000, 24);
  wav.writeUInt32LE(8000, 28);
  wav.writeUInt16LE(1, 32);
  wav.writeUInt16LE(8, 34);
  wav.write('data', 36);
  wav.writeUInt32LE(800, 40);
  writeFileSync(join(galleryFiles, 'note.wav'), wav);
  writeFileSync(join(galleryFiles, 'notes.txt'), 'not media');
  let galleryPage = await browser.newPage();
  collectErrors(galleryPage, errors);
  const galleryResult = {};
  try {
    await openExtensionPage(galleryPage, `${base}/gallery.html`, '#gallery-file');
    await galleryPage.waitForFunction(() => document.querySelector('#gallery-account')?.value, { timeout: 5000, polling: 100 });
    galleryResult.account = await galleryPage.$eval('#gallery-account', (el) => el.value);
    const names = ['beach.png', 'note.wav', 'notes.txt'];
    if (browserName === 'chrome') {
      const input = await galleryPage.$('#gallery-file');
      await input.uploadFile(...names.map((n) => join(galleryFiles, n)));
    } else {
      // Firefox's WebDriver BiDi refuses input.setFiles on extension pages ("privileged scope"):
      // hand the same files to the input through a DataTransfer, which runs the same change handler.
      const payload = names.map((n) => ({ name: n, type: n.endsWith('.png') ? 'image/png' : n.endsWith('.wav') ? 'audio/wav' : 'text/plain', data: readFileSync(join(galleryFiles, n)).toString('base64') }));
      await galleryPage.evaluate((files) => {
        const transfer = new DataTransfer();
        for (const f of files) transfer.items.add(new File([Uint8Array.from(atob(f.data), (c) => c.charCodeAt(0))], f.name, { type: f.type }));
        const input = document.querySelector('#gallery-file');
        input.files = transfer.files;
        input.dispatchEvent(new Event('change'));
      }, payload);
      galleryResult.picker = 'DataTransfer (Firefox cannot set files on extension pages)';
    }
    await galleryPage.waitForFunction(() => document.querySelectorAll('.ih-gallery-card').length === 2, { timeout: 10000, polling: 100 });
    await galleryPage.waitForFunction(() => document.querySelector('.ih-gallery-thumb img')?.naturalWidth === 1, { timeout: 5000, polling: 100 });
    galleryResult.added = await galleryPage.$eval('.ih-gallery-status', (el) => el.textContent);
    // A protected collection, the photo moved into it, locked, a wrong passcode refused, unlocked.
    await galleryPage.evaluate(() => [...document.querySelectorAll('.ih-gallery-side > .ih-btn')].find((b) => b.textContent === 'New collection').click());
    await galleryPage.evaluate(() => {
      const form = document.querySelector('.ih-gallery-new');
      form.querySelector('input[type="text"]').value = 'Private';
      const protect = form.querySelector('input[type="checkbox"]');
      protect.click();
      for (const pass of form.querySelectorAll('input[type="password"]')) pass.value = 'smoke-passcode';
      form.requestSubmit();
    });
    await galleryPage.waitForFunction(() => document.querySelector('#gallery-heading')?.textContent === 'Private', { timeout: 15000, polling: 100 });
    await galleryPage.evaluate(() => document.querySelector('[data-view="all"]').click());
    await galleryPage.waitForFunction(() => document.querySelectorAll('.ih-gallery-card').length === 2, { timeout: 5000, polling: 100 });
    await galleryPage.evaluate(() => {
      const card = [...document.querySelectorAll('.ih-gallery-card')].find((c) => c.textContent.includes('beach.png'));
      card.querySelector('input[type="checkbox"]').click();
      const select = document.querySelector('.ih-gallery-toolbar select');
      select.value = [...select.options].find((o) => o.text === 'Private').value;
      select.dispatchEvent(new Event('change', { bubbles: true }));
      [...document.querySelectorAll('.ih-gallery-toolbar button')].find((b) => b.textContent === 'Move').click();
    });
    await galleryPage.waitForFunction(() => /moved/.test(document.querySelector('.ih-gallery-status')?.textContent ?? ''), { timeout: 10000, polling: 100 });
    // Closed and opened again: data persists in IndexedDB, and the protected collection is locked again.
    await galleryPage.close();
    galleryPage = await browser.newPage();
    collectErrors(galleryPage, errors);
    await openExtensionPage(galleryPage, `${base}/gallery.html`, '#gallery-file');
    await galleryPage.waitForFunction(() => document.querySelectorAll('.ih-gallery-card').length >= 1, { timeout: 10000, polling: 100 });
    galleryResult.afterReload = await galleryPage.evaluate(() => [...document.querySelectorAll('.ih-gallery-card .ih-gallery-name')].map((n) => n.textContent));
    await galleryPage.evaluate(() => [...document.querySelectorAll('.ih-gallery-nav-item')].find((b) => b.textContent.startsWith('Private')).click());
    galleryResult.lockedPanel = await galleryPage.evaluate(() => !document.querySelector('.ih-gallery-lock').hidden && document.querySelector('.ih-gallery-grid').hidden);
    const tryPasscode = (code) =>
      galleryPage.evaluate((value) => {
        const form = document.querySelector('.ih-gallery-lock');
        form.querySelector('input').value = value;
        form.requestSubmit();
      }, code);
    await tryPasscode('wrong-passcode');
    await galleryPage.waitForFunction(() => /not right/.test(document.querySelector('.ih-gallery-status')?.textContent ?? ''), { timeout: 15000, polling: 100 });
    galleryResult.wrongRefused = true;
    await tryPasscode('smoke-passcode');
    await galleryPage.waitForFunction(() => document.querySelector('.ih-gallery-thumb img')?.naturalWidth === 1, { timeout: 15000, polling: 100 });
    galleryResult.unlocked = await galleryPage.evaluate(() => [...document.querySelectorAll('.ih-gallery-card .ih-gallery-name')].map((n) => n.textContent));
  } catch (error) {
    galleryResult.error = `${step}: ${String(error).slice(0, 160)}`;
  }
  await galleryPage.close();
  rmSync(galleryFiles, { recursive: true, force: true });
  check(
    browserName,
    'gallery: files from disk are added (text refused); a protected collection keeps the photo locked when the gallery is opened again, refuses a wrong passcode and opens with the right one',
    galleryResult.account === fixtureAccount &&
      /^2 files added\. Not added, not a photo, video or audio file: notes\.txt\.$/.test(galleryResult.added ?? '') &&
      JSON.stringify(galleryResult.afterReload) === JSON.stringify(['note.wav']) &&
      galleryResult.lockedPanel === true &&
      galleryResult.wrongRefused === true &&
      JSON.stringify(galleryResult.unlocked) === JSON.stringify(['beach.png']),
    JSON.stringify(galleryResult),
  );

  step = 'gallery editor';
  const editorResult = {};
  const editorPage = await browser.newPage();
  collectErrors(editorPage, errors);
  try {
    await openExtensionPage(editorPage, `${base}/gallery.html`, '#gallery-file');
    await editorPage.waitForFunction(() => document.querySelector('#gallery-account')?.value && !document.querySelector('#app').hidden, { timeout: 5000, polling: 100 });
    // A 640×480 photo, drawn in the page and handed to the file input.
    await editorPage.evaluate(async () => {
      const canvas = document.createElement('canvas');
      canvas.width = 640;
      canvas.height = 480;
      const g = canvas.getContext('2d');
      g.fillStyle = '#334';
      g.fillRect(0, 0, 640, 480);
      g.fillStyle = '#8f89ff';
      g.fillRect(0, 0, 80, 480);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
      const transfer = new DataTransfer();
      transfer.items.add(new File([blob], 'wide.png', { type: 'image/png' }));
      const input = document.querySelector('#gallery-file');
      input.files = transfer.files;
      input.dispatchEvent(new Event('change'));
    });
    const openEditorFor = async () => {
      await editorPage.waitForFunction(() => [...document.querySelectorAll('.ih-gallery-card')].some((c) => c.textContent.includes('wide.png') && c.querySelector('img')?.naturalWidth === 640), { timeout: 10000, polling: 100 });
      await editorPage.evaluate(() => {
        const card = [...document.querySelectorAll('.ih-gallery-card')].find((c) => c.querySelector('.ih-gallery-name')?.textContent === 'wide.png');
        [...card.querySelectorAll('button')].find((b) => b.textContent === 'Crop or rotate').click();
      });
      await editorPage.waitForFunction(() => document.querySelector('.ih-editor canvas')?.width > 0, { timeout: 5000, polling: 100 });
    };
    const savedSizes = () =>
      editorPage.evaluate(() =>
        [...document.querySelectorAll('.ih-gallery-card')]
          .filter((c) => c.querySelector('.ih-gallery-name')?.textContent === 'wide (edited).png')
          .map((c) => `${c.querySelector('img')?.naturalWidth}x${c.querySelector('img')?.naturalHeight}`)
          .sort(),
      );
    await openEditorFor();
    editorResult.focusOnFrame = await editorPage.evaluate(() => document.activeElement?.classList.contains('ih-editor-frame'));
    await editorPage.evaluate(() => {
      [...document.querySelectorAll('.ih-editor button')].find((b) => b.textContent === 'Square').click();
      [...document.querySelectorAll('.ih-editor button')].find((b) => b.textContent === 'Save a copy').click();
    });
    await editorPage.waitForFunction(() => !document.querySelector('.ih-editor') && [...document.querySelectorAll('.ih-gallery-card img')].some((i) => i.naturalWidth === 480 && i.naturalHeight === 480), { timeout: 10000, polling: 100 });
    await openEditorFor();
    await editorPage.evaluate(() => {
      [...document.querySelectorAll('.ih-editor button')].find((b) => b.textContent === 'Rotate right').click();
      [...document.querySelectorAll('.ih-editor button')].find((b) => b.textContent === 'Save a copy').click();
    });
    await editorPage.waitForFunction(() => [...document.querySelectorAll('.ih-gallery-card img')].some((i) => i.naturalWidth === 480 && i.naturalHeight === 640), { timeout: 10000, polling: 100 });
    editorResult.copies = await savedSizes();
    editorResult.originalKept = await editorPage.evaluate(() => [...document.querySelectorAll('.ih-gallery-card')].some((c) => c.querySelector('.ih-gallery-name')?.textContent === 'wide.png'));
  } catch (error) {
    editorResult.error = String(error).slice(0, 160);
  }
  await editorPage.close();
  check(
    browserName,
    'gallery editor: a 640×480 photo cropped to Square saves a 480×480 copy, rotated right a 480×640 copy; the original stays',
    editorResult.focusOnFrame === true && JSON.stringify(editorResult.copies) === JSON.stringify(['480x480', '480x640']) && editorResult.originalKept === true,
    JSON.stringify(editorResult),
  );

  step = 'popup open link';
  // The real tab would contact instagram.com: record what the popup asks to open instead.
  const linkPopup = await browser.newPage();
  collectErrors(linkPopup, errors);
  await openExtensionPage(linkPopup, `${base}/popup.html`, KILL_SWITCH);
  const linkOpened = await linkPopup.evaluate(async () => {
    const api = globalThis.browser ?? globalThis.chrome;
    window.__opened = [];
    api.tabs.create = (options) => {
      window.__opened.push(options.url);
      return Promise.resolve({});
    };
    window.close = () => undefined;
    const input = document.querySelector('#popup-search');
    input.value = 'https://www.instagram.com/smoke.someone?igsh=abc123';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    const row = document.querySelector('[data-open-target]');
    const label = row?.querySelector('.ih-row-label')?.textContent ?? null;
    row?.querySelector('button')?.click();
    await new Promise((resolve) => setTimeout(resolve, 100));
    input.value = 'reels';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    return { label, urls: window.__opened, settingsStillSearched: !document.querySelector('[data-open-target]') && document.querySelectorAll('.ih-results [data-setting]').length > 0 };
  });
  await linkPopup.close();
  check(
    browserName,
    'popup: a pasted profile link offers "Open @smoke.someone" and opens it without tracking parameters; a plain word still searches settings',
    linkOpened.label === 'Open @smoke.someone' && linkOpened.urls.join() === 'https://www.instagram.com/smoke.someone/' && linkOpened.settingsStillSearched,
    JSON.stringify(linkOpened),
  );

  step = 'exact dates';
  await instagram.goto('https://www.instagram.com/');
  await instagram.waitForSelector('[data-test="post-SMOKE111"] time');
  const EXACT_SWITCH = '#feature-exactDates .ih-card-head .ih-switch';
  const readDate = () =>
    instagram.evaluate(() => {
      const time = document.querySelector('[data-test="post-SMOKE111"] time');
      const after = getComputedStyle(time, '::after');
      // The browser's own language decides the order ("Dec 1, 2026" or "1 Dec 2026").
      const expected = `"${new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(time.getAttribute('datetime')))}"`;
      return { text: time.textContent, shown: after.content, expected, own: getComputedStyle(time).fontSize, afterSize: after.fontSize, width: Math.round(time.getBoundingClientRect().width) };
    });
  const datesBefore = await readDate();
  await dashboard.evaluate((sel) => document.querySelector(sel).click(), EXACT_SWITCH);
  const datesOn = await instagram
    .waitForFunction(() => document.querySelector('[data-test="post-SMOKE111"] time')?.hasAttribute('data-thegram-date'), { timeout: 5000, polling: 100 })
    .then(readDate)
    .catch(() => null);
  await dashboard.evaluate((sel) => document.querySelector(sel).click(), EXACT_SWITCH);
  const datesOff = await instagram
    .waitForFunction(() => !document.querySelector('[data-thegram-date]'), { timeout: 5000, polling: 100 })
    .then(readDate)
    .catch(() => null);
  check(
    browserName,
    'exact dates: "6d" is shown as its date at the original text size, Instagram\'s text kept; off restores it',
    datesOn !== null &&
      datesOn.text === '6d' &&
      datesOn.shown === datesOn.expected &&
      datesOn.own === '0px' &&
      datesOn.afterSize === datesBefore.own &&
      datesOn.width > datesBefore.width &&
      datesOff?.own === datesBefore.own &&
      ['none', 'normal'].includes(datesOff.shown),
    JSON.stringify({ datesBefore, datesOn, datesOff }),
  );

  step = 'direct outside links';
  // A redirect link as Instagram renders it. Only the address is checked: clicking would open a real site.
  const shimHref = `https://l.instagram.com/?u=${encodeURIComponent('https://shop.example/item?id=7&utm_source=ig&fbclid=XYZ')}&e=AT0abc`;
  await instagram.evaluate((href) => document.querySelector('main').insertAdjacentHTML('beforeend', `<a data-test="bio-link" href="${href}" target="_blank">shop.example</a>`), shimHref);
  const DIRECT_SWITCH = '#feature-directLinks .ih-card-head .ih-switch';
  await dashboard.evaluate((sel) => document.querySelector(sel).click(), DIRECT_SWITCH);
  const directHref = await instagram
    .waitForFunction(() => document.querySelector('[data-test="bio-link"]')?.hasAttribute('data-thegram-direct'), { timeout: 5000, polling: 100 })
    .then(() => instagram.evaluate(() => document.querySelector('[data-test="bio-link"]').getAttribute('href')))
    .catch(() => null);
  await dashboard.evaluate((sel) => document.querySelector(sel).click(), DIRECT_SWITCH);
  const shimBack = await instagram
    .waitForFunction((href) => document.querySelector('[data-test="bio-link"]')?.getAttribute('href') === href, { timeout: 5000, polling: 100 }, shimHref)
    .then(() => true)
    .catch(() => false);
  check(
    browserName,
    'direct outside links: a redirect link points straight at the site, without utm_source and fbclid; off restores the original link',
    directHref === 'https://shop.example/item?id=7' && shimBack,
    JSON.stringify({ directHref, shimBack }),
  );

  step = 'instagram font';
  const authorFont = () => instagram.evaluate(() => getComputedStyle(document.querySelector('[data-test="post-SMOKE111"] .header a')).fontFamily);
  const fontBefore = await authorFont();
  const FONT_SWITCH = '#feature-instagramFont .ih-card-head .ih-switch';
  await dashboard.evaluate((sel) => document.querySelector(sel).click(), FONT_SWITCH);
  await dashboard.waitForFunction(() => !document.querySelector('[data-setting="instagramFont.family"] select')?.disabled, { timeout: 5000, polling: 100 });
  await dashboard.evaluate(() => {
    const select = document.querySelector('[data-setting="instagramFont.family"] select');
    select.value = '5';
    select.dispatchEvent(new Event('change', { bubbles: true }));
  });
  const fontOn = await instagram
    .waitForFunction(() => document.documentElement.getAttribute('data-thegram-font') === '5', { timeout: 5000, polling: 100 })
    .then(authorFont)
    .catch(() => null);
  await dashboard.evaluate((sel) => document.querySelector(sel).click(), FONT_SWITCH);
  const fontOff = await instagram
    .waitForFunction(() => !document.documentElement.hasAttribute('data-thegram-font'), { timeout: 5000, polling: 100 })
    .then(authorFont)
    .catch(() => null);
  check(
    browserName,
    'instagram font: "Monospace" sets the text of Instagram in a monospace stack; off restores the original',
    typeof fontOn === 'string' && /monospace/.test(fontOn) && fontOff === fontBefore,
    JSON.stringify({ fontBefore, fontOn, fontOff }),
  );

  step = 'full-size photos';
  await instagram.evaluate((html) => document.querySelector('.feed').insertAdjacentHTML('beforeend', html), feedPost('SMOKEPH', { photoSrcset: photoSrcset('SMOKEPH') }));
  const PHOTO_SWITCH = '#feature-photoViewer .ih-card-head .ih-switch';
  await dashboard.evaluate((sel) => document.querySelector(sel).click(), PHOTO_SWITCH);
  const photo = await instagram
    .waitForFunction(() => document.querySelector('[data-test="post-SMOKEPH"] [data-thegram-control="photo-viewer"]'), { timeout: 5000, polling: 100 })
    .then(async () => {
      await instagram.evaluate(() => document.querySelector('[data-test="post-SMOKEPH"] [data-thegram-control="photo-viewer"]').click());
      await instagram.waitForFunction(() => document.documentElement.querySelector('[data-thegram="image-viewer"]')?.shadowRoot?.querySelector('img')?.naturalWidth > 0, { timeout: 5000, polling: 100 });
      return instagram.evaluate(() => {
        const root = document.documentElement.querySelector('[data-thegram="image-viewer"]').shadowRoot;
        const img = root.querySelector('img');
        const result = { src: img.getAttribute('src'), natural: img.naturalWidth, title: root.querySelector('h2').textContent };
        root.querySelector('button[aria-label="Close"]').click();
        return result;
      });
    })
    .catch((error) => ({ error: String(error).slice(0, 100) }));
  await dashboard.evaluate((sel) => document.querySelector(sel).click(), PHOTO_SWITCH);
  const photoGone = await instagram
    .waitForFunction(() => !document.querySelector('[data-thegram-control="photo-viewer"]'), { timeout: 5000, polling: 100 })
    .then(() => true)
    .catch(() => false);
  check(
    browserName,
    'full-size photos: the button opens the post photo at its largest size (1080) in the viewer; off removes the buttons',
    /SMOKEPH_1080\.jpg/.test(photo.src ?? '') && photo.natural === 1080 && photo.title === 'Photo by someone' && photoGone,
    JSON.stringify({ photo, photoGone }),
  );

  step = 'start page';
  const START_SWITCH = '#feature-startPage .ih-card-head .ih-switch';
  await dashboard.evaluate((sel) => document.querySelector(sel).click(), START_SWITCH);
  await new Promise((resolve) => setTimeout(resolve, 500));
  await instagram.goto('https://www.instagram.com/');
  const started = await instagram
    .waitForFunction(() => location.search === '?variant=following', { timeout: 10000, polling: 100 })
    .then(() => instagram.evaluate(() => location.pathname + location.search))
    .catch(() => instagram.evaluate(() => location.pathname + location.search));
  // A reload is not a fresh visit: put the address back to plain Home and reload; it must stay.
  await instagram.evaluate(() => history.replaceState(null, '', '/'));
  await instagram.reload();
  await new Promise((resolve) => setTimeout(resolve, 1500));
  const afterReload = await instagram.evaluate(() => location.pathname + location.search);
  await dashboard.evaluate((sel) => document.querySelector(sel).click(), START_SWITCH);
  await new Promise((resolve) => setTimeout(resolve, 500));
  await instagram.goto('https://www.instagram.com/');
  await new Promise((resolve) => setTimeout(resolve, 1500));
  const offStays = await instagram.evaluate(() => location.pathname + location.search);
  check(
    browserName,
    'start page: on, opening instagram.com goes to the Following feed; reloading Home stays on Home; off, Home stays Home',
    started === '/?variant=following' && afterReload === '/' && offStays === '/',
    JSON.stringify({ started, afterReload, offStays }),
  );

  step = 'diagnostic report';
  await instagram.goto('https://www.instagram.com/');
  await instagram.waitForSelector('[data-test="post-SMOKE111"]');
  await new Promise((resolve) => setTimeout(resolve, 500));
  const diagnosticReport = await dashboard
    .evaluate(() => [...document.querySelectorAll('#troubleshooting button')].find((b) => b.textContent === 'Create a diagnostic report').click())
    .then(() => dashboard.waitForFunction(() => !document.querySelector('#troubleshooting pre').hidden, { timeout: 10000, polling: 100 }))
    .then(() => dashboard.$eval('#troubleshooting pre', (el) => el.textContent))
    .catch((error) => `ERROR ${String(error).slice(0, 100)}`);
  check(
    browserName,
    'troubleshooting: the report reads the Instagram tab (page kind, running features) and holds no account name or address',
    /Tab 1: home page, account confirmed/.test(diagnosticReport) && /Running \(\d+\): /.test(diagnosticReport) && !diagnosticReport.includes(fixtureAccount) && !diagnosticReport.includes('instagram.com/'),
    diagnosticReport.slice(0, 300),
  );

  step = 'app lock';
  const lockResult = {};
  const inPage = {};
  try {
    await revealIn(dashboard, '#app-lock');
    await dashboard.evaluate(() => document.querySelector('#app-lock').scrollIntoView());
    await dashboard.waitForFunction(() => document.querySelector('#app-lock h3')?.textContent === 'Off', { timeout: 5000, polling: 100 });
    await dashboard.evaluate(() => {
      const form = document.querySelector('#app-lock form');
      for (const input of form.querySelectorAll('input[type="password"]')) input.value = 'smoke-2468';
      form.requestSubmit();
    });
    await dashboard.waitForFunction(() => document.querySelector('#app-lock h3')?.textContent === 'On', { timeout: 15000, polling: 100 });
    await instagram.goto('https://www.instagram.com/');
    await instagram.waitForSelector('[data-test="post-SMOKE111"]');
    lockResult.openWhileUnlocked = await instagram.evaluate(() => !document.documentElement.hasAttribute('data-thegram-locked'));
    // Lock from the popup's "Lock Instagram now" (shown only while a passcode is set).
    const unlockedPopup = await browser.newPage();
    collectErrors(unlockedPopup, errors);
    await openExtensionPage(unlockedPopup, `${base}/popup.html`, KILL_SWITCH);
    lockResult.popupLockButton = await unlockedPopup
      .waitForFunction(() => {
        const button = [...document.querySelectorAll('.ih-popup-footer button')].find((b) => b.textContent === 'Lock Instagram now');
        return button && !button.hidden;
      }, { timeout: 5000, polling: 100 })
      .then(() => unlockedPopup.evaluate(() => [...document.querySelectorAll('.ih-popup-footer button')].find((b) => b.textContent === 'Lock Instagram now').click()))
      .then(() => true)
      .catch(() => false);
    await unlockedPopup.close();
    lockResult.instagramLocked = await instagram
      .waitForFunction(() => document.documentElement.hasAttribute('data-thegram-locked') && document.documentElement.querySelector('[data-thegram="app-lock"]'), { timeout: 5000, polling: 100 })
      .then(() => instagram.evaluate(() => getComputedStyle(document.body).visibility))
      .catch(() => null);
    lockResult.dashboardLocked = await dashboard
      .waitForFunction(() => document.querySelector('#app').hidden && !document.querySelector('.ih-lock-gate').hidden, { timeout: 5000, polling: 100 })
      .then(() => true)
      .catch(() => false);
    // A fresh load stays covered from the start (document_start).
    await instagram.goto('https://www.instagram.com/');
    lockResult.lockedOnLoad = await instagram.evaluate(() => document.documentElement.hasAttribute('data-thegram-locked') && getComputedStyle(document.body).visibility === 'hidden');
    const lockPopup = await browser.newPage();
    collectErrors(lockPopup, errors);
    await openExtensionPage(lockPopup, `${base}/popup.html`, '.ih-lock-gate');
    await lockPopup.waitForFunction(() => !document.querySelector('.ih-lock-gate').hidden, { timeout: 5000, polling: 100 });
    lockResult.popupGate = await lockPopup.evaluate(() => document.querySelector('#app').hidden);
    const tryCode = (code) =>
      lockPopup.evaluate((value) => {
        const form = document.querySelector('.ih-lock-gate');
        form.querySelector('input').value = value;
        form.requestSubmit();
      }, code);
    await tryCode('wrong-1357');
    lockResult.wrongRefused = await lockPopup
      .waitForFunction(() => document.querySelector('.ih-lock-gate [role="status"]').textContent === 'That passcode is not right.', { timeout: 10000, polling: 100 })
      .then(() => true)
      .catch(() => false);
    await tryCode('smoke-2468');
    lockResult.unlockedInstagram = await instagram
      .waitForFunction(() => !document.documentElement.hasAttribute('data-thegram-locked') && getComputedStyle(document.body).visibility === 'visible', { timeout: 10000, polling: 100 })
      .then(() => true)
      .catch(() => false);
    await lockPopup.close();
    await dashboard.waitForFunction(() => !document.querySelector('#app').hidden, { timeout: 5000, polling: 100 });
    // Unlock on the Instagram page itself: the passcode form is TheGram's unlock.html, framed on the closed cover.
    try {
      const relockPopup = await browser.newPage();
      collectErrors(relockPopup, errors);
      await openExtensionPage(relockPopup, `${base}/popup.html`, KILL_SWITCH);
      await relockPopup.waitForFunction(() => [...document.querySelectorAll('.ih-popup-footer button')].some((b) => b.textContent === 'Lock Instagram now' && !b.hidden), { timeout: 5000, polling: 100 });
      await relockPopup.evaluate(() => [...document.querySelectorAll('.ih-popup-footer button')].find((b) => b.textContent === 'Lock Instagram now').click());
      await relockPopup.close();
      await instagram.waitForFunction(() => document.documentElement.hasAttribute('data-thegram-locked'), { timeout: 5000, polling: 100 });
      // Instagram's own scripts see a closed host: no shadow root, no frame, no input.
      inPage.pageCannotReach = await instagram.evaluate(() => {
        const host = document.querySelector('[data-thegram="app-lock"]');
        return Boolean(host) && host.shadowRoot === null && !document.querySelector('iframe[src*="unlock.html"]') && !document.querySelector('input[type="password"]');
      });
      const deadline = Date.now() + 10000;
      let frame = null;
      while (!frame && Date.now() < deadline) {
        frame = instagram.frames().find((f) => f.url().includes('/unlock.html')) ?? null;
        if (!frame) await new Promise((resolve) => setTimeout(resolve, 100));
      }
      inPage.frame = frame ? 'found' : 'missing';
      if (frame) {
        inPage.frameState = await frame
          .evaluate(() => ({
            ready: document.readyState,
            gate: Boolean(document.querySelector('.ih-lock-gate')),
            hidden: document.querySelector('.ih-lock-gate')?.hidden ?? null,
          }))
          .catch((error) => String(error).slice(0, 120));
        await frame.waitForFunction(() => document.querySelector('.ih-lock-gate') && !document.querySelector('.ih-lock-gate').hidden, { timeout: 5000, polling: 100 });
        const submitCode = (code) =>
          frame.evaluate((value) => {
            const form = document.querySelector('.ih-lock-gate');
            form.querySelector('input').value = value;
            form.requestSubmit();
          }, code);
        await submitCode('wrong-1357');
        inPage.wrongRefused = await frame
          .waitForFunction(() => document.querySelector('.ih-lock-gate [role="status"]').textContent === 'That passcode is not right.', { timeout: 10000, polling: 100 })
          .then(() => true)
          .catch(() => false);
        inPage.stillLocked = await instagram.evaluate(() => document.documentElement.hasAttribute('data-thegram-locked'));
        await submitCode('smoke-2468');
        inPage.unlocked = await instagram
          .waitForFunction(() => !document.documentElement.hasAttribute('data-thegram-locked') && !document.querySelector('[data-thegram="app-lock"]') && getComputedStyle(document.body).visibility === 'visible', { timeout: 10000, polling: 100 })
          .then(() => true)
          .catch(() => false);
      }
    } catch (error) {
      inPage.error = String(error).slice(0, 160);
    }
    // If the page path failed, unlock from the popup so the rest of the run is not left behind the cover.
    if (inPage.unlocked !== true) {
      const rescue = await browser.newPage();
      await openExtensionPage(rescue, `${base}/popup.html`, '.ih-lock-gate').catch(() => {});
      await rescue
        .evaluate(() => {
          const form = document.querySelector('.ih-lock-gate');
          if (form && !form.hidden) {
            form.querySelector('input').value = 'smoke-2468';
            form.requestSubmit();
          }
        })
        .catch(() => {});
      await instagram.waitForFunction(() => !document.documentElement.hasAttribute('data-thegram-locked'), { timeout: 10000, polling: 100 }).catch(() => {});
      await rescue.close().catch(() => {});
    }
    await dashboard.waitForFunction(() => !document.querySelector('#app').hidden, { timeout: 10000, polling: 100 }).catch(() => {});
    await dashboard.evaluate(() => {
      const offForm = [...document.querySelectorAll('#app-lock details form')][1];
      offForm.querySelector('input').value = 'smoke-2468';
      offForm.requestSubmit();
    });
    lockResult.turnedOff = await dashboard
      .waitForFunction(() => document.querySelector('#app-lock h3')?.textContent === 'Off', { timeout: 15000, polling: 100 })
      .then(() => true)
      .catch(() => false);
  } catch (error) {
    lockResult.error = String(error).slice(0, 160);
  }
  check(
    browserName,
    "app lock: the popup's Lock now covers Instagram (also from a fresh load), the dashboard and the popup; the popup refuses a wrong passcode and unlocks with the right one; off with the passcode",
    lockResult.openWhileUnlocked === true &&
      lockResult.popupLockButton === true &&
      lockResult.instagramLocked === 'hidden' &&
      lockResult.dashboardLocked === true &&
      lockResult.lockedOnLoad === true &&
      lockResult.popupGate === true &&
      lockResult.wrongRefused === true &&
      lockResult.unlockedInstagram === true &&
      lockResult.turnedOff === true,
    JSON.stringify(lockResult),
  );
  const IN_PAGE_CHECK = 'app lock on the page: the lock screen holds TheGram\'s framed passcode form (unreachable from Instagram\'s scripts); a wrong passcode keeps it locked, the right one unlocks';
  if (browserName === 'firefox' && inPage.frame === 'missing' && inPage.pageCannotReach === true) {
    // Firefox's WebDriver BiDi does not expose moz-extension:// frames inside a web page, so the form cannot be driven here.
    results.push({ browser: browserName, check: IN_PAGE_CHECK, result: 'info', detail: `not verifiable: Firefox's BiDi does not list the moz-extension frame; ${JSON.stringify(inPage)}` });
  } else {
    check(
      browserName,
      IN_PAGE_CHECK,
      inPage.pageCannotReach === true && inPage.frame === 'found' && inPage.wrongRefused === true && inPage.stillLocked === true && inPage.unlocked === true,
      JSON.stringify(inPage),
    );
  }

  step = 'reel limits';
  // No fast clock: seed today's usage 3 seconds short of the default 30-minute allowance
  // (weekends use the same by default), so the running clock reaches it during the check.
  const USAGE_KEY = `acct:${fixtureAccount}:reelUsage`;
  const seedUsage = (msLeft) =>
    dashboard.evaluate(
      (key, ms) => {
        const d = new Date();
        const day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        const api = globalThis.browser ?? globalThis.chrome;
        return api.storage.local.set({ [key]: { [day]: { ms, reels: 0, extraMinutes: 0, seen: [] } } });
      },
      USAGE_KEY,
      30 * 60_000 - msLeft,
    );
  await seedUsage(3000);
  const LIMITS_SWITCH = '#feature-reelLimits .ih-card-head .ih-switch';
  await dashboard.evaluate((sel) => document.querySelector(sel).click(), LIMITS_SWITCH);
  await instagram.goto('https://www.instagram.com/reels/SMOKER1/');
  // The clock runs only while the tab is visible. The dashboard is in front: past the 3 seconds left, nothing may be covered yet.
  await new Promise((resolve) => setTimeout(resolve, 4500));
  const background = await instagram.evaluate(() => ({
    state: document.visibilityState,
    covered: Boolean(document.querySelector('[data-thegram-control="reel-limit-note"]')),
  }));
  check(browserName, 'reel limits: no time counts while the Reels tab is in the background', background.state === 'hidden' && !background.covered, JSON.stringify(background));
  // Later steps here only click, so the dashboard needs no keyboard focus again.
  await front(instagram);
  const shownState = await instagram.evaluate(() => document.visibilityState);
  const limitTimer = await instagram
    .waitForFunction(() => document.querySelector('[data-thegram-control="reel-limit-timer"]')?.textContent, { timeout: 5000, polling: 100 })
    .then((handle) => handle.jsonValue())
    .catch(() => null);
  const coveredAt = Date.now();
  const limitCover = await instagram
    .waitForFunction(() => document.querySelector('main [data-thegram-control="reel-limit-note"] h2')?.textContent, { timeout: 10000, polling: 100 })
    .then((handle) => handle.jsonValue())
    .catch(() => null);
  const coverWait = Date.now() - coveredAt;
  const moreTime = await instagram
    .evaluate(() => {
      const button = Array.from(document.querySelectorAll('[data-thegram-control="reel-limit-note"] button')).find((b) => b.textContent === '5 more minutes');
      button?.click();
      return Boolean(button);
    })
    .then((clicked) =>
      clicked
        ? instagram
            .waitForFunction(
              () => !document.querySelector('[data-thegram-control="reel-limit-note"]') && /^5 minutes left today$/.test(document.querySelector('[data-thegram-control="reel-limit-timer"]')?.textContent ?? ''),
              { timeout: 5000, polling: 100 },
            )
            .then(() => true)
            .catch(() => false)
        : false,
    );
  check(
    browserName,
    'reel limits: the counter shows time left, the Reels page is covered when the allowance runs out, "5 more minutes" uncovers it',
    limitTimer === '1 minute left today' && limitCover === 'Reels limit reached' && moreTime,
    JSON.stringify({ shownState, limitTimer, limitCover, coverWait, moreTime }),
  );
  await dashboard.evaluate((sel) => document.querySelector(sel).click(), LIMITS_SWITCH);
  const limitsGone = await instagram
    .waitForFunction(() => !document.querySelector('[data-thegram-control^="reel-limit"]'), { timeout: 5000, polling: 100 })
    .then(() => true)
    .catch(() => false);
  check(browserName, 'reel limits: turning it off removes the counter and the note', limitsGone);
  await dashboard.evaluate((key) => (globalThis.browser ?? globalThis.chrome).storage.local.remove(key), USAGE_KEY);

  step = 'save Instagram media to Gallery';
  const gallerySaveResult = {};
  const savedGallery = await browser.newPage();
  try {
    // The CDN read happens in the extension origin, outside page request interception.
    // Stub that one fetch in the temporary extension background, with no external network fallback.
    const installFixtureFetch = async (firefox) => {
      const target = firefox ? await globalThis.browser.runtime.getBackgroundPage() : globalThis;
      target.fetch = async (url, init) => {
        // Redirects are followed (to media hosts only) since 2026-12-08, so the request no longer sets redirect: 'error'.
        if (url !== 'https://scontent.cdninstagram.com/v/big.jpg?stp=1' || init?.credentials !== 'omit') {
          throw new Error('Unexpected network request in Gallery fixture');
        }
        const png = target.atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==');
        return new target.Response(target.Uint8Array.from(png, (c) => c.charCodeAt(0)), { headers: { 'Content-Type': 'image/png' } });
      };
    };
    if (browserName === 'chrome') {
      const target = await browser.waitForTarget((t) => t.type() === 'service_worker' && t.url().startsWith(base), { timeout: 5000 });
      const worker = await target.worker();
      await worker.evaluate(installFixtureFetch, false);
    } else await dashboard.evaluate(installFixtureFetch, true);

    galleryMediaFixture = true;
    await openExtensionPage(savedGallery, `${base}/gallery.html`, '#gallery-account');
    await savedGallery.waitForFunction(() => document.querySelector('#gallery-account')?.value, { timeout: 5000, polling: 100 });
    await instagram.goto('https://www.instagram.com/');
    const button = '[data-test="post-SMOKE111"] [data-thegram-control="download"]';
    await instagram.waitForSelector(button, { timeout: 5000 });
    await instagram.evaluate((selector) => {
      document.querySelector(selector).click();
      document.querySelector('[data-thegram="download-menu"]').shadowRoot.querySelector('[data-id="gallery"]').click();
    }, button);
    await instagram.waitForFunction((selector) => ['saved', 'error'].includes(document.querySelector(selector)?.dataset.state), { timeout: 10000, polling: 100 }, button);
    gallerySaveResult.feedback = await instagram.$eval(button, (el) => el.getAttribute('aria-label'));
    await savedGallery.waitForFunction(() => [...document.querySelectorAll('.ih-gallery-card')].some((card) =>
      // Named by the default "folder per account" pattern (2026-12-08): <date>_SMOKE111.jpg, filed in the author's collection.
      /^(\d{4}-\d{2}-\d{2}_|gallery\.fixture_)SMOKE111\.jpg$/.test(card.querySelector('.ih-gallery-name')?.textContent ?? '') && card.querySelector('img')?.naturalWidth === 1,
    ), { timeout: 10000, polling: 100 });
    gallerySaveResult.account = await savedGallery.$eval('#gallery-account', (el) => el.value);
  } catch (error) {
    gallerySaveResult.error = String(error);
  } finally {
    galleryMediaFixture = false;
    await savedGallery.close();
  }
  check(browserName, 'downloads: Save to Gallery writes the media and refreshes the open Gallery',
    gallerySaveResult.feedback === 'Saved to Gallery' && gallerySaveResult.account === fixtureAccount, JSON.stringify(gallerySaveResult));


  // ---------- PLANS.md P2: steps for the features added in P1 (2026-12-09) and the older fixture-only ones ----------
  const waitIn = (page, fn, ...args) => page.waitForFunction(fn, { timeout: 6000, polling: 100 }, ...args).then(() => true).catch(() => false);
  /** Turn a feature's master switch on or off from its dashboard card, and confirm it took. */
  const featureOn = async (id, on) => {
    const sel = `#feature-${id} .ih-card-head .ih-switch`;
    await dashboard.waitForSelector(sel, { timeout: 5000 });
    await dashboard.evaluate((s, v) => {
      const el = document.querySelector(s);
      if ((el.getAttribute('aria-checked') === 'true') !== v) el.click();
    }, sel, on);
    await dashboard.waitForFunction((s, v) => (document.querySelector(s).getAttribute('aria-checked') === 'true') === v, { timeout: 5000, polling: 100 }, sel, on);
  };
  const removeStored = (key) => dashboard.evaluate((k) => (globalThis.browser ?? globalThis.chrome).storage.local.remove(k), key);
  const readStored = (key) => dashboard.evaluate(async (k) => (await (globalThis.browser ?? globalThis.chrome).storage.local.get(k))[k] ?? null, key);
  const attempt = async (name, run) => {
    try {
      await run();
    } catch (error) {
      check(browserName, name, false, `threw: ${String(error).slice(0, 300)}`);
    }
  };

  await attempt('accent color', async () => {
    step = 'accent color';
    await instagram.goto('https://www.instagram.com/');
    await instagram.waitForSelector('[data-test="post-SMOKE111"]');
    await featureOn('accentColor', true);
    const painted = await waitIn(instagram, () => document.documentElement.getAttribute('data-thegram-accent') === '1');
    const variable = await instagram.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--ig-primary-button').trim());
    const preview = await dashboard.$eval('#feature-accentColor .ih-live-preview', (el) => el.style.getPropertyValue('--ih-sample-accent'));
    await featureOn('accentColor', false);
    const restored = await waitIn(instagram, () => !document.documentElement.hasAttribute('data-thegram-accent'));
    check(browserName, 'accent color: on sets Instagram’s button color live, the dashboard preview follows, off restores',
      painted && variable === '#8b7bff' && preview === '#8b7bff' && restored, JSON.stringify({ painted, variable, preview, restored }));
  });

  await attempt('clean feed: AI-labelled posts', async () => {
    step = 'clean feed: AI posts';
    await instagram.evaluate(() => {
      const copy = document.querySelector('[data-test="post-SMOKE222"]').cloneNode(true);
      copy.setAttribute('data-test', 'post-SMOKEAI');
      copy.querySelectorAll('[data-thegram]').forEach((el) => el.remove());
      copy.querySelector('.header').insertAdjacentHTML('afterbegin', '<span>AI info</span>');
      document.querySelector('.feed').append(copy);
    });
    // Shown means a visible height: hidden posts stay in place with none (Instagram measures post positions).
    const shownWhileOff = await instagram.evaluate(() => document.querySelector('[data-test="post-SMOKEAI"]').getBoundingClientRect().height > 0);
    await setSetting('cleanFeed.aiPosts', true);
    const hidden = await waitIn(instagram, () => document.querySelector('[data-test="post-SMOKEAI"]').getBoundingClientRect().height === 0);
    const normal = await instagram.evaluate(() => document.querySelector('[data-test="post-SMOKE111"]').getBoundingClientRect().height > 0);
    await setSetting('cleanFeed.aiPosts', false);
    const back = await waitIn(instagram, () => document.querySelector('[data-test="post-SMOKEAI"]').getBoundingClientRect().height > 0);
    check(browserName, 'clean feed: "Hide posts marked as AI" hides an "AI info" post live and leaves others; off shows it again',
      shownWhileOff && hidden && normal && back, JSON.stringify({ shownWhileOff, hidden, normal, back }));
  });

  await attempt('find in lists', async () => {
    step = 'find in lists';
    await instagram.evaluate(() => {
      const rows = ['ava', 'ben', 'zoe.k', 'dan'].map((u) => `<div class="row" data-test="list-${u}"><a href="/${u}/"><img alt="" src="data:,"></a><a href="/${u}/">${u}</a><span>Name ${u}</span></div>`).join('');
      document.body.insertAdjacentHTML('beforeend', `<div role="dialog" data-test="followers"><h1>Followers</h1><div class="rows">${rows}</div></div>`);
    });
    const box = await waitIn(instagram, () => document.querySelector('[data-test="followers"] [data-thegram-control="list-filter"] input'));
    await front(instagram);
    await instagram.focus('[data-test="followers"] [data-thegram-control="list-filter"] input');
    await instagram.keyboard.type('zoe');
    const filtered = await waitIn(instagram, () => [...document.querySelectorAll('[data-test="followers"] .row')].filter((r) => getComputedStyle(r).display !== 'none').map((r) => r.dataset.test).join() === 'list-zoe.k');
    await instagram.keyboard.press('Escape');
    const cleared = await waitIn(instagram, () => [...document.querySelectorAll('[data-test="followers"] .row')].every((r) => getComputedStyle(r).display !== 'none'));
    const name = await instagram.$eval('[data-test="followers"] [data-thegram-control="list-filter"] input', (el) => el.getAttribute('aria-label')).catch(() => null);
    await instagram.evaluate(() => document.querySelector('[data-test="followers"]').remove());
    check(browserName, 'find in lists: a named search box over an account list; typing narrows it, Escape clears it',
      box && filtered && cleared && name === 'Find in this list (TheGram)', JSON.stringify({ box, filtered, cleared, name }));
  });

  await attempt('simplify: sidebar order', async () => {
    step = 'simplify: sidebar order';
    await featureOn('simplify', true);
    await setSetting('simplify.navOrder', 1);
    const ordered = await waitIn(instagram, () => {
      const item = document.querySelector('[data-test="nav"] a[href="/direct/inbox/"]')?.parentElement;
      return item?.getAttribute('data-thegram-order') === '0' && getComputedStyle(item).order === '-10';
    });
    await setSetting('simplify.navOrder', 0);
    const unordered = await waitIn(instagram, () => !document.querySelector('[data-thegram-order]'));
    await featureOn('simplify', false);
    check(browserName, 'simplify: "Messages first" gives the Messages entry CSS order -10 live; Instagram’s order restores it', ordered && unordered, JSON.stringify({ ordered, unordered }));
  });

  await attempt('video controls: keyboard', async () => {
    step = 'video controls: keyboard';
    await instagram.evaluate(() => {
      document.body.insertAdjacentHTML('beforeend', '<video data-test="keys-video" style="position:fixed;top:40px;left:40px;width:320px;height:180px;z-index:5;background:#111"></video>');
      document.querySelector('[data-test="keys-video"]').muted = false;
      document.activeElement?.blur?.();
    });
    await front(instagram);
    await instagram.evaluate(() => window.scrollTo(0, 0));
    await instagram.keyboard.press('m');
    const muted = await waitIn(instagram, () => document.querySelector('[data-test="keys-video"]').muted === true);
    await instagram.keyboard.press('m');
    const unmuted = await waitIn(instagram, () => document.querySelector('[data-test="keys-video"]').muted === false);
    await instagram.evaluate(() => document.querySelector('[data-test="keys-video"]').remove());
    check(browserName, 'video controls: M mutes and unmutes the video in view from the keyboard', muted && unmuted, JSON.stringify({ muted, unmuted }));
  });

  await attempt('chat tools and ghost: mark as read', async () => {
    step = 'chat tools: hidden chats';
    await instagram.goto('https://www.instagram.com/direct/t/111/');
    // A rendered chat has its message box; without one TheGram waits, as it does over the loading skeleton.
    await instagram.waitForSelector('main');
    await instagram.evaluate(() => document.querySelector('main').insertAdjacentHTML('beforeend', '<div role="textbox" contenteditable="true" aria-label="Message"></div>'));
    const hideButton = '[data-thegram-control="hide-chat"]';
    const offered = await waitIn(instagram, (s) => document.querySelector(s)?.textContent === 'Hide this chat', hideButton);
    await front(instagram);
    await instagram.focus(hideButton);
    await instagram.keyboard.press('Enter');
    const pressed = await waitIn(instagram, (s) => document.querySelector(s)?.getAttribute('aria-pressed') === 'true', hideButton);
    const stored = await readStored(`acct:${fixtureAccount}:hiddenChats`);
    await instagram.goto('https://www.instagram.com/direct/inbox/');
    await instagram.waitForSelector('main');
    await instagram.evaluate(() => document.querySelector('main').insertAdjacentHTML('beforeend', '<div role="list" data-test="inbox"><a href="/direct/t/111/" data-test="row-111"><img alt="" src="data:,"><span>friend</span></a><a href="/direct/t/222/" data-test="row-222"><img alt="" src="data:,"><span>other</span></a></div>'));
    const outOfInbox = await waitIn(instagram, () => getComputedStyle(document.querySelector('[data-test="row-111"]')).display === 'none' && getComputedStyle(document.querySelector('[data-test="row-222"]')).display !== 'none');
    const note = await instagram.$eval('[data-thegram-control="hidden-chats-note"]', (el) => el.textContent).catch(() => null);
    await removeStored(`acct:${fixtureAccount}:hiddenChats`);
    const shownAgain = await waitIn(instagram, () => getComputedStyle(document.querySelector('[data-test="row-111"]')).display !== 'none');
    check(browserName, 'chat tools: "Hide this chat" by keyboard stores it for the account, hides its inbox row with a note; forgetting it shows the row',
      offered && pressed && Array.isArray(stored) && stored[0]?.id === '111' && outOfInbox && note?.includes('1 chat hidden') && shownAgain,
      JSON.stringify({ offered, pressed, stored, outOfInbox, note, shownAgain }));

    step = 'ghost: mark as read';
    await featureOn('ghostMode', true);
    await instagram.goto('https://www.instagram.com/direct/t/111/');
    await instagram.waitForSelector('main');
    await instagram.evaluate(() => document.querySelector('main').insertAdjacentHTML('beforeend', '<div role="textbox" contenteditable="true" aria-label="Message"></div>'));
    const readButton = '[data-thegram-control="ghost-mark-read"]';
    const hasButton = await waitIn(instagram, (s) => document.querySelector(s), readButton);
    const before = instagramRequests.filter((u) => u.includes('/api/graphql')).length;
    await instagram.evaluate(() => fetch('/api/graphql', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'fb_api_req_friendly_name=useIGDMarkThreadAsReadMutation&variables=%7B%22thread_id%22%3A%22111%22%7D' }).then(() => undefined));
    await new Promise((resolve) => setTimeout(resolve, 800));
    const held = instagramRequests.filter((u) => u.includes('/api/graphql')).length === before;
    await instagram.click(readButton);
    const label = await waitIn(instagram, (s) => document.querySelector(s)?.textContent === 'Read receipt sent', readButton);
    await new Promise((resolve) => setTimeout(resolve, 800));
    const released = instagramRequests.filter((u) => u.includes('/api/graphql')).length === before + 1;
    await featureOn('ghostMode', false);
    check(browserName, 'ghost: a read receipt is held in the page world, and "Mark as read" sends exactly that one to Instagram',
      hasButton && held && label && released, JSON.stringify({ hasButton, held, label, released }));
  });

  await attempt('chat backgrounds', async () => {
    step = 'chat backgrounds';
    // Live (2026-12-14), Instagram's own opaque layers covered a background set on the pane, and the old step, which
    // only read the pane's own color, passed anyway. This conversation has the same layers: an inbox beside it and the
    // messages on an opaque black layer, fixed in view so the browser's hit test reaches it.
    const chatKey = `acct:${fixtureAccount}:chatBackgrounds`;
    await dashboard.evaluate((k) => (globalThis.browser ?? globalThis.chrome).storage.local.set({ [k]: { 111: 4 } }), chatKey);
    await featureOn('chatBackgrounds', true);
    await instagram.goto('https://www.instagram.com/direct/t/111/');
    await instagram.waitForSelector('main');
    await instagram.evaluate(() => document.querySelector('main').insertAdjacentHTML('beforeend', `<div data-test="dm" style="position:fixed;inset:0;z-index:5;display:flex">
      <div style="width:300px;background:rgb(0,0,0)"></div>
      <div data-test="dm-thread" style="flex:1;display:flex;flex-direction:column">
        <div style="height:60px;display:flex;justify-content:space-between;background:rgb(0,0,0)"><h2>friend</h2><div><div role="button"><svg aria-label="Conversation information" width="24" height="24"></svg></div></div></div>
        <div data-test="dm-layer" style="flex:1;background:rgb(0,0,0)"><div data-test="dm-bubble" style="display:inline-block;margin:24px;padding:8px 12px;background:rgb(37,41,46);color:#fff">Hi</div></div>
        <div style="padding:8px"><div><div role="textbox" contenteditable="true" aria-label="Message" style="height:40px"></div></div></div>
      </div></div>`));
    const shown = await waitIn(instagram, () => {
      const thread = document.querySelector('[data-test="dm-thread"]');
      const r = document.querySelector('[data-test="dm-layer"]').getBoundingClientRect();
      // What you see in the middle of the messages: the topmost element with a color or a picture.
      const seen = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2)
        .find((el) => getComputedStyle(el).backgroundImage !== 'none' || getComputedStyle(el).backgroundColor !== 'rgba(0, 0, 0, 0)');
      return thread.getAttribute('data-thegram-chat-bg') === '4' && seen === thread && getComputedStyle(thread).backgroundImage.includes('linear-gradient');
    });
    const bubble = await instagram.$eval('[data-test="dm-bubble"]', (el) => getComputedStyle(el).backgroundColor);
    await featureOn('chatBackgrounds', false);
    const restored = await waitIn(instagram, () => !document.querySelector('[data-thegram-chat-bg], [data-thegram-chat-clear]')
      && getComputedStyle(document.querySelector('[data-test="dm-layer"]')).backgroundColor === 'rgb(0, 0, 0)');
    await removeStored(chatKey);
    await instagram.evaluate(() => document.querySelector('[data-test="dm"]')?.remove());
    check(browserName, 'chat backgrounds: Dusk shows through Instagram’s opaque message layer, a bubble keeps its color, off gives the layer back',
      shown && bubble === 'rgb(37, 41, 46)' && restored, JSON.stringify({ shown, bubble, restored }));
  });

  await attempt('notification history', async () => {
    step = 'notification history';
    await featureOn('notificationHistory', true);
    await instagram.goto('https://www.instagram.com/');
    await instagram.waitForSelector('[data-test="post-SMOKE111"]');
    await instagram.evaluate(() => document.body.insertAdjacentHTML('beforeend', `<div data-test="panel"><div><span>Notifications</span></div><div>
      <div><a href="/smoke.friend/"><img alt="" src="data:,"></a><span><a href="/smoke.friend/">smoke.friend</a> liked your photo. <time>2h</time></span></div>
      <div><a href="/smoke.other/"><img alt="" src="data:,"></a><span><a href="/smoke.other/">smoke.other</a> started following you. <time>1d</time></span></div></div></div>`));
    const listed = await waitIn(dashboard, () => document.querySelector('#history')?.textContent.includes('smoke.friend liked your photo.'));
    const stored = await readStored(`acct:${fixtureAccount}:notificationHistory`);
    await featureOn('notificationHistory', false);
    await removeStored(`acct:${fixtureAccount}:notificationHistory`);
    check(browserName, 'notification history: a notifications panel is kept for the account and listed in Your history',
      listed && Array.isArray(stored) && stored.length === 2, JSON.stringify({ listed, count: stored?.length ?? null }));
  });

  await attempt('follow requests log', async () => {
    step = 'follow requests log';
    await featureOn('followRequests', true);
    await instagram.goto(`https://www.instagram.com${PROFILE_PATH}`);
    await instagram.waitForSelector('header');
    await instagram.evaluate(() => {
      document.querySelector('header').insertAdjacentHTML('afterbegin', '<div role="button" tabindex="0" data-test="follow-private">Follow</div>');
      const button = document.querySelector('[data-test="follow-private"]');
      button.addEventListener('click', () => setTimeout(() => (button.textContent = 'Requested'), 200));
    });
    await instagram.click('[data-test="follow-private"]');
    const key = `acct:${fixtureAccount}:followRequests`;
    const written = await waitIn(dashboard, async (k) => ((await (globalThis.browser ?? globalThis.chrome).storage.local.get(k))[k] ?? []).length > 0, key);
    const logged = await waitIn(dashboard, () => [...document.querySelectorAll('#history .ih-list-item')].some((item) => item.textContent.includes('@smoke.someone') && item.textContent.includes('pending')));
    const stored = await readStored(key);
    await featureOn('followRequests', false);
    await removeStored(`acct:${fixtureAccount}:followRequests`);
    check(browserName, 'follow requests log: Follow turning into Requested is logged for the account and listed in Your history',
      written && logged && stored?.[0]?.username === 'smoke.someone' && stored?.[0]?.state === 'pending', JSON.stringify({ written, logged, stored }));
  });

  await attempt('reels auto-scroll', async () => {
    step = 'reels auto-scroll';
    await featureOn('reelAutoScroll', true);
    await instagram.goto('https://www.instagram.com/reels/');
    await instagram.waitForSelector('main');
    await front(instagram);
    // A real clip, recorded in the page from a canvas, so the extension's own world sees it play and end.
    // Page-world property overrides would not reach TheGram's isolated world.
    const clip = await instagram.evaluate(async (markup) => {
      document.querySelector('main').innerHTML = `<div class="scroller">${markup}</div>`;
      for (const reel of document.querySelectorAll('.reel')) reel.style.cssText = 'display:block;height:900px';
      const canvas = document.createElement('canvas');
      canvas.width = 64;
      canvas.height = 64;
      const paint = canvas.getContext('2d');
      const stream = canvas.captureStream(15);
      const recorder = new MediaRecorder(stream);
      const chunks = [];
      recorder.ondataavailable = (event) => chunks.push(event.data);
      let frame = 0;
      const timer = setInterval(() => {
        paint.fillStyle = frame++ % 2 ? '#222' : '#8f89ff';
        paint.fillRect(0, 0, 64, 64);
      }, 60);
      recorder.start();
      await new Promise((resolve) => setTimeout(resolve, 1200));
      recorder.stop();
      await new Promise((resolve) => (recorder.onstop = resolve));
      clearInterval(timer);
      const video = document.querySelector('[data-test="reel-AS1"] video');
      video.loop = false;
      video.muted = true;
      video.src = URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType || 'video/webm' }));
      window.scrollTo(0, 0);
      await video.play().catch(() => undefined);
      return { type: recorder.mimeType, bytes: chunks.reduce((n, c) => n + c.size, 0), playing: !video.paused };
    }, reelItem('AS1') + reelItem('AS2'));
    const moved = await instagram
      .waitForFunction(() => Math.abs(document.querySelector('[data-test="reel-AS2"]').getBoundingClientRect().top) < 40, { timeout: 15000, polling: 200 })
      .then(() => true)
      .catch(() => false);
    await featureOn('reelAutoScroll', false);
    check(browserName, 'reels auto-scroll: when a reel ends in the Reels viewer, the next reel is scrolled to the top', moved, JSON.stringify(clip));
  });

await attempt('story tools: mark as seen', async () => {
    step = 'story tools: mark as seen';
    await featureOn('ghostMode', true);
    await instagram.goto(`https://www.instagram.com/stories/smoke.someone/3456/`);
    await instagram.waitForSelector('[data-thegram-control="story-tools"]', { timeout: 6000 });
    const before = instagramRequests.filter((u) => u.includes('/api/graphql')).length;
    await instagram.evaluate(() => fetch('/api/graphql', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'fb_api_req_friendly_name=PolarisStoriesV3SeenMutation&variables=%7B%22reelMediaId%22%3A%223456%22%7D' }).then(() => undefined));
    await new Promise((resolve) => setTimeout(resolve, 600));
    const held = instagramRequests.filter((u) => u.includes('/api/graphql')).length === before;
    await instagram.evaluate(() => document.querySelector('[data-thegram-control="story-tools"]').click());
    const offered = await waitIn(instagram, () => document.querySelector('[data-thegram="story-menu"]')?.shadowRoot?.querySelector('[data-id="seen"]'));
    await instagram.evaluate(() => document.querySelector('[data-thegram="story-menu"]').shadowRoot.querySelector('[data-id="seen"]').click());
    const told = await waitIn(instagram, () => document.querySelector('[data-thegram="story-menu"]')?.shadowRoot?.textContent.includes('Marked as seen'));
    await new Promise((resolve) => setTimeout(resolve, 600));
    const sentOnce = instagramRequests.filter((u) => u.includes('/api/graphql')).length === before + 1;
    await featureOn('ghostMode', false);
    check(browserName, 'story tools: a held story view is sent only when "Mark as seen" is chosen from the story menu',
      held && offered && told && sentOnce, JSON.stringify({ held, offered, told, sentOnce }));
  });

  await attempt('ghost: read on reply', async () => {
    step = 'ghost: read on reply';
    await featureOn('ghostMode', true);
    await setSetting('ghostMode.readOnReply', true);
    await instagram.goto('https://www.instagram.com/direct/t/222/');
    await instagram.waitForSelector('main');
    await instagram.evaluate(() => document.querySelector('main').insertAdjacentHTML('beforeend', '<div class="composer"><div role="textbox" contenteditable="true" aria-label="Message"></div><div role="button" tabindex="0" data-test="send">Send</div></div>'));
    const before = instagramRequests.filter((u) => u.includes('/api/graphql')).length;
    await instagram.evaluate(() => fetch('/api/graphql', { method: 'POST', body: 'fb_api_req_friendly_name=useIGDMarkThreadAsReadMutation&variables=%7B%22thread_id%22%3A%22222%22%7D' }).then(() => undefined));
    await new Promise((resolve) => setTimeout(resolve, 500));
    const held = instagramRequests.filter((u) => u.includes('/api/graphql')).length === before;
    await instagram.click('[data-test="send"]');
    await new Promise((resolve) => setTimeout(resolve, 2200));
    const released = instagramRequests.filter((u) => u.includes('/api/graphql')).length === before + 1;
    await setSetting('ghostMode.readOnReply', false);
    await featureOn('ghostMode', false);
    check(browserName, 'ghost: with "Mark a chat read when I reply", sending a message releases that chat’s held read receipt', held && released, JSON.stringify({ held, released }));
  });

  await attempt('chat tools: pins, folded reels, Notes row', async () => {
    step = 'chat tools: pinned people';
    // Through the dashboard's own list editor, for the settings profile it is editing.
    const savePinned = (text) => dashboard.evaluate((value) => {
      const card = document.querySelector('#feature-chatTools');
      card.querySelector('details.ih-options').open = true;
      const area = card.querySelector('textarea');
      area.value = value;
      card.querySelector('.ih-lists .ih-btn-primary').click();
    }, text);
    await savePinned('@smoke.pin');
    await waitIn(dashboard, () => document.querySelector('#feature-chatTools .ih-lists-status')?.textContent.startsWith('Saved'));
    await instagram.goto('https://www.instagram.com/');
    await instagram.waitForSelector('[data-test="post-SMOKE111"]');
    await instagram.evaluate(() => document.body.insertAdjacentHTML('beforeend', `<div role="dialog" data-test="share"><div><h2>Share</h2></div>
      <div class="list" style="display:flex;flex-direction:column">
        <div role="button" data-test="row-a"><img alt="" src="data:,"><span>Ava</span><span>smoke.ava</span></div>
        <div role="button" data-test="row-pin"><img alt="" src="data:,"><span>Pin</span><span>smoke.pin</span></div></div></div>`));
    const pinned = await waitIn(instagram, () => {
      const pin = document.querySelector('[data-test="row-pin"]');
      return pin?.getAttribute('data-thegram-pin') === '0' && pin.getBoundingClientRect().top < document.querySelector('[data-test="row-a"]').getBoundingClientRect().top;
    });
    await instagram.evaluate(() => document.querySelector('[data-test="share"]').remove());
    await savePinned('');

    step = 'chat tools: folded reels';
    await setSetting('chatTools.foldReels', true);
    await setSetting('chatTools.hideNotes', true);
    await instagram.goto('https://www.instagram.com/direct/t/333/');
    await instagram.waitForSelector('main');
    await instagram.evaluate(() => document.querySelector('main').insertAdjacentHTML('beforeend', '<div class="messages"><div class="msg"><a href="/reel/SHAREDR/" data-test="shared-reel">reel</a></div></div>'));
    const folded = await waitIn(instagram, () => getComputedStyle(document.querySelector('[data-test="shared-reel"]')).display === 'none' && document.querySelector('[data-thegram-control="folded-reel"] button'));
    await instagram.evaluate(() => document.querySelector('[data-thegram-control="folded-reel"] button').click());
    const shown = await waitIn(instagram, () => getComputedStyle(document.querySelector('[data-test="shared-reel"]')).display !== 'none');

    step = 'chat tools: Notes row';
    await instagram.goto('https://www.instagram.com/direct/inbox/');
    await instagram.waitForSelector('main');
    await instagram.evaluate(() => document.querySelector('main').insertAdjacentHTML('afterbegin', '<div data-test="notes"><ul><li><div><img alt="" src="data:,"><span>Your note</span></div></li><li><div><img alt="" src="data:,"><span>pal</span></div></li></ul></div><div role="list"><a href="/direct/t/1/" data-test="row-1">chat</a></div>'));
    const notesHidden = await waitIn(instagram, () => {
      const li = document.querySelector('[data-test="notes"] li');
      return li && li.getClientRects().length === 0 && getComputedStyle(document.querySelector('[data-test="row-1"]')).display !== 'none';
    });
    await setSetting('chatTools.foldReels', false);
    await setSetting('chatTools.hideNotes', false);
    check(browserName, 'chat tools: pinned people lead the Share list, a shared reel folds with Show, and the Notes row hides in Messages',
      pinned && Boolean(folded) && shown && notesHidden, JSON.stringify({ pinned, folded: Boolean(folded), shown, notesHidden }));
  });

  await attempt('simplify: Save and Share, Reels scroll lock', async () => {
    step = 'simplify: save, share, scroll lock';
    await featureOn('simplify', true);
    await setSetting('simplify.saveButton', true);
    await setSetting('simplify.shareButton', true);
    await instagram.goto('https://www.instagram.com/');
    await instagram.waitForSelector('[data-test="post-SMOKE111"]');
    const buttonsGone = await waitIn(instagram, () => {
      const save = document.querySelector('[data-test="post-SMOKE111"] svg[aria-label="Save"]');
      const share = document.querySelector('[data-test="share-SMOKE111"]');
      const like = document.querySelector('[data-test="like-SMOKE111"]');
      return save?.getClientRects().length === 0 && share?.getClientRects().length === 0 && like?.getClientRects().length > 0;
    });
    await setSetting('simplify.saveButton', false);
    await setSetting('simplify.shareButton', false);
    await setSetting('simplify.lockReels', true);
    await instagram.goto('https://www.instagram.com/reels/');
    await instagram.waitForSelector('main');
    const wheel = await instagram.evaluate((markup) => {
      document.querySelector('main').innerHTML = `<div class="scroller">${markup}</div>`;
      const event = new WheelEvent('wheel', { deltaY: 120, bubbles: true, cancelable: true });
      document.querySelector('.reel').dispatchEvent(event);
      const key = new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true });
      document.body.dispatchEvent(key);
      return { wheel: event.defaultPrevented, key: key.defaultPrevented };
    }, reelItem('LOCK1'));
    await setSetting('simplify.lockReels', false);
    await featureOn('simplify', false);
    check(browserName, 'simplify: Save and Share leave posts (Like stays); "Lock scrolling in Reels" stops the wheel and arrow keys on Reels',
      buttonsGone && wheel.wheel && wheel.key, JSON.stringify({ buttonsGone, wheel }));
  });

  await attempt('song on a reel', async () => {
    step = 'song on a reel';
    musicFixture = true;
    await setSetting('videoControls.reelMusic', true);
    await instagram.goto('https://www.instagram.com/reels/SMOKEM/');
    await instagram.waitForSelector('main');
    await instagram.evaluate((markup) => {
      document.querySelector('main').innerHTML = markup;
    }, reelItem('SMOKEM', { withCaptionOverlay: true, selfHref: '/reel/SMOKEM/' }));
    await new Promise((resolve) => setTimeout(resolve, 300));
    await instagram.evaluate(() => document.querySelector('[data-test="reel-SMOKEM"] video').dispatchEvent(new Event('play')));
    const song = await instagram
      .waitForFunction(() => document.querySelector('[data-thegram-control="reel-music"]')?.textContent.includes('Smoke Song – Fixture Band'), { timeout: 6000, polling: 100 })
      .then(() => instagram.$eval('[data-thegram-control="reel-music"]', (el) => ({ text: el.textContent, name: el.getAttribute('aria-label') })))
      .catch(() => null);
    await setSetting('videoControls.reelMusic', false);
    const gone = await waitIn(instagram, () => !document.querySelector('[data-thegram-control="reel-music"]'));
    musicFixture = false;
    check(browserName, 'song on a reel: the credited song shows on the reel after it plays, named; off removes it', Boolean(song) && gone, JSON.stringify({ song, gone }));
  });

  await attempt('PRD check 3', async () => {
    step = 'PRD check 3: client-side navigation';
    await instagram.goto('https://www.instagram.com/');
    await instagram.waitForSelector('[data-test="post-SMOKE111"] [data-thegram-control="download"]');
    // Instagram's own kind of navigation: pushState and a re-rendered <main>, three rounds of feed → reels → messages → feed,
    // with the feed's posts recycled for other posts each time.
    const rounds = [];
    for (let round = 0; round < 3; round++) {
      await instagram.evaluate((reels) => {
        history.pushState(null, '', '/reels/');
        document.querySelector('main').innerHTML = `<div class="scroller">${reels}</div>`;
      }, reelItem(`NAVR${round}`));
      await new Promise((resolve) => setTimeout(resolve, 400));
      await instagram.evaluate(() => {
        history.pushState(null, '', '/direct/inbox/');
        document.querySelector('main').innerHTML = '<section class="inbox"><div role="listitem">A conversation</div></section>';
      });
      await new Promise((resolve) => setTimeout(resolve, 400));
      await instagram.evaluate((posts) => {
        history.pushState(null, '', '/');
        document.querySelector('main').innerHTML = `<div class="feed">${posts}</div>`;
      }, feedPost(`NAVA${round}`) + feedPost(`NAVB${round}`));
      const settled = await waitIn(instagram, (r) => [`NAVA${r}`, `NAVB${r}`].every((id) => document.querySelector(`[data-test="post-${id}"] [data-thegram-control="download"]`)), round);
      rounds.push(await instagram.evaluate((r) => ({
        settled: true,
        perPost: [`NAVA${r}`, `NAVB${r}`].map((id) => document.querySelectorAll(`[data-test="post-${id}"] [data-thegram-control="download"]`).length),
        orphans: document.querySelectorAll('[data-thegram-control="download"]').length - document.querySelectorAll('article [data-thegram-control="download"]').length,
        reelsControlsLeft: document.querySelectorAll('.reel [data-thegram-control]').length,
      }), round).then((r) => ({ ...r, settled })));
    }
    // A stale action would look up the old post: the menu on a recycled post must ask for the new one.
    const before = instagramRequests.length;
    await instagram.evaluate(() => {
      document.querySelector('[data-test="post-NAVA2"] [data-thegram-control="download"]').click();
      document.querySelector('[data-thegram="download-menu"]').shadowRoot.querySelector('[data-id="local"]').click();
    });
    await new Promise((resolve) => setTimeout(resolve, 800));
    const asked = instagramRequests.slice(before).filter((u) => u.includes('/api/v1/media/'));
    // The media id Instagram uses for a shortcode (URL-safe base64), as src/instagram/media-api.ts computes it.
    const pkOf = (code) => [...code].reduce((id, c) => id * 64n + BigInt('ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'.indexOf(c)), 0n).toString();
    const fresh = asked.length === 1 && asked[0].includes(`/api/v1/media/${pkOf('NAVA2')}/`);
    check(browserName, 'PRD check 3: three rounds of feed → reels → messages → feed leave one control per post, none left over, and the action looks up the post now shown',
      rounds.every((r) => r.settled && r.perPost.every((n) => n === 1) && r.orphans === 0) && fresh, JSON.stringify({ rounds, asked }));
  });

  await instagram.goto('https://www.instagram.com/');

  if (restart) await restart();
  return { popup, dashboard, instagram };
}

async function runChrome() {
  const profile = mkdtempSync(join(tmpdir(), 'thegram-chrome-'));
  // SMOKE_CHROME_EXTENSION: install another build, such as the store zip unpacked (P4 clean install).
  const extension = process.env.SMOKE_CHROME_EXTENSION ?? join(ROOT, '.output', 'chrome-mv3');
  const launch = () =>
    puppeteer.launch({
      executablePath: CHROME,
      browser: 'chrome',
      headless: true,
      pipe: true,
      enableExtensions: [extension],
      userDataDir: profile,
      args: ['--no-first-run', '--no-default-browser-check'],
    });
  let browser = await launch();
  try {
    const version = await browser.version();
    const worker = await browser.waitForTarget(
      (t) => t.type() === 'service_worker' && t.url().startsWith('chrome-extension://'),
      { timeout: 10000 },
    );
    const id = new URL(worker.url()).host;
    check('chrome', `installs from ${process.env.SMOKE_CHROME_EXTENSION ? 'the given package' : '.output/chrome-mv3'} (${version})`, Boolean(id), id);
    const base = `chrome-extension://${id}`;
    await browser
      .defaultBrowserContext()
      .overridePermissions('https://www.instagram.com', ['clipboard-read', 'clipboard-sanitized-write']);
    await exercise('chrome', browser, base, { restart: null });

    // Persistence across a browser restart (same profile).
    await browser.close();
    browser = await launch();
    await browser.waitForTarget((t) => t.type() === 'service_worker' && t.url().startsWith(base), {
      timeout: 10000,
    });
    const dashboard = await browser.newPage();
    await dashboard.goto(`${base}/options.html`);
    await dashboard.waitForSelector('#feature-copyCleanLink');
    const persisted = await dashboard.$eval(
      '[data-setting="copyCleanLink.inPosts"] .ih-switch',
      (el) => el.getAttribute('aria-checked'),
    );
    check('chrome', 'setting persists after browser restart', persisted === 'false', `aria-checked=${persisted}`);
    const instagram = await browser.newPage();
    await serveFixture(instagram);
    await instagram.goto('https://www.instagram.com/');
    await new Promise((r) => setTimeout(r, 1000));
    check('chrome', 'after restart: post buttons stay off', (await countControls(instagram)) === 0);
  } finally {
    await browser.close().catch(() => undefined);
    rmSync(profile, { recursive: true, force: true });
  }
}

async function runFirefox() {
  const browser = await puppeteer.launch({
    executablePath: FIREFOX,
    browser: 'firefox',
    headless: true,
    // Lets WebDriver BiDi open moz-extension:// pages, in this test browser only.
    env: { ...process.env, MOZ_REMOTE_ALLOW_SYSTEM_ACCESS: '1' },
    extraPrefsFirefox: {
      'extensions.webextensions.uuids': JSON.stringify({ [FIREFOX_ID]: FIREFOX_UUID }),
    },
  });
  try {
    const version = await browser.version();
    // SMOKE_FIREFOX_EXTENSION: install another build, such as the store zip unpacked (P4 clean install).
    const installed = await browser.installExtension(process.env.SMOKE_FIREFOX_EXTENSION ?? join(ROOT, '.output', 'firefox-mv3'));
    const id = typeof installed === 'string' ? installed : installed.id;
    check('firefox', `installs from ${process.env.SMOKE_FIREFOX_EXTENSION ? 'the given package' : '.output/firefox-mv3'} as a temporary add-on (${version})`, id === FIREFOX_ID, id);
    await exercise('firefox', browser, `moz-extension://${FIREFOX_UUID}`, { restart: null });
  } finally {
    await browser.close().catch(() => undefined);
  }
}

const which = process.argv[2] ?? 'all';
const runs = [];
if (which === 'all' || which === 'chrome') runs.push(['chrome', runChrome]);
if (which === 'all' || which === 'firefox') runs.push(['firefox', runFirefox]);
for (const [name, run] of runs) {
  try {
    await run();
  } catch (error) {
    check(name, 'smoke run completed', false, `${step}: ${error instanceof Error ? error.message : String(error)}`);
  }
}
console.table(results);
process.exit(results.some((r) => r.result === 'FAIL') ? 1 : 0);
