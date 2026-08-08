import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { gsap } from "gsap";
import html2canvas from "html2canvas";
import QRCode from "qrcode";
import {
  ArrowDownToLine,
  ArrowRight,
  Check,
  ChevronDown,
  ImagePlus,
  Send,
  Sparkles,
} from "lucide-react";
import "./styles.css";
import "./template.css";

const defaultPhoto =
  "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=800&q=90";

function Palm({ className = "" }) {
  return <span className={`palm ${className}`}>♣</span>;
}

const BUILD_QUOTE = "Build something today your future self will thank you for.";

function hashSeed(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h << 5) - h + str.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

function generateHackerId(seed) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const base = seed && seed.trim() ? seed.trim().toLowerCase() : "hacker-goa-house-demo";
  let n = hashSeed(base) || 1;
  let code = "";
  for (let i = 0; i < 5; i++) {
    code += chars[n % chars.length];
    n = Math.floor(n / chars.length) + hashSeed(base + i);
  }
  return `HGH26-${code}`;
}

function CardArt({ mode, photo, data, qrCode }) {
  const isPfp = mode === "pfp";

  if (isPfp)
    return (
      <div className="export-art pfp-art">
        <div className="pfp-photo-layer">
          <img src={photo} crossOrigin="anonymous" alt="Builder" />
        </div>
        <img
          className="pfp-frame-layer"
          src="/assets/pfp-frame-template.png"
          alt="Hacker Goa House frame"
        />
      </div>
    );

  const hackerId = generateHackerId(data.name);

  return (
    <div className="export-art official-id-art">
      <div className="official-photo-layer">
        <img src={photo} crossOrigin="anonymous" alt="Builder" />
      </div>
      <img
        className="official-template-layer"
        src="/assets/id-card-template.png"
        alt="Hacker Goa House Builder ID"
      />
      <div className="official-role-pill">{data.role || "BUILDER"}</div>
      <div className="official-name">{data.name || "YOUR NAME"}</div>
      <div className="official-skill">
        {data.skill || "Full Stack Developer"}
      </div>
      <div className="official-qr-block">
        {qrCode && <img className="official-qr-code" src={qrCode} alt="QR code linking to hhgoa.com" />}
        <p className="official-col-heading official-qr-heading">CONNECT<br />WITH US</p>
      </div>
      <div className="official-hackerid-block">
        <p className="official-col-heading">HACKER ID</p>
        <p className="official-hackerid-value">{hackerId}</p>
        <p className="official-hackerid-sub">hhgoa.com/id</p>
      </div>
    </div>
  );
}

