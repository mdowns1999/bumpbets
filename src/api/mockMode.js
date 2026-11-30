// Dev-only switch for the in-browser fake API (mockServer.js), so every screen
// can be built and checked before bumpbets-api is running.
//
//   http://localhost:5173/?mock=1     turn mocks on (remembered in localStorage)
//   ?mock=slow                        mocks + a 4 s cold start on /health
//   ?mock=down                        mocks that fail like an unreachable server
//   ?mock=0                           back to the real API
//
// In a production build `import.meta.env.DEV` is false, so this always
// returns false and the mock files are tree-shaken out of dist/.

const KEY = 'bumpbets:mock';
const MODES = new Set(['1', 'slow', 'down']);

let urlChecked = false;

// Re-read on every request, so flipping localStorage['bumpbets:mock'] to "down"
// mid-session simulates the server dropping out after the page has loaded.
export function getMockMode() {
  if (!import.meta.env.DEV) return null;
  try {
    if (!urlChecked) {
      urlChecked = true;
      const param = new URLSearchParams(window.location.search).get('mock');
      if (param === '0') localStorage.removeItem(KEY);
      else if (MODES.has(param)) localStorage.setItem(KEY, param);
    }
    const stored = localStorage.getItem(KEY);
    return MODES.has(stored) ? stored : null;
  } catch {
    return null;
  }
}

export const isMockMode = () => getMockMode() !== null;
