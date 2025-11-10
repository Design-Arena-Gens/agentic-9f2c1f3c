"use client";

/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MdAudiotrack,
  MdCleaningServices,
  MdCloud,
  MdDownload,
  MdFilePresent,
  MdFolder,
  MdGridView,
  MdImage,
  MdInsertDriveFile,
  MdKeyboardVoice,
  MdOutlineDevices,
  MdOutlineSecurity,
  MdOutlineSettingsInputHdmi,
  MdOutlineShare,
  MdPerson,
  MdPlayArrow,
  MdViewDay,
  MdVideocam,
  MdWhatsapp,
} from "react-icons/md";
import { clsx } from "clsx";

type SpeechRecognitionEventLike = {
  results: ArrayLike<{ 0?: { transcript?: string } }>;
};

type SpeechRecognitionInstance = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
};

declare global {
  interface Window {
    webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    SpeechRecognition?: new () => SpeechRecognitionInstance;
  }
}

type FileType =
  | "image"
  | "video"
  | "audio"
  | "document"
  | "apk"
  | "archive"
  | "other";

type RiskLevel = "low" | "medium" | "high";

type FileItem = {
  id: string;
  name: string;
  extension: string;
  size: string;
  type: FileType;
  modified: string;
  location: string;
  device: string;
  preview: string;
  starred?: boolean;
  tags?: string[];
  aiSummary: string;
  riskLevel: RiskLevel;
  sharedWith?: string[];
};

type DeviceSnapshot = {
  id: string;
  device: string;
  battery: number;
  storageUsed: number;
  storageTotal: number;
  network: "Excellent" | "Good" | "Limited";
  action: string;
};

type SmartAction = {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  tone: "primary" | "warning" | "success";
  cta: string;
};

const fileTypeIcon: Record<FileType, React.ReactNode> = {
  image: <MdImage />,
  video: <MdVideocam />,
  audio: <MdAudiotrack />,
  document: <MdInsertDriveFile />,
  apk: <MdOutlineSettingsInputHdmi />,
  archive: <MdFilePresent />,
  other: <MdFolder />,
};

const navItems = [
  { id: "home", label: "Home", icon: <MdGridView /> },
  { id: "categories", label: "Categories", icon: <MdFolder /> },
  { id: "cleanup", label: "Clean-up", icon: <MdCleaningServices /> },
  { id: "share", label: "Share", icon: <MdOutlineShare /> },
  { id: "profile", label: "Profile", icon: <MdPerson /> },
] as const;

const sidebarShortcuts = [
  { id: "downloads", label: "Downloads", icon: <MdDownload /> },
  { id: "images", label: "Images", icon: <MdImage /> },
  { id: "videos", label: "Videos", icon: <MdVideocam /> },
  { id: "documents", label: "Documents", icon: <MdInsertDriveFile /> },
  { id: "apks", label: "APKs", icon: <MdOutlineSettingsInputHdmi /> },
  { id: "whatsapp", label: "WhatsApp", icon: <MdWhatsapp /> },
  { id: "audio", label: "Audio", icon: <MdAudiotrack /> },
] as const;

const smartActions: SmartAction[] = [
  {
    id: "cleanup-cache",
    title: "Free up 3.4 GB by clearing cached media",
    description:
      "AI spotted large temporary caches from social apps. Safe to remove without impact.",
    icon: <MdCleaningServices />,
    tone: "primary",
    cta: "Review Cache",
  },
  {
    id: "secure-share",
    title: "Secure sharing enabled for 5 sensitive files",
    description:
      "Biometric unlock and watermarking are active. We recommend rotating access keys weekly.",
    icon: <MdOutlineSecurity />,
    tone: "success",
    cta: "View Report",
  },
  {
    id: "duplicate-digest",
    title: "138 duplicate photos detected across devices",
    description:
      "Smart grouping found near-identical shots captured this month. Keep the best one with AI suggestions.",
    icon: <MdImage />,
    tone: "warning",
    cta: "Start Review",
  },
];

