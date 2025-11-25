import { Link } from "react-router-dom";

export function HomePage() {
  return (
    <div className="page">
      <div className="page-header">
        <div className="page-header-main">
          <h1>Tools VPN Panel</h1>
          <p>
            Kumpulan tools untuk membantu recon & konfigurasi Xray Onering.
            Mulai dari enum subdomain, probing HTTP, sampai mencari bughost.
          </p>
        </div>
      </div>

      <div className="home-layout">
        {/* Panel alur kerja */}
        <section className="card home-intro">
          <h2 className="card-title">Alur kerja rekomendasi</h2>
          <p className="card-subtitle">
            Jalankan tools secara berurutan untuk mendapatkan hasil yang lebih
            maksimal.
          </p>
          <ol className="home-flow">
            <li>
              <strong>Subfinder</strong> — enum semua subdomain dari target
              domain.
            </li>
            <li>
              <strong>httpx</strong> — cek host yang aktif, status code, title,
              dan lain-lain.
            </li>
            <li>
              <strong>Bugscanner</strong> — uji host yang sudah terseleksi
              sebagai bughost untuk Xray Onering.
            </li>
          </ol>
          <p className="status-text">
            Tip: dari Subfinder kamu bisa langsung mengirim hasil ke{" "}
            <strong>httpx</strong>, lalu dari <strong>httpx</strong> ke{" "}
            <strong>Bugscanner</strong>.
          </p>
        </section>

        {/* Panel pilihan tools */}
        <section className="card home-tools-wrapper">
          <div className="home-tools-header">
            <h2 className="card-title">Pilih tools</h2>
            <p className="card-subtitle">
              Pilih tools yang ingin kamu jalankan. Semua tools saling
              terintegrasi.
            </p>
          </div>

          <div className="home-tools-grid">
            {/* Subfinder */}
            <div className="home-tool-card">
              <div className="home-tool-main">
                <div className="home-tool-header">
                  <span className="home-tool-icon">🔍</span>
                  <div>
                    <h3>Subfinder</h3>
                    <p className="home-tool-sub">
                      Passive subdomain enumeration
                      <br />
                      (ProjectDiscovery)
                    </p>
                  </div>
                </div>
                <p className="home-tool-desc">
                  Cari subdomain dari satu domain target menggunakan sumber
                  passive dari Subfinder.
                </p>
              </div>
              <Link to="/subfinder">
                <button type="button">Buka Subfinder</button>
              </Link>
            </div>

            {/* httpx */}
            <div className="home-tool-card">
              <div className="home-tool-main">
                <div className="home-tool-header">
                  <span className="home-tool-icon">🌐</span>
                  <div>
                    <h3>httpx</h3>
                    <p className="home-tool-sub">
                      HTTP probing untuk host/URL
                      <br />
                      (ProjectDiscovery)
                    </p>
                  </div>
                </div>
                <p className="home-tool-desc">
                  Cek status code, title, dan response penting lain dari daftar
                  host atau URL.
                </p>
              </div>
              <Link to="/httpx">
                <button type="button">Buka httpx</button>
              </Link>
            </div>

            {/* Bugscanner */}
            <div className="home-tool-card">
              <div className="home-tool-main">
                <div className="home-tool-header">
                  <span className="home-tool-icon">🐞</span>
                  <div>
                    <h3>Bugscanner</h3>
                    <p className="home-tool-sub">
                      Scan bughost untuk Xray
                      <br />
                      Onering di belakang Cloudflare
                    </p>
                  </div>
                </div>
                <p className="home-tool-desc">
                  Uji daftar host untuk menemukan bughost yang cocok digunakan
                  sebagai SNI/WS host Xray.
                </p>
              </div>
              <Link to="/bugscanner">
                <button type="button">Buka Bugscanner</button>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
