"use client";

import {
  useState,
  useEffect,
  ChangeEvent,
  DragEvent,
} from "react";

type SectionType = "hero" | "text" | "image" | "video";

type Section = {
  id: number;
  type: SectionType;
  title: string;
  text: string;
  image?: string;
  video?: string;
};

export default function HomePage() {
  // Sections with autosave
  const [sections, setSections] = useState<Section[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const saved = window.localStorage.getItem("site-layout");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem("site-layout", JSON.stringify(sections));
  }, [sections]);

  // Selected section
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const selectedSection = sections.find((s) => s.id === selectedId) || null;

  // Drag & drop
  const [draggingId, setDraggingId] = useState<number | null>(null);

  // Theme
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const stored = window.localStorage.getItem("theme");
    if (stored === "light" || stored === "dark") {
      setTheme(stored);
      document.body.classList.toggle("light", stored === "light");
    }
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("theme", next);
    }
    document.body.classList.toggle("light", next === "light");
  };

  // Add new section
  const addSection = (type: SectionType) => {
    const baseText =
      type === "hero"
        ? "Hero section. Edit title and body text from the right panel."
        : type === "text"
        ? "Regular text block. Use this for paragraphs, descriptions, etc."
        : type === "image"
        ? "Image section. You can paste an image URL or upload from your device."
        : "Video section. Paste a video URL or upload a video file.";

    const newSection: Section = {
      id: Date.now(),
      type,
      title:
        type === "hero"
          ? "Welcome to my page"
          : type === "text"
          ? "Text section"
          : type === "image"
          ? "Image section"
          : "Video section",
      text: baseText,
      image:
        type === "image"
          ? "https://placehold.co/800x400?text=Your+Image"
          : undefined,
      video: undefined,
    };

    setSections((prev) => [...prev, newSection]);
    setSelectedId(newSection.id);
  };

  // Update section properties
  const updateSection = (key: keyof Section, value: string) => {
    if (!selectedSection) return;
    setSections((prev) =>
      prev.map((s) =>
        s.id === selectedSection.id ? { ...s, [key]: value } : s
      )
    );
  };

  // Delete section
  const deleteSection = (id: number) => {
    setSections((prev) => prev.filter((s) => s.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  // Export layout as JSON
  const exportJSON = () => {
    const data = JSON.stringify(sections, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "site-layout.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  // Import layout from JSON
  const importJSON = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result as string);
        if (Array.isArray(parsed)) {
          setSections(parsed);
          setSelectedId(parsed[0]?.id ?? null);
        } else {
          alert("Invalid JSON file.");
        }
      } catch {
        alert("Error reading JSON file.");
      }
    };
    reader.readAsText(file);
  };

  // Drag & drop handlers
  const handleDragStart = (id: number) => {
    setDraggingId(id);
  };

  const handleDragOver = (
    e: DragEvent<HTMLDivElement>,
    overId: number
  ) => {
    e.preventDefault();
    if (draggingId === null || draggingId === overId) return;

    setSections((prev) => {
      const fromIndex = prev.findIndex((s) => s.id === draggingId);
      const toIndex = prev.findIndex((s) => s.id === overId);
      if (fromIndex === -1 || toIndex === -1) return prev;

      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  };

  const handleDragEnd = () => {
    setDraggingId(null);
  };

  // Image file upload (for image section)
  const handleImageFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedSection) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      updateSection("image", dataUrl);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  // Video file upload (for video section)
  const handleVideoFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedSection) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      updateSection("video", dataUrl);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-left">
          <div>
            <h1>Mini Website Builder</h1>
            <p>
              Combine hero, text, image and video sections to build a simple
              landing page layout.
            </p>
          </div>
        </div>
        <div className="app-header-right">
          <button className="theme-btn" onClick={toggleTheme}>
            {theme === "dark" ? "☀️ Light mode" : "🌙 Dark mode"}
          </button>
          <span className="app-badge">Demo</span>
        </div>
      </header>

      <div className="builder">
        {/* Section library */}
        <aside className="sidebar">
          <h2 className="panel-title">Section Library</h2>
          <p className="panel-subtitle">
            Click to add sections to the page layout.
          </p>

          <button onClick={() => addSection("hero")}>Hero section</button>
          <button onClick={() => addSection("text")}>Text section</button>
          <button onClick={() => addSection("image")}>Image section</button>
          <button onClick={() => addSection("video")}>Video section</button>

          <hr />

          <h3 className="panel-title">Import / Export</h3>
          <button className="secondary-btn" onClick={exportJSON}>
            Export JSON
          </button>

          <label className="file-input-label">
            Import JSON
            <input
              type="file"
              accept="application/json"
              onChange={importJSON}
            />
          </label>
        </aside>

        {/* Preview / canvas */}
        <main className="canvas">
          <h2 className="panel-title">Page Preview</h2>
          <p className="panel-subtitle">
            Drag &amp; drop sections to re-order. Click a card to edit its
            content.
          </p>

          {sections.length === 0 && (
            <div className="empty-state">
              No sections yet. Use the library on the left to start building.
            </div>
          )}

          {sections.map((sec) => (
            <div
              key={sec.id}
              className={`section ${
                selectedId === sec.id ? "selected" : ""
              }`}
              onClick={() => setSelectedId(sec.id)}
              draggable
              onDragStart={() => handleDragStart(sec.id)}
              onDragOver={(e) => handleDragOver(e, sec.id)}
              onDragEnd={handleDragEnd}
            >
              <div className="section-header">
                <span className="section-type">
                  {sec.type.toUpperCase()}
                </span>
                <button
                  className="delete-chip"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteSection(sec.id);
                  }}
                >
                  Delete
                </button>
              </div>

              {sec.type === "hero" && (
                <div className="hero-preview">
                  <h1>{sec.title}</h1>
                  <p>{sec.text}</p>
                </div>
              )}

              {sec.type === "text" && (
                <div className="text-preview">
                  <h3>{sec.title}</h3>
                  <p>{sec.text}</p>
                </div>
              )}

              {sec.type === "image" && (
                <div className="image-preview">
                  <h3>{sec.title}</h3>
                  {sec.image && (
                    <img src={sec.image} alt={sec.title} />
                  )}
                  <p>{sec.text}</p>
                </div>
              )}

              {sec.type === "video" && (
                <div className="video-preview">
                  <h3>{sec.title}</h3>
                  {sec.video ? (
                    <video
                      src={sec.video}
                      controls
                      style={{
                        width: "100%",
                        borderRadius: "10px",
                        marginTop: "10px",
                      }}
                    />
                  ) : (
                    <p className="hint-text">
                      No video yet. Upload a file or paste a video URL in
                      the editor.
                    </p>
                  )}
                  <p>{sec.text}</p>
                </div>
              )}
            </div>
          ))}
        </main>

        {/* Properties editor */}
        <aside className="editor">
          <h2 className="panel-title">Section Properties</h2>

          {!selectedSection && (
            <p className="panel-subtitle">
              Select a section from the preview to start editing.
            </p>
          )}

          {selectedSection && (
            <div className="editor-form">
              <label>Title</label>
              <input
                value={selectedSection.title}
                onChange={(e) => updateSection("title", e.target.value)}
              />

              <label>Body text</label>
              <textarea
                value={selectedSection.text}
                onChange={(e) => updateSection("text", e.target.value)}
              />

              {selectedSection.type === "image" && (
                <>
                  <label>Image URL</label>
                  <input
                    value={selectedSection.image ?? ""}
                    onChange={(e) =>
                      updateSection("image", e.target.value)
                    }
                  />

                  <label>Upload image</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageFile}
                  />

                  <p className="hint-text">
                    You can either paste an image URL or upload from your
                    device.
                  </p>
                </>
              )}

              {selectedSection.type === "video" && (
                <>
                  <label>Video URL</label>
                  <input
                    value={selectedSection.video ?? ""}
                    onChange={(e) =>
                      updateSection("video", e.target.value)
                    }
                  />

                  <label>Upload video</label>
                  <input
                    type="file"
                    accept="video/*"
                    onChange={handleVideoFile}
                  />

                  <p className="hint-text">
                    You can upload a video file or paste a direct video URL.
                  </p>
                </>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}