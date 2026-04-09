'use client';

import { useEffect, useMemo, useState } from 'react';
import { demoIntelPayload } from '@/lib/demoData';

const HISTORY_KEY = 'district-intel-history-v1';

function Section({ title, children, className = '' }) {
  return (
    <section className={`card ${className}`}>
      <h2 className="mb-3 text-lg font-semibold text-indigo-200">{title}</h2>
      {children}
    </section>
  );
}

export default function HomePage() {
  const [district, setDistrict] = useState('');
  const [solution, setSolution] = useState('');
  const [intel, setIntel] = useState(null);
  const [snapshot, setSnapshot] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [checkingHealth, setCheckingHealth] = useState(false);
  const [healthStatus, setHealthStatus] = useState(null);
  const [error, setError] = useState('');
  const [usedDemoFallback, setUsedDemoFallback] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      if (raw) setHistory(JSON.parse(raw));
    } catch {
      setHistory([]);
    }
  }, []);

  const pushHistory = (entry) => {
    const next = [entry, ...history].slice(0, 8);
    setHistory(next);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  };

  const runIntel = async () => {
    setLoading(true);
    setError('');
    setUsedDemoFallback(false);

    try {
      const response = await fetch('/api/district-intel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ district, solution }),
      });

      if (!response.ok) {
        throw new Error((await response.json()).detail || 'API returned an error.');
      }

      const data = await response.json();
      setIntel(data);
      setSnapshot({
        generatedAt: new Date().toLocaleString(),
        district,
        solution,
      });
      pushHistory({ district, solution, generatedAt: new Date().toISOString() });
    } catch (requestError) {
      const message = requestError instanceof Error ? requestError.message : 'Unexpected error';
      setError(`${message} Showing demo fallback data.`);
      setIntel(demoIntelPayload);
      setUsedDemoFallback(true);
      setSnapshot({
        generatedAt: new Date().toLocaleString(),
        district: district || 'Demo district',
        solution: solution || 'Demo solution',
      });
    } finally {
      setLoading(false);
    }
  };

  const loadDemo = () => {
    setError('');
    setUsedDemoFallback(true);
    setIntel(demoIntelPayload);
    setSnapshot({
      generatedAt: new Date().toLocaleString(),
      district: 'Sample Unified School District',
      solution: 'Student support workflow platform',
    });
  };

  const checkApi = async () => {
    setCheckingHealth(true);
    setHealthStatus(null);

    try {
      const response = await fetch('/api/district-intel/health');
      const data = await response.json();
      setHealthStatus(data);
    } catch {
      setHealthStatus({ status: 'offline', openaiKeyConfigured: false });
    } finally {
      setCheckingHealth(false);
    }
  };

  const sourceCount = useMemo(() => intel?.sources?.length ?? 0, [intel]);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-6 px-4 py-8 md:px-8">
      <header className="rounded-3xl border border-indigo-500/30 bg-slate-900/60 p-6 shadow-glow">
        <p className="text-xs uppercase tracking-[0.2em] text-indigo-300">District Outreach Intel Engine</p>
        <h1 className="mt-2 text-3xl font-bold text-white md:text-4xl">Live district research for sharper outreach</h1>
        <p className="mt-3 max-w-3xl text-sm text-slate-300">
          Enter a district and your solution, then generate source-based district intelligence with messaging-ready outreach angles.
        </p>
      </header>

      <section className="grid gap-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-5 md:grid-cols-2">
        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium text-slate-200">District input</span>
          <input
            className="input"
            placeholder="e.g., San Diego Unified School District"
            value={district}
            onChange={(event) => setDistrict(event.target.value)}
          />
        </label>

        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium text-slate-200">Solution input</span>
          <input
            className="input"
            placeholder="e.g., MTSS intervention platform"
            value={solution}
            onChange={(event) => setSolution(event.target.value)}
          />
        </label>

        <div className="md:col-span-2 flex flex-wrap gap-3">
          <button
            onClick={runIntel}
            disabled={loading || !district.trim() || !solution.trim()}
            className="rounded-xl bg-indigo-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Running live intel…' : 'Run live intel'}
          </button>
          <button
            onClick={loadDemo}
            className="rounded-xl border border-cyan-400/40 bg-cyan-500/10 px-4 py-2 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-500/20"
          >
            Load demo
          </button>
          <button
            onClick={checkApi}
            disabled={checkingHealth}
            className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-slate-800 disabled:opacity-60"
          >
            {checkingHealth ? 'Checking API…' : 'Check API'}
          </button>
        </div>

        {error ? (
          <p className="md:col-span-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-sm text-amber-200">
            {error}
          </p>
        ) : null}

        {healthStatus ? (
          <p className="md:col-span-2 text-xs text-slate-300">
            API status: <span className="font-semibold">{healthStatus.status}</span> · OpenAI key configured:{' '}
            <span className="font-semibold">{String(healthStatus.openaiKeyConfigured)}</span>
          </p>
        ) : null}
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Section title="Snapshot" className="lg:col-span-1">
          {snapshot ? (
            <ul className="space-y-2 text-sm text-slate-200">
              <li><strong>District:</strong> {snapshot.district}</li>
              <li><strong>Solution:</strong> {snapshot.solution}</li>
              <li><strong>Generated:</strong> {snapshot.generatedAt}</li>
              <li><strong>Sources:</strong> {sourceCount}</li>
              <li><strong>Mode:</strong> {usedDemoFallback ? 'Demo fallback' : 'Live API'}</li>
            </ul>
          ) : (
            <p className="text-sm text-slate-400">No snapshot yet. Run live intel or load demo.</p>
          )}
        </Section>

        <Section title="Recent signals" className="lg:col-span-2">
          {intel?.signals?.length ? (
            <ul className="list-disc space-y-2 pl-5 text-sm text-slate-200">
              {intel.signals.map((signal, index) => (
                <li key={index}>{signal}</li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-400">No signals yet.</p>
          )}
        </Section>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <Section title="Best angles">
          {intel?.bestAngles?.length ? (
            <ol className="list-decimal space-y-2 pl-5 text-sm text-slate-200">
              {intel.bestAngles.map((angle, index) => (
                <li key={index}>{angle}</li>
              ))}
            </ol>
          ) : (
            <p className="text-sm text-slate-400">No angle recommendations yet.</p>
          )}
        </Section>

        <Section title="Key intel">
          {intel?.keyIntel?.length ? (
            <div className="space-y-3">
              {intel.keyIntel.map((item, index) => (
                <div key={`${item.title}-${index}`} className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                  <p className="text-sm font-semibold text-indigo-200">{item.title}</p>
                  <p className="mt-1 text-sm text-slate-300">{item.detail}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-400">No key intel yet.</p>
          )}
        </Section>
      </section>

      <Section title="Contacts + 3-email sequence">
        {intel?.contacts?.length ? (
          <div className="space-y-4">
            {intel.contacts.map((contact, idx) => (
              <article key={`${contact.name}-${idx}`} className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                <p className="text-base font-semibold text-slate-100">{contact.name}</p>
                <p className="text-sm text-cyan-300">{contact.title}</p>
                <p className="mt-2 text-sm text-slate-300">{contact.rationale}</p>
                <div className="mt-3 grid gap-2 md:grid-cols-3">
                  {contact.emailSequence.map((email, emailIdx) => (
                    <pre
                      key={emailIdx}
                      className="whitespace-pre-wrap rounded-lg border border-slate-700 bg-slate-900 p-3 text-xs text-slate-200"
                    >
                      {email}
                    </pre>
                  ))}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-400">No contact sequences yet.</p>
        )}
      </Section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Section title="Sources" className="lg:col-span-2">
          {intel?.sources?.length ? (
            <ul className="space-y-2 text-sm text-slate-200">
              {intel.sources.map((source, index) => (
                <li key={index} className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
                  <a href={source.url} target="_blank" rel="noreferrer" className="font-medium text-indigo-300 underline">
                    {source.title}
                  </a>
                  <p className="text-xs text-slate-400">{source.publisher} · {source.date}</p>
                  <p className="text-xs text-slate-300">{source.note}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-400">No sources yet.</p>
          )}
        </Section>

        <Section title="Search history">
          {history.length ? (
            <ul className="space-y-2 text-xs text-slate-300">
              {history.map((entry, index) => (
                <li key={`${entry.generatedAt}-${index}`} className="rounded-lg border border-slate-800 bg-slate-950/60 p-2">
                  <p className="font-semibold">{entry.district}</p>
                  <p>{entry.solution}</p>
                  <p className="text-slate-500">{new Date(entry.generatedAt).toLocaleString()}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-400">No local history yet.</p>
          )}
        </Section>
      </section>
    </main>
  );
}
