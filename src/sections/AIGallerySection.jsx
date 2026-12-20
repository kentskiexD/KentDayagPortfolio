import { useEffect, useMemo, useRef, useState } from "react";
import { aiSamples, getImages } from "../data/aiSamples";
import Lightbox from "../components/AIGallery/Lightbox";
import "../components/AIGallery/AIGallery.css";

const PER_PAGE = 10;
const COLUMNS = 5; // always 5 on desktop → 2 full rows of 5, zero empty slots

/* Detect desktop for train motion & row layout */
function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(true);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 860px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return isDesktop;
}

/* ---------- Interactive Card ---------- */
function TiltCard({ src, index, displayNumber, title, isDesktop, onOpen }) {
  const cardRef = useRef(null);

  const handleMove = (e) => {
    if (!isDesktop) return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;

    el.style.setProperty("--rx", `${y * -10}deg`);
    el.style.setProperty("--ry", `${x * 12}deg`);
    el.style.setProperty("--mx", `${(x + 0.5) * 100}%`);
    el.style.setProperty("--my", `${(y + 0.5) * 100}%`);
  };

  const handleLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  const row = Math.floor(index / COLUMNS);
  const col = index % COLUMNS;
  const direction = row % 2 === 0 ? "left" : "right";
  const waveIndex = row % 2 === 0 ? col : COLUMNS - 1 - col;
  const delay = isDesktop ? waveIndex * 120 : 0;

  return (
    <button
      ref={cardRef}
      className="ai-card"
      data-direction={isDesktop ? direction : "fade"}
      style={{ transitionDelay: `${delay}ms` }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onClick={onOpen}
      aria-label={`Open ${title} image ${displayNumber}`}
    >
      <span className="ai-card__inner">
        <img
          src={src}
          alt={`${title} sample ${displayNumber}`}
          loading="lazy"
          decoding="async"
        />
        <span className="ai-card__glow" />
        <span className="ai-card__overlay">
          <span className="ai-card__num">
            {String(displayNumber).padStart(2, "0")}
          </span>
          <span className="ai-card__view">VIEW</span>
        </span>
      </span>
    </button>
  );
}

export default function AIGallerySection() {
  const [activeId, setActiveId] = useState(aiSamples[0].id);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [page, setPage] = useState(1);
  const gridRef = useRef(null);
  const isDesktop = useIsDesktop();

  const activeCategory = aiSamples.find((c) => c.id === activeId);
  const allImages = useMemo(
    () => (activeCategory.ready ? getImages(activeCategory) : []),
    [activeCategory]
  );

  const totalPages = Math.max(1, Math.ceil(allImages.length / PER_PAGE));
  const currentPage = Math.min(page, totalPages);

  const pageImages = useMemo(() => {
    const start = (currentPage - 1) * PER_PAGE;
    return allImages.slice(start, start + PER_PAGE);
  }, [allImages, currentPage]);

  // Reveal on scroll
  useEffect(() => {
    if (!activeCategory.ready) return;
    const targets = gridRef.current?.querySelectorAll(
      isDesktop ? ".ai-row" : ".ai-card"
    );
    if (!targets) return;

    targets.forEach((el) => el.classList.remove("in-view"));

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
          } else {
            entry.target.classList.remove("in-view");
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [activeId, currentPage, activeCategory.ready, isDesktop]);

  const handleTabClick = (id) => {
    if (id === activeId) return;
    setLightboxIndex(null);
    setActiveId(id);
    setPage(1);
  };

  const handlePageChange = (newPage) => {
    if (newPage === currentPage) return;
    setLightboxIndex(null);
    setPage(newPage);
  };

  // Desktop: 2 rows of 5. Mobile: single continuous 2-col grid.
  const rows = useMemo(() => {
    if (!isDesktop) return [pageImages];
    const out = [];
    for (let i = 0; i < pageImages.length; i += COLUMNS) {
      out.push(pageImages.slice(i, i + COLUMNS));
    }
    return out;
  }, [pageImages, isDesktop]);

  return (
    <section id="ai-samples" className="ai-gallery-wrapper">
      <div className="ai-sparks" aria-hidden="true">
        {Array.from({ length: 18 }).map((_, i) => (
          <span key={i} className={`ai-spark ai-spark--${i + 1}`} />
        ))}
      </div>

      <div className="ai-section">
        <header className="ai-section__header">
          <span className="ai-eyebrow">Generative Visuals</span>
          <h2>AI Image Samples</h2>
          <p>Pick a category to explore what I can create for your brand.</p>
        </header>

        <div className="ai-tabs" role="tablist" aria-label="AI image categories">
          {aiSamples.map((cat) => (
            <button
              key={cat.id}
              role="tab"
              aria-selected={activeId === cat.id}
              className={`ai-tab ${activeId === cat.id ? "active" : ""}`}
              onClick={() => handleTabClick(cat.id)}
            >
              <span className="ai-tab__text">{cat.title}</span>
              <span className="ai-tab__count">
                {cat.ready ? cat.count : "soon"}
              </span>
              <span className="ai-tab__light" />
            </button>
          ))}
        </div>

        <div className="ai-category-info">
          <h3>{activeCategory.title}</h3>
          <p>{activeCategory.description}</p>
          <span className="ai-section__count">
            {activeCategory.ready
              ? `${allImages.length} samples`
              : "Coming soon"}
          </span>
        </div>

        {activeCategory.ready ? (
          <>
            <div
              className="ai-grid"
              ref={gridRef}
              key={`${activeId}-${currentPage}-${isDesktop ? "d" : "m"}`}
            >
              {isDesktop ? (
                rows.map((rowArr, rowIndex) => (
                  <div
                    key={rowIndex}
                    className="ai-row"
                    data-direction={rowIndex % 2 === 0 ? "left" : "right"}
                  >
                    {rowArr.map((src, colIndex) => {
                      const indexInPage = rowIndex * COLUMNS + colIndex;
                      const globalIndex =
                        (currentPage - 1) * PER_PAGE + indexInPage;
                      return (
                        <TiltCard
                          key={src}
                          src={src}
                          index={indexInPage}
                          displayNumber={globalIndex + 1}
                          title={activeCategory.title}
                          isDesktop={true}
                          onOpen={() => setLightboxIndex(globalIndex)}
                        />
                      );
                    })}
                  </div>
                ))
              ) : (
                <div className="ai-mobile-grid">
                  {pageImages.map((src, indexInPage) => {
                    const globalIndex =
                      (currentPage - 1) * PER_PAGE + indexInPage;
                    return (
                      <TiltCard
                        key={src}
                        src={src}
                        index={indexInPage}
                        displayNumber={globalIndex + 1}
                        title={activeCategory.title}
                        isDesktop={false}
                        onOpen={() => setLightboxIndex(globalIndex)}
                      />
                    );
                  })}
                </div>
              )}
            </div>

            {totalPages > 1 && (
              <div className="ai-pagination">
                <button
                  className="ai-page-btn ai-page-btn--nav"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  aria-label="Previous page"
                >
                  ‹
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (num) => (
                    <button
                      key={num}
                      className={`ai-page-btn ${
                        num === currentPage ? "active" : ""
                      }`}
                      onClick={() => handlePageChange(num)}
                      aria-current={num === currentPage ? "page" : undefined}
                    >
                      {num}
                    </button>
                  )
                )}

                <button
                  className="ai-page-btn ai-page-btn--nav"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  aria-label="Next page"
                >
                  ›
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="ai-placeholder">
            <div className="ai-placeholder__ring" />
            <div className="ai-placeholder__content">
              <span className="ai-placeholder__badge">Coming Soon</span>
              <h4>{activeCategory.title} Samples</h4>
              <p>
                This category is being prepared. Check out{" "}
                <strong>Modeling</strong> while you wait.
              </p>
            </div>
          </div>
        )}
      </div>

      {lightboxIndex !== null && (
        <Lightbox
          images={allImages}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={setLightboxIndex}
        />
      )}
    </section>
  );
}