const deviceSnapshots: DeviceSnapshot[] = [
  {
    id: "pixel8",
    device: "Pixel 8 Pro",
    battery: 82,
    storageUsed: 94,
    storageTotal: 128,
    network: "Excellent",
    action: "Optimize Battery",
  },
  {
    id: "ipad",
    device: "iPad Air M2",
    battery: 64,
    storageUsed: 215,
    storageTotal: 512,
    network: "Good",
    action: "Sync Offline",
  },
  {
    id: "surface",
    device: "Surface Laptop Studio",
    battery: 48,
    storageUsed: 412,
    storageTotal: 1024,
    network: "Limited",
    action: "Boost Performance",
  },
];

const files: FileItem[] = [
  {
    id: "f1",
    name: "Company Roadmap 2025",
    extension: "pdf",
    size: "4.3 MB",
    type: "document",
    modified: "2 hours ago",
    location: "Drive > Strategy",
    device: "Surface Laptop Studio",
    preview:
      "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=600&q=80",
    aiSummary:
      "Summarized key OKRs and delivery milestones. AI extracted action points for leadership sync.",
    riskLevel: "low",
    sharedWith: ["Leadership", "Product"],
  },
  {
    id: "f2",
    name: "UX Moodboard",
    extension: "jpg",
    size: "12.7 MB",
    type: "image",
    modified: "Yesterday",
    location: "Creative Cloud > Exploration",
    device: "Pixel 8 Pro",
    preview:
      "https://images.unsplash.com/photo-1600585154340-0ef3c08dcdb6?auto=format&fit=crop&w=600&q=80",
    aiSummary:
      "Palette vectors extracted. Suggested matching typography and generated accessibility contrast report.",
    riskLevel: "medium",
    tags: ["Brand", "Concept"],
  },
  {
    id: "f3",
    name: "Quarterly Demo Reel",
    extension: "mp4",
    size: "2.1 GB",
    type: "video",
    modified: "4 days ago",
    location: "Drive > Media",
    device: "Surface Laptop Studio",
    preview:
      "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1200&q=80",
    aiSummary:
      "AI created captions, trimmed silent segments, and flagged logo placement in two scenes.",
    riskLevel: "low",
    sharedWith: ["Marketing Squad"],
  },
  {
    id: "f4",
    name: "Wellness Playlist",
    extension: "mp3",
    size: "178 MB",
    type: "audio",
    modified: "6 days ago",
    location: "Drive > Audio",
    device: "Pixel 8 Pro",
    preview:
      "https://images.unsplash.com/photo-1529158062015-cad636e69505?auto=format&fit=crop&w=600&q=80",
    aiSummary:
      "AI generated vibe tags and auto-balanced volume levels. Suggested sharing with Focus group.",
    riskLevel: "low",
  },
  {
    id: "f5",
    name: "Client Access Portal",
    extension: "apk",
    size: "92 MB",
    type: "apk",
    modified: "1 hour ago",
    location: "Builds > Beta",
    device: "Surface Laptop Studio",
    preview:
      "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=600&q=80",
    aiSummary:
      "Security scan found 2 outdated dependencies. AI enabled tamper detection and recommended publishing guardrails.",
    riskLevel: "high",
    sharedWith: ["QA", "Security"],
  },
  {
    id: "f6",
    name: "Sales Forecast",
    extension: "xlsx",
    size: "5.4 MB",
    type: "document",
    modified: "3 hours ago",
    location: "Drive > Finance",
    device: "Surface Laptop Studio",
    preview:
      "https://images.unsplash.com/photo-1454165205744-3b78555e5572?auto=format&fit=crop&w=600&q=80",
    aiSummary:
      "AI projected Q3 demand and highlighted top volatility drivers. Suggested scenario planning pack.",
    riskLevel: "medium",
    tags: ["Finance", "Forecast"],
  },
];

const cleanupSuggestions = [
  {
    id: "large-files",
    title: "Compress large videos",
    detail: "8 videos over 1 GB can free up 12.4 GB.",
    impact: 78,
  },
  {
    id: "unused-apps",
    title: "Unused APK installs",
    detail: "4 staging builds no longer accessed in 60 days.",
    impact: 44,
  },
  {
    id: "blurry-photos",
    title: "Blurry or duplicate photos",
    detail: "AI grouped 86 low-quality captures this month.",
    impact: 63,
  },
  {
    id: "downloads",
    title: "Old downloads",
    detail: "19 items untouched for 120+ days.",
    impact: 35,
  },
];

