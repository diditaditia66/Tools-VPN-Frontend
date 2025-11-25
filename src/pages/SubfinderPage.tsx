import { useState, type FormEvent } from "react";
import { API_BASE } from "../config";

type SubfinderResponse = {
  domain: string;
  count: number;
  subdomains: string[];
};

export function SubfinderPage() {
  const [domain, setDomain] = useState("");
  const [data, setData] = useState<SubfinderResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!domain.trim()) {
      setError("Domain tidak boleh kosong.");
      return;
    }
    setError(null);
    setLoading(true);
    setData(null);

    try {
      const res = await fetch(`${API_BASE}/scan/subfinder`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain: domain.trim() }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(
          `${res.status} ${res.statusText} ${JSON.stringify(err)}`
        );
      }
      const json: SubfinderResponse = await res.json();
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
          <h1>Subfinder</h1>
          <p>
            Passive subdomain enumeration. API:{" "}
            <code>{API_BASE}/scan/subfinder</code>
          </p>
        </div>
        <span className="badge-soft">ProjectDiscovery • subfinder</span>
      </div>

      <div className="page-grid">
        <section className="card">
          <h2 className="card-title">Input</h2>
          <p className="card-subtitle">
            Masukkan domain yang ingin kamu enum subdomain-nya.
          </p>
          <form onSubmit={handleSubmit} className="form">
            <label>
              Domain
              <input
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                placeholder="example.com"
              />
            </label>
            <button type="submit" disabled={loading}>
              {loading ? "Running..." : "Run Subfinder"}
            </button>
            {error && <div className="error">Error: {error}</div>}
          </form>
        </section>

        <section className="card">
          <h2 className="card-title">Hasil</h2>
          <p className="card-subtitle">
            {data
              ? `${data.count} subdomain ditemukan untuk ${data.domain}`
              : "Belum ada hasil – jalankan Subfinder terlebih dahulu."}
          </p>
          {data && (
            <pre className="output">
              {data.subdomains.join("\n")}
            </pre>
          )}
        </section>
      </div>
    </div>
  );
}
