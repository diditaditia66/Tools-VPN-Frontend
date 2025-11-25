import { useEffect, useState, type FormEvent } from "react";
import { API_BASE } from "../config";
import { CopyButton } from "../components/CopyButton";

type BugscannerResponse = {
  server: string;
  host_file: string;
  results_count: number;
  results: string[];
};

export function BugscannerPage() {
  // menyimpan banyak domain (multi-line)
  const [domainsText, setDomainsText] = useState("");
  const [data, setData] = useState<BugscannerResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // saat pertama kali buka page, coba isi dari httpx (kalau ada)
  useEffect(() => {
    const fromHttpx = localStorage.getItem(
      "bugscanner_domains_from_httpx"
    );
    if (fromHttpx) {
      setDomainsText(fromHttpx);
    } else {
      // fallback default example
      setDomainsText("xray.diditserver.my.id");
    }
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    const raw = domainsText.trim();
    if (!raw) {
      setError("Minimal satu domain target.");
      return;
    }

    // Pecah per baris untuk validasi
    const domainsArr = raw
      .split("\n")
      .map((d) => d.trim())
      .filter(Boolean);

    if (!domainsArr.length) {
      setError("Minimal satu domain target.");
      return;
    }

    setError(null);
    setLoading(true);
    setData(null);

    try {
      const res = await fetch(`${API_BASE}/scan/bugscanner`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Kirim semua domain sebagai string multi-line
        body: JSON.stringify({
          domain: domainsArr.join("\n"),
          cloudflare: true,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(
          `${res.status} ${res.statusText} ${JSON.stringify(err)}`
        );
      }
      const json: BugscannerResponse = await res.json();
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
          <h1>Bugscanner</h1>
          <p>
            Scan bug (bughost) untuk satu atau lebih{" "}
            <strong>domain target</strong>. API:{" "}
            <code>{API_BASE}/scan/bugscanner</code>
          </p>
        </div>
        <span className="badge-soft">Onering • bugscanner</span>
      </div>

      <div className="page-grid">
        {/* INPUT */}
        <section className="card">
          <h2 className="card-title">Input</h2>
          <p className="card-subtitle">
            Masukkan satu atau lebih{" "}
            <strong>domain yang akan di-scan</strong>, satu per baris.
            Domain-domain ini akan ditulis ke <code>host.txt</code> dan
            di-scan oleh bugscanner.
          </p>
          <form onSubmit={handleSubmit} className="form">
            <label>
              Daftar domain target
              <textarea
                rows={4}
                value={domainsText}
                onChange={(e) => setDomainsText(e.target.value)}
                placeholder={"xray.diditserver.my.id\nava.game.naver.com"}
              />
            </label>
            <button type="submit" disabled={loading}>
              {loading ? "Running..." : "Run Bugscanner"}
            </button>
            {error && <div className="error">Error: {error}</div>}
            {loading && (
              <p className="status-text">
                Sedang menjalankan Bugscanner...
              </p>
            )}
            <p className="status-text">
              Tip: daftar domain di sini bisa otomatis terisi dari httpx jika
              kamu klik <strong>Kirim ke Bugscanner</strong> di halaman httpx.
            </p>
          </form>
        </section>

        {/* HASIL */}
        <section className="card">
          <h2 className="card-title">Hasil</h2>
          <p className="card-subtitle">
            {loading
              ? "Sedang menjalankan Bugscanner..."
              : data
              ? `${data.results_count} bughost match (host file: ${data.host_file})`
              : "Belum ada hasil – jalankan Bugscanner terlebih dahulu."}
          </p>
          {data && (
            <>
              <div className="output-header">
                <span>Results ({data.results_count})</span>
                <div className="output-actions">
                  <CopyButton
                    text={data.results.join("\n")}
                    label="Copy hasil"
                  />
                </div>
              </div>
              <pre className="output">
                {data.results.map((line) => {
                  const lower = line.toLowerCase();
                  const isSuccess = lower.includes("success");
                  return (
                    <span
                      key={line}
                      style={{
                        color: isSuccess ? "#22c55e" : "#f97373",
                      }}
                    >
                      {line}
                      {"\n"}
                    </span>
                  );
                })}
              </pre>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