const securityRecommendations = [
  {
    id: "watermarking",
    title: "Dynamic watermarks active",
    detail:
      "SmartFiles watermarking is injected into external shares with high-risk scoring.",
    status: "Enabled",
  },
  {
    id: "geo-fencing",
    title: "Geo-fencing triggered twice today",
    detail:
      "Access attempts from untrusted regions blocked for sensitive documents.",
    status: "Blocked",
  },
  {
    id: "dark-web",
    title: "Dark web monitoring clean",
    detail: "No leaks detected across 12 monitored credentials & doc hashes.",
    status: "Clear",
  },
];

const storageBreakdown = [
  { id: "documents", label: "Documents", value: 26, tone: "primary" },
  { id: "images", label: "Images", value: 32, tone: "accent" },
  { id: "videos", label: "Videos", value: 18, tone: "warning" },
  { id: "audio", label: "Audio", value: 12, tone: "success" },
  { id: "system", label: "System", value: 7, tone: "neutral" },
  { id: "other", label: "Other", value: 5, tone: "neutral" },
] as const;

type ViewMode = "grid" | "list";

export default function Home() {
  const [activeMobileTab, setActiveMobileTab] =
    useState<(typeof navItems)[number]["id"]>("home");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [selectedFileId, setSelectedFileId] = useState<string | null>(
    files[0]?.id ?? null,
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [recentDrops, setRecentDrops] = useState<string[]>([]);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const SpeechRecognitionConstructor =
      window.SpeechRecognition ?? window.webkitSpeechRecognition;

    if (!SpeechRecognitionConstructor) return;

    const recognition = new SpeechRecognitionConstructor() as SpeechRecognitionInstance;
    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      const transcript = event.results[0]?.[0]?.transcript;
      if (transcript) {
        setSearchQuery(transcript);
      }
      setIsListening(false);
    };

    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);

    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
    };
  }, []);

  const filteredFiles = useMemo(() => {
    const query = searchQuery.toLowerCase();
    if (!query) return files;
    return files.filter(
      (file) =>
        file.name.toLowerCase().includes(query) ||
        file.extension.toLowerCase().includes(query) ||
        file.tags?.some((tag) => tag.toLowerCase().includes(query)) ||
        file.device.toLowerCase().includes(query),
    );
  }, [searchQuery]);

  const selectedFile = useMemo(
    () => filteredFiles.find((file) => file.id === selectedFileId) ?? null,
    [filteredFiles, selectedFileId],
  );

  useEffect(() => {
    if (!selectedFile && filteredFiles.length > 0) {
      setSelectedFileId(filteredFiles[0].id);
    }
  }, [filteredFiles, selectedFile]);

  const startVoiceSearch = useCallback(() => {
    if (!recognitionRef.current) {
      alert("Voice input unavailable on this device.");
      return;
    }
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }
    setIsListening(true);
    recognitionRef.current.start();
  }, [isListening]);

  const handleDrop = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const items = Array.from(event.dataTransfer.files ?? []).map(
      (file) => file.name,
    );
    setRecentDrops((prev) => [...items, ...prev].slice(0, 6));
  }, []);

  const handleDragOver = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  }, []);

  const renderFileCard = (file: FileItem) => (
    <motion.button
      key={file.id}
      layout
      onClick={() => setSelectedFileId(file.id)}
      className={clsx("file-card", selectedFileId === file.id && "file-card--active")}
      whileHover={{ y: -4 }}
    >
      <div className="file-card__preview">
        <img src={file.preview} alt={file.name} loading="lazy" />
        <span className={clsx("chip", `chip--${file.riskLevel}`)}>
          {file.riskLevel === "high"
            ? "High risk"
            : file.riskLevel === "medium"
            ? "Medium risk"
            : "Protected"}
        </span>
      </div>
      <div className="file-card__body">
        <div className="file-card__title">
          <span className="file-card__icon">{fileTypeIcon[file.type]}</span>
          <div>
            <p>{file.name}</p>
            <small>
              {file.extension.toUpperCase()} · {file.size}
            </small>
          </div>
        </div>
        <div className="file-card__meta">
          <span>{file.modified}</span>
          <span>{file.device}</span>
        </div>
        <p className="file-card__summary">{file.aiSummary}</p>
      </div>
    </motion.button>
  );

  const renderFileRow = (file: FileItem) => (
    <button
      key={file.id}
      onClick={() => setSelectedFileId(file.id)}
      className={clsx("file-row", selectedFileId === file.id && "file-row--active")}
    >
      <span className="file-row__cell file-row__cell--name">
        <span className="file-row__icon">{fileTypeIcon[file.type]}</span>
        {file.name}
      </span>
      <span className="file-row__cell">{file.extension.toUpperCase()}</span>
      <span className="file-row__cell">{file.size}</span>
      <span className="file-row__cell">{file.modified}</span>
      <span className="file-row__cell">{file.device}</span>
      <span className={clsx("chip", `chip--${file.riskLevel}`)}>
        {file.riskLevel === "high"
          ? "High risk"
          : file.riskLevel === "medium"
          ? "Medium"
          : "Protected"}
      </span>
    </button>
  );

  return (
    <div className="app-shell" onDragOver={handleDragOver} onDrop={handleDrop}>
      <section className="mobile-shell">
        <header className="mobile-header">
          <div>
            <h1>SmartFiles</h1>
            <p>Premium AI file manager, synced everywhere.</p>
          </div>
          <div className="avatar-stack">
            <span>AR</span>
          </div>
        </header>
        <div className="search-bar">
          <input
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search files, devices, people…"
          />
          <button
            type="button"
            className={clsx("voice-button", isListening && "voice-button--active")}
            onClick={startVoiceSearch}
            aria-pressed={isListening}
          >
            <MdKeyboardVoice />
          </button>
        </div>
        <div className="scroll-area">
          <AnimatePresence mode="wait">
            {activeMobileTab === "home" && (
              <motion.div
                className="mobile-section"
                key="mobile-home"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
              >
                <div className="storage-card">
                  <div>
                    <h2>Storage Intelligence</h2>
                    <p>58% of 2 TB used across 4 devices.</p>
                    <div className="storage-meter">
                      {storageBreakdown.map((segment) => (
                        <span
                          key={segment.id}
                          style={{ flex: segment.value }}
                          className={clsx("meter-segment", `meter-segment--${segment.tone}`)}
                        />
                      ))}
                    </div>
                    <ul className="storage-legend">
                      {storageBreakdown.map((segment) => (
                        <li key={segment.id}>
                          <span
                            className={clsx(
                              "legend-dot",
                              `legend-dot--${segment.tone}`,
                            )}
                          />
                          {segment.label} · {segment.value}%
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="storage-card__aside">
                    <MdCloud />
                  </div>
                </div>

                <div className="smart-actions">
                  {smartActions.map((action) => (
                    <article key={action.id} className={clsx("smart-card", `smart-card--${action.tone}`)}>
                      <div className="smart-card__icon">{action.icon}</div>
                      <div>
                        <h3>{action.title}</h3>
                        <p>{action.description}</p>
                      </div>
                      <button type="button">{action.cta}</button>
                    </article>
                  ))}
                </div>

                <div className="device-snapshots">
                  <header>
                    <h2>Device optimization</h2>
                    <button type="button">Run Audit</button>
                  </header>
                  <div className="device-snapshots__grid">
                    {deviceSnapshots.map((snapshot) => (
                      <div key={snapshot.id} className="device-card">
                        <div className="device-card__header">
                          <MdOutlineDevices />
                          <span>{snapshot.device}</span>
                        </div>
                        <div className="device-card__stats">
                          <span>Battery {snapshot.battery}%</span>
                          <span>
                            Storage {snapshot.storageUsed} / {snapshot.storageTotal} GB
                          </span>
                          <span>Network {snapshot.network}</span>
                        </div>
                        <button type="button">{snapshot.action}</button>
                      </div>
                    ))}
                  </div>
                </div>

                <section className="recent-drops">
                  <h2>Recent imports</h2>
                  {recentDrops.length === 0 ? (
                    <p>Drag files here to import. SmartFiles optimizes in real-time.</p>
                  ) : (
                    <ul>
                      {recentDrops.map((drop) => (
                        <li key={drop}>{drop}</li>
                      ))}
                    </ul>
                  )}
                </section>
              </motion.div>
            )}

            {activeMobileTab === "categories" && (
              <motion.div
                key="mobile-categories"
                className="mobile-section"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
              >
                <h2>Smart categories</h2>
                <div className="category-grid">
                  {sidebarShortcuts.map((shortcut) => (
                    <div key={shortcut.id} className="category-card">
                      <div className="category-icon">{shortcut.icon}</div>
                      <p>{shortcut.label}</p>
                      <small>AI tags & auto-clean rules active</small>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeMobileTab === "cleanup" && (
              <motion.div
                key="mobile-cleanup"
                className="mobile-section"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
              >
                <h2>Smart clean-up</h2>
                <ul className="cleanup-list">
                  {cleanupSuggestions.map((item) => (
                    <li key={item.id}>
                      <div>
                        <strong>{item.title}</strong>
                        <p>{item.detail}</p>
                      </div>
                      <div className="cleanup-impact">
                        <span>{item.impact}% impact</span>
                        <button type="button">Resolve</button>
                      </div>
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}

            {activeMobileTab === "share" && (
              <motion.div
                key="mobile-share"
                className="mobile-section"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
              >
                <h2>Secure sharing</h2>
                <div className="share-panel">
                  <p>
                    Zero-trust share links with biometric unlock and access expiry. Track live
                    engagement and revoke anytime.
                  </p>
                  <button type="button">Create Smart Link</button>
                  <div className="share-active">
                    <h3>Active shares</h3>
                    <ul>
                      {files
                        .filter((file) => file.sharedWith)
                        .map((file) => (
                          <li key={file.id}>
                            <div>
                              <strong>{file.name}</strong>
                              <small>{file.sharedWith?.join(", ")}</small>
                            </div>
                            <button type="button">Manage</button>
                          </li>
                        ))}
                    </ul>
                  </div>
                </div>
              </motion.div>
            )}

            {activeMobileTab === "profile" && (
              <motion.div
                key="mobile-profile"
                className="mobile-section"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
              >
                <div className="profile-card">
                  <h2>Workspace overview</h2>
                  <p>Enterprise plan · 24 collaborators · SSO enforced</p>
                  <ul>
                    <li>AI security mode: Adaptive Shield</li>
                    <li>Smart automation: 12 workflows active</li>
                    <li>Backup snapshots: 3 per day, last at 2:31 PM</li>
                  </ul>
                  <button type="button">Open Control Center</button>
                </div>
                <div className="security-highlights">
                  <h3>Security highlights</h3>
                  <ul>
                    {securityRecommendations.map((item) => (
                      <li key={item.id}>
                        <div>
                          <strong>{item.title}</strong>
                          <p>{item.detail}</p>
                        </div>
                        <span>{item.status}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <nav className="mobile-nav">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={clsx(activeMobileTab === item.id && "mobile-nav__active")}
              onClick={() => setActiveMobileTab(item.id)}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </section>

      <section className="desktop-shell">
        <aside className="sidebar">
          <div className="sidebar__brand">
            <MdCloud />
            <div>
              <strong>SmartFiles</strong>
              <span>Enterprise Vault</span>
            </div>
          </div>
          <div className="sidebar__section">
            <span>Shortcuts</span>
            <ul>
              {sidebarShortcuts.map((shortcut) => (
                <li key={shortcut.id}>
                  <button type="button">
                    <span>{shortcut.icon}</span>
                    {shortcut.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="sidebar__divider" />
          <div className="sidebar__section">
            <span>Automations</span>
            <ul className="automation-list">
              <li>
                <span />
                Nightly clean-up
              </li>
              <li>
                <span />
                Sensitive file alert
              </li>
              <li>
                <span />
                Visitor watermarking
              </li>
            </ul>
          </div>
          <div className="sidebar__footer">
            <div>
              <p>Zero-trust mode</p>
              <small>All external shares gated.</small>
            </div>
            <button type="button">Switch Mode</button>
          </div>
        </aside>

        <main className="workspace">
          <header className="workspace__header">
            <div>
              <h1>Unified Files</h1>
              <p>AI curated insights across Android, iOS, Windows, and Web.</p>
            </div>
            <div className="workspace__actions">
              <div className="search-bar search-bar--dense">
                <input
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search everything…"
                />
                <button type="button" onClick={startVoiceSearch}>
                  <MdKeyboardVoice />
                </button>
              </div>
              <div className="view-toggle">
                <button
                  type="button"
                  className={clsx(viewMode === "grid" && "view-toggle__active")}
                  onClick={() => setViewMode("grid")}
                >
                  <MdGridView />
                </button>
                <button
                  type="button"
                  className={clsx(viewMode === "list" && "view-toggle__active")}
                  onClick={() => setViewMode("list")}
                >
                  <MdViewDay />
                </button>
              </div>
              <button type="button" className="primary-btn">
                Upload
              </button>
            </div>
          </header>

          <div className="workspace__body">
            <AnimatePresence mode="wait">
              {viewMode === "grid" ? (
                <motion.div
                  key="grid"
                  className="file-grid"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                >
                  {filteredFiles.map((file) => renderFileCard(file))}
                </motion.div>
              ) : (
                <motion.div
                  key="list"
                  className="file-table"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                >
                  <div className="file-table__head">
                    <span>Name</span>
                    <span>Type</span>
                    <span>Size</span>
                    <span>Modified</span>
                    <span>Device</span>
                    <span>Status</span>
                  </div>
                  {filteredFiles.map((file) => renderFileRow(file))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>

        <aside className="insights">
          <div className="insights__header">
            <h2>AI insights</h2>
            <button type="button">Automate</button>
          </div>
          <div className="insights__card">
            <h3>Security radar</h3>
            <p>
              Adaptive AI identified 6 new external collaborators. Behavioral biometrics learning
              in progress.
            </p>
            <ul className="insights__stats">
              <li>
                <span>3</span>
                Suspicious handoffs
              </li>
              <li>
                <span>12</span>
                Policy exemptions
              </li>
              <li>
                <span>2</span>
                Quarantined items
              </li>
            </ul>
          </div>
          <div className="insights__card insights__card--secondary">
            <h3>Smart clean-up queue</h3>
            <ul className="cleanup-list cleanup-list--compact">
              {cleanupSuggestions.map((item) => (
                <li key={item.id}>
                  <div>
                    <strong>{item.title}</strong>
                    <p>{item.detail}</p>
                  </div>
                  <span>{item.impact}%</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="insights__card">
            <h3>Live previews</h3>
            <div className="preview-stack">
              {filteredFiles.slice(0, 3).map((file) => (
                <div key={file.id} className="preview-stack__item">
                  <img src={file.preview} alt={file.name} loading="lazy" />
                  <div>
                    <strong>{file.name}</strong>
                    <small>{file.modified}</small>
                  </div>
                </div>
              ))}
            </div>
          </div>
          {selectedFile && (
            <motion.div
              key={selectedFile.id}
              className="insights__card insights__card--detail"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <header>
                <div>
                  <h3>{selectedFile.name}</h3>
                  <p>
                    {selectedFile.extension.toUpperCase()} · {selectedFile.size}
                  </p>
                </div>
                <button type="button">Open</button>
              </header>
              <div className="detail-preview">
                <img src={selectedFile.preview} alt={selectedFile.name} />
                <button type="button">
                  <MdPlayArrow />
                  Quick view
                </button>
              </div>
              <dl className="detail-meta">
                <div>
                  <dt>Location</dt>
                  <dd>{selectedFile.location}</dd>
                </div>
                <div>
                  <dt>Device</dt>
                  <dd>{selectedFile.device}</dd>
                </div>
                <div>
                  <dt>Access</dt>
                  <dd>{selectedFile.sharedWith?.join(", ") ?? "Private"}</dd>
                </div>
                <div>
                  <dt>AI summary</dt>
                  <dd>{selectedFile.aiSummary}</dd>
                </div>
              </dl>
              <div className="detail-actions">
                <button type="button">Smart Share</button>
                <button type="button" className="ghost">
                  Protect
                </button>
              </div>
            </motion.div>
          )}
        </aside>
      </section>
    </div>
  );
}