function App() {
  const [screen, setScreen] = useState("home");
  const [mode, setMode] = useState("id");
  const [photo, setPhoto] = useState(defaultPhoto);
  const [data, setData] = useState({
    name: "",
    role: "BUILDER",
    skill: "",
  });
  const [generated, setGenerated] = useState(false);
  const [qrCode, setQrCode] = useState(null);
  const page = useRef(null),
    result = useRef(null),
    fileRef = useRef(null);

  useEffect(() => {
    QRCode.toDataURL("https://hhgoa.com/", {
      margin: 0,
      width: 240,
      color: { dark: "#0b3a26ff", light: "#00000000" },
    })
      .then(setQrCode)
      .catch(() => setQrCode(null));
  }, []);

  useEffect(() => {
    gsap.fromTo(
      ".hero-copy > *, .hero-art",
      { y: 34, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.85, stagger: 0.12, ease: "power3.out" },
    );
  }, []);
  useEffect(() => {
    if (screen === "studio")
      gsap.fromTo(
        ".studio-panel",
        { y: 36, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" },
      );
  }, [screen]);
  useEffect(() => {
    if (generated) {
      gsap.fromTo(
        result.current,
        { scale: 0.86, opacity: 0, rotate: -2 },
        {
          scale: 1,
          opacity: 1,
          rotate: 0,
          duration: 0.7,
          ease: "back.out(1.4)",
        },
      );
      result.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [generated]);

  const chooseMode = (next) => {
    setMode(next);
    setGenerated(false);
    gsap.to(".mode-choice", { scale: 1, duration: 0.15 });
  };
  const handleUpload = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      setPhoto(URL.createObjectURL(file));
      setGenerated(false);
    }
  };
  const update = (key, value) => setData((prev) => ({ ...prev, [key]: value }));
  const generate = () => {
    setGenerated(true);
  };
  const download = async () => {
    const artwork = result.current.querySelector(".export-art");
    await document.fonts.ready;
    for (const image of artwork.querySelectorAll("img")) await image.decode?.();
    const scale = Math.max(4, 2160 / artwork.getBoundingClientRect().width);
    const canvas = await html2canvas(artwork, {
      scale,
      useCORS: true,
      backgroundColor: null,
      imageTimeout: 0,
    });
    const link = document.createElement("a");
    link.download = `hacker-goa-${mode}-${(data.name || "builder").replace(/\s+/g, "-").toLowerCase()}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };
  const share = () => {
    const text = `I just made my Hacker Goa House ${mode === "id" ? "Builder ID" : "Frame"}! 🌴✨ #FrameInGoa #HackerGoaHouse`;
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  if (screen === "home")
    return (
      <main ref={page} className="site-shell">
        <nav>
          <a className="logo" href="#top">
            2:47<span>PM</span>
            <small>STUDIO</small>
          </a>
          <div className="nav-links">
            <a href="#about">THE BRIEF</a>
            <a href="#numbers">THE VIBE</a>
            <button className="apply-small" onClick={() => setScreen("studio")}>
              CREATE <ArrowRight size={15} />
            </button>
          </div>
        </nav>
        <section id="top" className="hero">
          <div className="hero-copy">
            <p className="eyebrow">GOA, INDIA · 28—31 OCT 2026</p>
            <h1>
              HACKER <span>गोवा</span> HOUSE
            </h1>
            <p className="hero-text">
              A creative corner for builders who make the internet feel a little
              more alive.
            </p>
            <button className="hot-btn" onClick={() => setScreen("studio")}>
              MAKE YOUR MARK <ArrowRight size={18} />
            </button>
          </div>
          <div className="hero-art hero-video-wrap">
            <video
              className="hero-video"
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
              aria-label="Hacker Goa House event video"
            >
              <source src="/assets/hhg-goa.mp4" type="video/mp4" />
            </video>
          </div>
        </section>
        <section id="about" className="brief-section">
          <div className="sticker">
            TASK #1
            <br />
            <b>
              MAKE IT
              <br />
              YOURS
            </b>
          </div>
          <div>
            <p className="eyebrow pink">THE BUILDER GENERATOR</p>
            <h2>
              Your Goa identity,
              <br />
              <i>in one click.</i>
            </h2>
            <p>
              Upload a photo, add your creative DNA, and receive a share-ready
              Builder ID or profile frame made for the Hacker Goa House
              community.
            </p>
            <button className="outline-btn" onClick={() => setScreen("studio")}>
              OPEN GENERATOR <ArrowRight size={17} />
            </button>
          </div>
          <div className="mini-card">
            <img
              src="/assets/Hacker_Goa_Builder_ID_Card.png"
              alt="Hacker Goa House Builder ID example"
            />
          </div>
        </section>
        <section id="numbers" className="numbers">
          <p className="eyebrow">THE ENERGY IS REAL</p>
          <div>
            <b>
              6800<small>+</small>
            </b>
            <span>REGISTRATIONS</span>
            <b className="pink-text">
              390<small>+</small>
            </b>
            <span>HACKERS</span>
            <b>
              100<small>+</small>
            </b>
            <span>PROJECTS</span>
          </div>
        </section>
        <footer>
          <span>HACKER GOA HOUSE</span>
          <span>BUILD · BELONG · BECOME</span>
          <button onClick={() => setScreen("studio")}>
            CREATE YOURS <ArrowRight size={15} />
          </button>
        </footer>
      </main>
    );

  return (
    <main className="studio-shell">
      <header className="studio-nav">
        <button className="back" onClick={() => setScreen("home")}>
          <ArrowRight size={17} /> BACK TO HOUSE
        </button>
        <div className="logo">
          2:47<span>PM</span>
          <small>STUDIO</small>
        </div>
        <span className="date">GOA · 2026</span>
      </header>
      <section className="studio-hero">
        <p className="eyebrow">HACKER GOA HOUSE · BUILDER STUDIO</p>
        <h1>
          MAKE YOUR
          <br />
          <i>MARK.</i>
        </h1>
        <p>Turn one photo into your official Goa House calling card.</p>
      </section>
      <section className="studio-panel">
        <div className="steps">
          <span className="active">
            01
            <br />
            <b>CHOOSE</b>
          </span>
          <i />
          <span className="active">
            02
            <br />
            <b>PERSONALISE</b>
          </span>
          <i />
          <span className={generated ? "active" : ""}>
            03
            <br />
            <b>SHARE</b>
          </span>
        </div>
        <div className="studio-grid">
          <div className="form-side">
            <div className="mode-switch">
              <button
                className={`mode-choice ${mode === "id" ? "selected" : ""}`}
                onClick={() => chooseMode("id")}
              >
                <span>01</span>
                <b>
                  MAKE AN
                  <br />
                  ID CARD
                </b>
                <small>Full builder profile</small>
              </button>
              <button
                className={`mode-choice ${mode === "pfp" ? "selected" : ""}`}
                onClick={() => chooseMode("pfp")}
              >
                <span>02</span>
                <b>
                  MAKE A<br />
                  PFP FRAME
                </b>
                <small>Social-ready avatar</small>
              </button>
            </div>
            <div className="upload-row">
              <button
                className="upload"
                onClick={() => fileRef.current.click()}
              >
                {photo === defaultPhoto ? <ImagePlus /> : <Check />}
                <span>
                  {photo === defaultPhoto
                    ? "UPLOAD YOUR PHOTO"
                    : "PHOTO READY — CHANGE IT"}
                </span>
                <small>JPG, PNG · max 10MB</small>
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={handleUpload}
              />
            </div>
            {mode === "id" && (
              <div className="fields">
                <label>
                  YOUR NAME
                  <input
                    placeholder="e.g. Arnav Tiwari"
                    value={data.name}
                    onChange={(e) => update("name", e.target.value)}
                  />
                </label>
                <label>
                  YOUR ROLE
                  <select
                    value={data.role}
                    onChange={(e) => update("role", e.target.value)}
                  >
                    <option>BUILDER</option>
                    <option>HACKER</option>
                    <option>CREATOR</option>
                    <option>FOUNDER</option>
                  </select>
                  <ChevronDown size={15} />
                </label>
                <label>
                  YOUR SUPERPOWER
                  <input
                    placeholder="e.g. Full Stack Developer"
                    value={data.skill}
                    onChange={(e) => update("skill", e.target.value)}
                  />
                </label>
              </div>
            )}
            <button className="generate" onClick={generate}>
              <Sparkles size={18} /> GENERATE MY{" "}
              {mode === "id" ? "ID CARD" : "PFP FRAME"} <ArrowRight size={18} />
            </button>
          </div>
          <div className="preview-side">
            <p>
              LIVE PREVIEW <span>↳</span>
            </p>
            <div className="preview-stage">
              <CardArt mode={mode} photo={photo} data={data} qrCode={qrCode} />
            </div>
          </div>
        </div>
      </section>
      {generated && (
        <section className="result" ref={result}>
          <div>
            <p className="eyebrow">YOU'RE IN THE HOUSE</p>
            <h2>
              Looking <i>good,</i>
              <br />
              builder.
            </h2>
            <p>
              Your custom {mode === "id" ? "ID card" : "PFP frame"} is ready to
              take everywhere.
            </p>
            <div className="result-actions">
              <button className="download" onClick={download}>
                <ArrowDownToLine size={18} /> DOWNLOAD PNG
              </button>
              <button className="share" onClick={share}>
                <Send size={18} /> SHARE TO X
              </button>
            </div>
          </div>
          <div className="result-card">
            <CardArt mode={mode} photo={photo} data={data} qrCode={qrCode} />
          </div>
        </section>
      )}
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
