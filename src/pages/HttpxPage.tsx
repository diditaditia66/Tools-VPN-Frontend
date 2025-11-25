import { useEffect, useState, type FormEvent } from "react";
import { API_BASE } from "../config";
import { CopyButton } from "../components/CopyButton";
import { useNavigate } from "react-router-dom";

type HttpxResponse = {
  input_count: number;
  results_count: number;
  results: string[];
};

export function HttpxPage() {
  const [hostsText, setHostsText] = useState("");
  const [data, setData] = useState<HttpxResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // status filter (misal: "200,301")
  const [statusFilterText, setStatusFilterText] = useState("200,301");

  const navigate = useNavigate();

  // Saat pertama kali load, coba ambil dari Subfinder.
  // Kalau tidak ada, isi dengan contoh default.
  useEffect(() => {
    const fromSubfinder = localStorage.getItem(
      "httpx_hosts_from_subfinder"
    );
    if (fromSubfinder) {
      setHostsText(fromSubfinder);
    } else {
      setHostsText(
        "https://tiktok.com\nhttps://affiliate.tiktok.com"
      );
    }
  }, []);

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

  function parseStatusFilter(): number[] {
    return statusFilterText
      .split(/[,\s]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s) => Number.parseInt(s, 10))
      .filter((n) => !Number.isNaN(n));
  }

  function handleSendToBugscanner() {
    if (!data) return;

    const codes = parseStatusFilter();
    if (!codes.length) {
      setError(
        "Status filter tidak valid. Contoh: 200,301 atau 200 301"
      );
      return;
    }

    const lines = data.results;
    const hostsForBug: string[] = [];

    for (const line of lines) {
      // contoh: "https://tiktok.com [301] [0]"
      const match = line.match(/^(\S+)\s+\[(\d{3})\]/);
      if (!match) continue;

      const urlStr = match[1];
      const statusCode = Number.parseInt(match[2], 10);
      if (!codes.includes(statusCode)) continue;

      let hostname = urlStr;
      try {
        const u = new URL(urlStr);
        hostname = u.hostname;
      } catch {
        // kalau bukan URL valid, pakai string apa adanya
      }

      if (!hostsForBug.includes(hostname)) {
        hostsForBug.push(hostname);
      }
    }

    if (!hostsForBug.length) {
      setError(
        `Tidak ada host dengan status code ${codes.join(", ")}.`
      );
      return;
    }

    // simpan ke localStorage untuk Bugscanner
    localStorage.setItem(
      "bugscanner_domains_from_httpx",
      hostsForBug.join("\n")
    );

    navigate("/bugscanner");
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
        {/* INPUT */}
        <section className="card">
          <h2 className="card-title">Input</h2>
          <p className="card-subtitle">
            Masukkan daftar host/URL, satu per baris. Contoh: output
            subfinder.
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

            <label>
              Status code untuk dikirim ke Bugscanner (pisahkan dengan
              koma / spasi)
              <input
                value={statusFilterText}
                onChange={(e) => setStatusFilterText(e.target.value)}
                placeholder="200,301"
              />
            </label>

            <button type="submit" disabled={loading}>
              {loading ? "Running..." : "Run httpx"}
            </button>
            {error && <div className="error">Error: {error}</div>}
            {loading && (
              <p className="status-text">Sedang menjalankan httpx...</p>
            )}
            <p className="status-text">
              Tip: atur status code (mis. 200,301), lalu klik{" "}
              <strong>Kirim ke Bugscanner</strong> untuk cek bughost.
            </p>
          </form>
        </section>

        {/* HASIL */}
        <section className="card">
          <h2 className="card-title">Hasil</h2>
          <p className="card-subtitle">
            {loading
              ? "Sedang menjalankan httpx..."
              : data
              ? `${data.results_count} respon dari ${data.input_count} input`
              : "Belum ada hasil – jalankan httpx terlebih dahulu."}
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
                  <button
                    type="button"
                    onClick={handleSendToBugscanner}
                    disabled={data.results_count === 0}
                  >
                    Kirim ke Bugscanner
                  </button>
                </div>
              </div>
              <pre className="output">
                {data.results.map((line) => {
                  const match = line.match(/^(\S+)\s+\[(\d{3})\](.*)$/);
                  if (!match) {
                    return (
                      <span key={line}>
                        {line}
                        {"\n"}
                      </span>
                    );
                  }
                  const [, url, code, restRaw] = match;
                  const rest = restRaw.trim();
                  const codeNum = Number.parseInt(code, 10);
                  const isOk = codeNum >= 200 && codeNum < 400;

                  return (
                    <span key={line}>
                      {url}{" "}
                      <span
                        style={{
                          color: isOk ? "#22c55e" : "#f97316",
                          fontWeight: 600,
                        }}
                      >
                        [{code}]
                      </span>{" "}
                      {rest}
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
