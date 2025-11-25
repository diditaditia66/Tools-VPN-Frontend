import { useState, type FormEvent } from "react";
import { API_BASE } from "../config";

type HttpxResponse = {
  input_count: number;
  results_count: number;
  results: string[];
};

export function HttpxPage() {
  const [hostsText, setHostsText] = useState(
    "https://tiktok.com\nhttps://affiliate.tiktok.com"
  );
  const [data, setData] = useState<HttpxResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const hosts = hostsText
      .split("\n")
      .map((h) => h.trim())
      .filter(Boolean);

    if (!hosts.length) {
      setError("Masukkan minimal satu host.");
      return;
    }

    setError(null);
    setLoading(true);
    setData(null);

    try {
      const res = await fetch(`${API_BASE}/scan/httpx`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hosts }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(
          `${res.status} ${res.statusText} ${JSON.stringify(err)}`
        );
      }
      const json: HttpxResponse = await res.json();
      setData(json);
    } catch (e: any) {
      setError(e.message ?? String(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div className="page-header-main">
          <h1>httpx</h1>
          <p>
            HTTP probing untuk host/URL. API:{" "}
            <code>{API_BASE}/scan/httpx</code>
          </p>
        </div>
        <span className="badge-soft">ProjectDiscovery • httpx</span>
      </div>

      <div className="page-grid">
        <section className="card">
          <h2 className="card-title">Input</h2>
          <p className="card-subtitle">
            Masukkan daftar host/URL, satu per baris. Contoh: output subfinder.
          </p>
          <form onSubmit={handleSubmit} className="form">
            <label>
              Hosts
              <textarea
                rows={6}
                value={hostsText}
                onChange={(e) => setHostsText(e.target.value)}
              />
            </label>
            <button type="submit" disabled={loading}>
              {loading ? "Running..." : "Run httpx"}
            </button>
            {error && <div className="error">Error: {error}</div>}
          </form>
        </section>

        <section className="card">
          <h2 className="card-title">Hasil</h2>
          <p className="card-subtitle">
            {data
              ? `${data.results_count} respon dari ${data.input_count} input`
              : "Belum ada hasil – jalankan httpx terlebih dahulu."}
          </p>
          {data && (
            <pre className="output">
              {data.results.join("\n")}
            </pre>
          )}
        </section>
      </div>
    </div>
  );
}
