export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Redirect using short URL
    if (request.method === "GET" && url.pathname !== "/") {
      const code = url.pathname.slice(1);

      if (!/^[a-zA-Z0-9_-]{6}$/.test(code)) {
        return new Response("Invalid short URL", { status: 400 });
      }

      const original = await env.URLS.get(code);

      if (!original) {
        return new Response("Short URL not found", {
          status: 404
        });
      }

      return Response.redirect(original, 302);
    }

    // Create short URL
    if (request.method === "POST" && url.pathname === "/api/shorten") {
      try {
        const data = await request.json();
        const original = data.url;

        let parsed;
        try {
          parsed = new URL(original);
        } catch {
          return Response.json(
            { error: "Enter a valid URL" },
            { status: 400 }
          );
        }

        if (!["http:", "https:"].includes(parsed.protocol)) {
          return Response.json(
            { error: "Only HTTP and HTTPS URLs are allowed" },
            { status: 400 }
          );
        }

        let code;
        for (let i = 0; i < 5; i++) {
          const bytes = crypto.getRandomValues(new Uint8Array(6));
          code = Array.from(
            bytes,
            b => "abcdefghijklmnopqrstuvwxyz0123456789"[b % 36]
          ).join("");

          if (!(await env.URLS.get(code))) break;
          code = null;
        }

        if (!code) {
          return Response.json(
            { error: "Please try again" },
            { status: 503 }
          );
        }

        await env.URLS.put(code, parsed.href);

        return Response.json({
          shortUrl: `${url.origin}/${code}`
        });
      } catch {
        return Response.json(
          { error: "Something went wrong" },
          { status: 400 }
        );
      }
    }

    // Homepage
    if (url.pathname === "/") {
      return new Response(`<!DOCTYPE html>
<html lang="en">
<head>
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>QuickLink | Smart URL Shortener</title>
<style>
* { box-sizing: border-box; }
:root {
  --accent: #7c3aed;
  --accent-hover: #6d28d9;
  --surface: #ffffff;
  --text: #0f172a;
  --muted: #475569;
  --border: #e2e8f0;
}
body {
  margin: 0;
  min-height: 100vh;
  font-family: Inter, system-ui, -apple-system, Arial, sans-serif;
  color: var(--text);
  background:
    radial-gradient(125% 48% at 50% 106%, #e0f2fe 0%, #c4b5fd 55%, transparent 56%),
    linear-gradient(135deg, #2563eb 0%, #6d28d9 58%, #9333ea 100%);
  display: flex;
  flex-direction: column;
}
header {
  width: 100%;
  max-width: 1040px;
  margin: 0 auto;
  padding: 20px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  color: #ffffff;
}
.brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-weight: 700;
  font-size: 16px;
  color: #ffffff;
  text-decoration: none;
}
.nav-pill {
  color: #ffffff;
  text-decoration: none;
  font-size: 14px;
  font-weight: 600;
  padding: 8px 14px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.16);
  border: 1px solid rgba(255, 255, 255, 0.28);
}
.nav-pill:hover { background: rgba(255, 255, 255, 0.24); }

main {
  width: 100%;
  max-width: 980px;
  margin: 0 auto;
  padding: 28px 20px 56px;
  flex: 1;
}
.hero {
  text-align: center;
  color: #ffffff;
  margin-bottom: 28px;
}
.badge {
  display: inline-block;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  padding: 6px 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.18);
  margin-bottom: 14px;
}
h1 {
  margin: 0 0 10px;
  font-size: clamp(32px, 5vw, 46px);
  line-height: 1.1;
  font-weight: 800;
}
.subtitle {
  margin: 0 auto;
  max-width: 580px;
  font-size: 16px;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.92);
}

.card {
  background: var(--surface);
  border-radius: 16px;
  padding: 14px;
  box-shadow: 0 18px 42px rgba(15, 23, 42, 0.22);
  max-width: 760px;
  margin: 0 auto;
}
form {
  display: flex;
  gap: 10px;
  align-items: center;
}
.input-wrap {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 14px;
  border: 1.5px solid var(--border);
  border-radius: 12px;
  background: #f8fafc;
}
.input-wrap:focus-within {
  border-color: var(--accent);
  background: #ffffff;
}
input {
  width: 100%;
  border: 0;
  outline: none;
  background: transparent;
  padding: 14px 4px;
  font-size: 16px;
  color: var(--text);
}
button {
  background: var(--accent);
  color: #ffffff;
  border: 0;
  border-radius: 12px;
  padding: 14px 22px;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
}
button:hover { background: var(--accent-hover); }
button.secondary {
  background: #ede9fe;
  color: #5b21b6;
  padding: 9px 13px;
  font-size: 13px;
  border-radius: 9px;
}
button.secondary:hover { background: #ddd6fe; }

#result {
  max-width: 760px;
  margin: 14px auto 0;
}
.result-banner {
  background: #ffffff;
  border-radius: 14px;
  padding: 14px 18px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  box-shadow: 0 10px 26px rgba(15, 23, 42, 0.14);
}
.result-banner a {
  color: #5b21b6;
  font-weight: 700;
  word-break: break-all;
}
.result-actions { display: flex; gap: 8px; flex-wrap: wrap; }

.grid-3 {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  margin-top: 28px;
}
.panel {
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(8px);
  border-radius: 16px;
  padding: 20px;
  box-shadow: 0 10px 28px rgba(15, 23, 42, 0.12);
}
.panel h2, .panel h3 {
  margin: 0 0 6px;
  font-size: 16px;
  color: var(--text);
}
.panel p {
  margin: 0;
  font-size: 14px;
  line-height: 1.5;
  color: var(--muted);
}

.history {
  margin-top: 22px;
  background: rgba(255, 255, 255, 0.96);
  border-radius: 16px;
  padding: 20px;
  box-shadow: 0 10px 28px rgba(15, 23, 42, 0.12);
}
.history-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}
.history-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.history-item {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: #ffffff;
}
.history-meta { min-width: 0; flex: 1; }
.history-short {
  display: block;
  color: #5b21b6;
  font-weight: 700;
  font-size: 14px;
  text-decoration: none;
  word-break: break-all;
}
.history-orig {
  display: block;
  color: var(--muted);
  font-size: 12px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

footer {
  width: 100%;
  max-width: 1040px;
  margin: 0 auto;
  padding: 18px 24px 28px;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 10px;
  font-size: 13px;
  color: #334155;
}
footer a { color: #4c1d95; font-weight: 600; text-decoration: none; }
footer a:hover { text-decoration: underline; }

@media (max-width: 760px) {
  .grid-3 { grid-template-columns: 1fr; }
}
@media (max-width: 580px) {
  form { flex-direction: column; align-items: stretch; }
  button { width: 100%; }
}
</style>
</head>
<body>
  <header>
    <a class="brand" href="/">🔗 QuickLink</a>
    <a class="nav-pill" href="https://github.com/divya07ravi838-star/quicklink-url-shortener" target="_blank" rel="noopener noreferrer">Source Code (GitHub)</a>
  </header>

  <main>
    <section class="hero">
      <div class="badge">Cloudflare Workers + KV</div>
      <h1>QuickLink URL Shortener</h1>
      <p class="subtitle">Turn long links into clean 6-character redirects backed by edge storage—fast to test, easy to share, and ready for mobile.</p>
    </section>

    <div class="card">
      <form id="form">
        <div class="input-wrap">
          <span aria-hidden="true">🔗</span>
          <input id="longUrl" type="url" placeholder="https://example.com/very/long/project/link" required>
        </div>
        <button type="submit">Shorten URL</button>
      </form>
    </div>

    <div id="result"></div>

    <section class="grid-3" aria-label="Highlights">
      <div class="panel">
        <h3>⚡ 302 Edge Redirects</h3>
        <p>Resolves short codes directly at the Cloudflare edge using HTTP 302 redirects.</p>
      </div>
      <div class="panel">
        <h3>🗄️ KV Persistence</h3>
        <p>Stores generated 6-character keys and destination URLs inside the bound <code>URLS</code> namespace.</p>
      </div>
      <div class="panel">
        <h3>🛡️ Protocol Validation</h3>
        <p>Checks URL structure and allows only <code>http:</code> and <code>https:</code> destinations.</p>
      </div>
    </section>

    <section class="history" aria-label="Recent links">
      <div class="history-head">
        <h2>Recent Links (This Browser)</h2>
        <button id="clearHistory" type="button" class="secondary">Clear</button>
      </div>
      <div id="historyList" class="history-list"></div>
    </section>
  </main>

  <footer>
    <span>Built with Cloudflare Workers &amp; KV</span>
    <a href="https://github.com/divya07ravi838-star/quicklink-url-shortener" target="_blank" rel="noopener noreferrer">View on GitHub</a>
  </footer>

  <script>
  const STORAGE_KEY = "quicklink_history_v1";

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const temp = document.createElement("textarea");
      temp.value = text;
      document.body.appendChild(temp);
      temp.select();
      document.execCommand("copy");
      temp.remove();
    }
  }

  function loadHistory() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    } catch {
      return [];
    }
  }

  function saveHistory(items) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, 6)));
    } catch {}
  }

  function renderHistory() {
    const list = document.getElementById("historyList");
    const items = loadHistory();
    list.innerHTML = "";

    if (!items.length) {
      const empty = document.createElement("p");
      empty.style.color = "#64748b";
      empty.style.fontSize = "14px";
      empty.style.margin = "0";
      empty.textContent = "No links shortened yet. Paste a URL above to test redirection and copy.";
      list.appendChild(empty);
      return;
    }

    for (const item of items) {
      const row = document.createElement("div");
      row.className = "history-item";

      const meta = document.createElement("div");
      meta.className = "history-meta";

      const a = document.createElement("a");
      a.className = "history-short";
      a.href = item.shortUrl;
      a.textContent = item.shortUrl;
      a.target = "_blank";
      a.rel = "noopener noreferrer";

      const orig = document.createElement("span");
      orig.className = "history-orig";
      orig.textContent = item.originalUrl;

      meta.appendChild(a);
      meta.appendChild(orig);

      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "secondary";
      copyBtn.textContent = "Copy";
      copyBtn.onclick = async () => {
        await copyText(item.shortUrl);
        copyBtn.textContent = "Copied!";
        setTimeout(() => { copyBtn.textContent = "Copy"; }, 1400);
      };

      row.appendChild(meta);
      row.appendChild(copyBtn);
      list.appendChild(row);
    }
  }

  document.getElementById("clearHistory").onclick = () => {
    saveHistory([]);
    renderHistory();
  };

  document.getElementById("form").onsubmit = async (e) => {
    e.preventDefault();
    const input = document.getElementById("longUrl");
    const result = document.getElementById("result");
    result.innerHTML = '<div class="result-banner">Creating your short link...</div>';

    try {
      const response = await fetch("/api/shorten", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: input.value })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      const items = loadHistory().filter(x => x.shortUrl !== data.shortUrl);
      items.unshift({ shortUrl: data.shortUrl, originalUrl: input.value });
      saveHistory(items);
      renderHistory();

      result.innerHTML = "";
      const banner = document.createElement("div");
      banner.className = "result-banner";

      const link = document.createElement("a");
      link.href = data.shortUrl;
      link.textContent = data.shortUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";

      const actions = document.createElement("div");
      actions.className = "result-actions";

      const copy = document.createElement("button");
      copy.type = "button";
      copy.className = "secondary";
      copy.textContent = "Copy Link";
      copy.onclick = async () => {
        await copyText(data.shortUrl);
        copy.textContent = "Copied!";
      };

      const openBtn = document.createElement("a");
      openBtn.href = data.shortUrl;
      openBtn.target = "_blank";
      openBtn.rel = "noopener noreferrer";
      openBtn.style.textDecoration = "none";
      const btnInner = document.createElement("button");
      btnInner.type = "button";
      btnInner.textContent = "Test Redirect";
      openBtn.appendChild(btnInner);

      actions.appendChild(copy);
      actions.appendChild(openBtn);
      banner.appendChild(link);
      banner.appendChild(actions);
      result.appendChild(banner);
    } catch (error) {
      result.innerHTML = "";
      const banner = document.createElement("div");
      banner.className = "result-banner";
      banner.textContent = error.message || "Something went wrong";
      result.appendChild(banner);
    }
  };

  renderHistory();
  </script>
</body>
</html>`, {
        headers: { "Content-Type": "text/html;charset=UTF-8" }
      });
    }

    return new Response("Not found", { status: 404 });
  }
};
