
import { useEffect, useRef, useState } from "react";
import "./App.css";

const API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

const MAX_SIZE = 600 * 1024 * 1024; // 600 MB

function App() {
  const fileInput = useRef(null);

  const [page, setPage] = useState("about");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [duration, setDuration] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function openUpload() {
    setPage("upload");
    setError("");
  }

  function openAbout() {
    setPage("about");
    setError("");
  }

  function handleFile(selectedFile) {
    setError("");
    setResult(null);

    if (!selectedFile) return;

    const allowedExtensions = [".mp4", ".mov", ".avi"];
    const extension = selectedFile.name
      .slice(selectedFile.name.lastIndexOf("."))
      .toLowerCase();

    if (!allowedExtensions.includes(extension)) {
      setError("Please select an MP4, MOV or AVI video.");
      return;
    }

    if (selectedFile.size === 0) {
      setError("The selected video is empty.");
      return;
    }

    if (selectedFile.size > MAX_SIZE) {
      setError("Video size must be less than or equal to 600 MB.");
      return;
    }

    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
    setDuration(0);
  }

  function handleInputChange(event) {
    handleFile(event.target.files?.[0]);
  }

  function handleDrop(event) {
    event.preventDefault();
    setDragging(false);
    handleFile(event.dataTransfer.files?.[0]);
  }

  function formatSize(bytes) {
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  }

  function formatDuration(seconds) {
    if (!seconds) return "Loading duration...";

    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);

    return `${mins}:${String(secs).padStart(2, "0")}`;
  }

  function removeVideo() {
    setFile(null);
    setPreview("");
    setDuration(0);
    setError("");
    setResult(null);

    if (fileInput.current) {
      fileInput.current.value = "";
    }
  }

  async function uploadVideo() {
    if (!file) {
      setError("Please select a video first.");
      return;
    }

    if (!duration) {
      setError("Please wait until the video preview is ready.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("duration", String(duration));

    try {
      const response = await fetch(`${API_URL}/api/videos/upload`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Video upload failed.");
      }

      setResult(data);
    } catch (err) {
      setError(
        err.message === "Failed to fetch"
          ? "Cannot connect to the backend. Make sure FastAPI is running."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app">

      {/* NAVIGATION */}
      <header className="navbar">
        <button className="logo" onClick={openAbout}>
          <span className="logo-icon">✿</span>
          <span>Ammavin<span className="logo-light"> Kaimanam</span></span>
        </button>

        <nav>
          {page === "about" ? (
            <button className="nav-button" onClick={openUpload}>
              Get started ↗
            </button>
          ) : (
            <button className="nav-button" onClick={openAbout}>
              ← Back to home
            </button>
          )}
        </nav>
      </header>

      {/* PAGE 1: ABOUT */}
      {page === "about" && (
        <main>
          <section className="hero">

            <div className="hero-content">
              <span className="eyebrow">
                <span className="eyebrow-dot"></span>
                STORIES THAT TASTE LIKE HOME
              </span>

              <h1>
                Some recipes
                <br />
                are best learned
                <br />
                <span>by heart.</span>
              </h1>

              <p className="hero-description">
                Preserve your grandmother's cooking, her little
                gestures and secret tips. Turn every special
                moment into a recipe worth remembering.
              </p>

              <button className="primary-button" onClick={openUpload}>
                Preserve a recipe <span>↗</span>
              </button>

              <div className="hero-note">
                <span>♥</span>
                Made for recipes passed down with love.
              </div>
            </div>

            <div className="hero-visual">
              <div className="image-frame">
                <img
                  src="/chettinad-kitchen.jpg"
                  alt="Traditional Chettinad home kitchen"
                />

                <div className="image-overlay">
                  <span className="overlay-icon">✿</span>
                  <div>
                    <strong>Every little detail matters.</strong>
                    <p>Every recipe has a story.</p>
                  </div>
                </div>
              </div>

              <div className="floating-note">
                <span>♡</span>
                A little love,
                <br />
                a little andaaz.
              </div>
            </div>

          </section>
        </main>
      )}

      {/* PAGE 2: VIDEO UPLOAD */}
      {page === "upload" && (
        <main>
          <section className="upload-section upload-page">

            <div className="upload-heading">
              <span className="section-label">
                YOUR STORY STARTS HERE
              </span>

              <h2>Let's save that recipe.</h2>

              <p>
                Upload a video of your grandmother preparing
                her favourite dish.
              </p>
            </div>

            <div className="upload-card">

              {!file && (
                <div
                  className={`drop-area ${dragging ? "dragging" : ""}`}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragging(true);
                  }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInput.current?.click()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      fileInput.current?.click();
                    }
                  }}
                >
                  <input
                    ref={fileInput}
                    type="file"
                    accept=".mp4,.mov,.avi,video/mp4,video/quicktime,video/x-msvideo"
                    onChange={handleInputChange}
                    hidden
                  />

                  <div className="upload-symbol">↑</div>

                  <h3>Drop your video here</h3>
                  <p>or click to browse your device</p>

                  <span className="file-limit">
                    MP4, MOV or AVI · Maximum 600 MB
                  </span>
                </div>
              )}

              {file && (
                <div className="preview-container">
                  <video
                    src={preview}
                    controls
                    className="video-preview"
                    onLoadedMetadata={(e) => {
                      setDuration(e.currentTarget.duration || 0);
                    }}
                  />

                  <div className="file-details">
                    <div className="file-icon">▶</div>

                    <div className="file-text">
                      <strong>{file.name}</strong>
                      <span>
                        {formatSize(file.size)} · {formatDuration(duration)}
                      </span>
                    </div>

                    <button
                      className="remove-button"
                      onClick={removeVideo}
                      type="button"
                    >
                      Remove
                    </button>
                  </div>

                  {!result && (
                    <button
                      className="upload-submit"
                      onClick={uploadVideo}
                      disabled={loading || !duration}
                    >
                      {loading ? "Uploading..." : "Upload my video"}
                      {!loading && <span>↗</span>}
                    </button>
                  )}
                </div>
              )}

              {error && (
                <div className="alert error-alert">
                  <span>!</span> {error}
                </div>
              )}

              {result && (
                <div className="alert success-alert">
                  <h3>✓ Your video has been uploaded!</h3>
                  <p>
                    Video ID: <strong>{result.video_id}</strong>
                  </p>

                  <button
                    className="copy-button"
                    onClick={() =>
                      navigator.clipboard.writeText(result.video_id)
                    }
                  >
                    Copy Video ID
                  </button>
                </div>
              )}

            </div>

            <button className="back-home" onClick={openAbout}>
              ← Back to home
            </button>

          </section>
        </main>
      )}

      {/* FOOTER */}
      <footer className="footer">
        <button className="logo" onClick={openAbout}>
          <span className="logo-icon">✿</span>
          <span>Ammavin<span className="logo-light"> Kaimanam</span></span>
        </button>

        <p>Because some recipes deserve to live forever. ♡</p>

        <span className="copyright">
          © 2026 Ammavin Kaimanam. Made with love.
        </span>
      </footer>

    </div>
  );
}

export default App;
