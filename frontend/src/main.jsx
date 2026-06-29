import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BadgeCheck, BookOpen, KeyRound, LockKeyhole, Play, Server, ShieldCheck, ShieldX } from 'lucide-react';
import './styles.css';

const apiBase = import.meta.env.VITE_API_BASE || '/api';

const lessons = [
  {
    title: 'Start with trust',
    icon: ShieldCheck,
    body: 'A certificate authority is the root of trust. In this tutorial the cert-generator container creates a local CA used only for learning.'
  },
  {
    title: 'Give the server an identity',
    icon: Server,
    body: 'Service B gets a server certificate. Service A checks it before sending any request, which prevents connecting to an impersonator.'
  },
  {
    title: 'Give the client an identity',
    icon: KeyRound,
    body: 'Service A gets a client certificate. Service B checks it during the TLS handshake before the API handler runs.'
  },
  {
    title: 'Require both checks',
    icon: LockKeyhole,
    body: 'Normal TLS authenticates the server. Mutual TLS authenticates the server and the client, so both systems prove who they are.'
  }
];

function App() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  async function runDemo(path) {
    setLoading(true);
    setResult(null);
    try {
      const response = await fetch(`${apiBase}${path}`);
      const json = await response.json();
      setResult({
        ok: response.ok,
        status: response.status,
        data: json
      });
    } catch (error) {
      setResult({
        ok: false,
        status: 'network error',
        data: { error: error.message }
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      <section className="hero">
        <div className="heroText">
          <p className="eyebrow">Hands-on mTLS lab</p>
          <h1>Mutual authentication, from zero to working demo</h1>
          <p>
            Learn how two systems prove their identities to each other using certificates,
            a private certificate authority, and Docker Compose.
          </p>
          <div className="heroActions">
            <button onClick={() => runDemo('/demo/success')} disabled={loading}>
              <Play size={18} />
              Run trusted call
            </button>
            <button className="secondary" onClick={() => runDemo('/demo/no-client-cert')} disabled={loading}>
              <ShieldX size={18} />
              Run blocked call
            </button>
          </div>
        </div>
        <div className="diagram" aria-label="mTLS flow diagram">
          <div className="node client">Service A<br /><span>client cert</span></div>
          <div className="wire">
            <span>HTTPS + client certificate</span>
          </div>
          <div className="node server">Service B<br /><span>server cert</span></div>
        </div>
      </section>

      <section className="grid">
        {lessons.map((lesson) => {
          const Icon = lesson.icon;
          return (
            <article className="lesson" key={lesson.title}>
              <Icon size={24} />
              <h2>{lesson.title}</h2>
              <p>{lesson.body}</p>
            </article>
          );
        })}
      </section>

      <section className="workspace">
        <div>
          <div className="sectionHeader">
            <BookOpen size={22} />
            <h2>What the live demo proves</h2>
          </div>
          <ol>
            <li>Service A opens a TLS connection to Service B.</li>
            <li>Service A verifies Service B's server certificate against the tutorial CA.</li>
            <li>Service B asks Service A for a client certificate.</li>
            <li>Service B accepts the request only when Service A presents a trusted client certificate.</li>
          </ol>
        </div>
        <div className="resultPanel">
          <div className="sectionHeader">
            <BadgeCheck size={22} />
            <h2>API result</h2>
          </div>
          {loading && <p className="muted">Running the request...</p>}
          {!loading && !result && <p className="muted">Choose a demo button to inspect the response.</p>}
          {result && (
            <>
              <div className={result.ok ? 'status good' : 'status bad'}>
                HTTP {result.status}
              </div>
              <pre>{JSON.stringify(result.data, null, 2)}</pre>
            </>
          )}
        </div>
      </section>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
