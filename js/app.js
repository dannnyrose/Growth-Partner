(function () {
  const content = window.SITE_CONTENT;
  if (!content) return;

  const statsGrid = document.getElementById("stats-grid");
  const workGrid = document.getElementById("work-grid");
  const lightbox = document.getElementById("reel-lightbox");
  const lightboxTitle = document.getElementById("reel-lightbox-title");
  const lightboxPlayer = document.getElementById("reel-lightbox-player");
  const lightboxFallback = document.getElementById("reel-lightbox-fallback");
  const lightboxInstagram = document.getElementById("reel-lightbox-instagram");
  let lastFocus = null;

  function offer() {
    return content.offer || {};
  }

  function applyOffer() {
    const current = offer();
    const compactHeader = window.matchMedia("(max-width: 719px)").matches;
    document.querySelectorAll(".js-offer").forEach(function (link) {
      if (link.classList.contains("js-offer-short") && current.ctaShort) {
        link.textContent = current.ctaShort;
      } else if (link.classList.contains("js-offer-header") && compactHeader && current.ctaHeaderShort) {
        link.textContent = current.ctaHeaderShort;
      } else if (current.cta) {
        link.textContent = current.cta;
      }
      if (current.mailto) link.setAttribute("href", current.mailto);
    });
    document.querySelectorAll(".js-offer-note").forEach(function (note) {
      if (current.reassurance) note.textContent = current.reassurance;
    });
  }

  function renderStats() {
    if (!statsGrid || !Array.isArray(content.stats)) return;

    content.stats.forEach(function (stat) {
      const card = document.createElement("article");
      card.className = "stat-card reveal";

      if (stat.value) {
        const value = document.createElement("strong");
        value.textContent = stat.value;
        card.appendChild(value);
      }

      const label = document.createElement("span");
      label.className = "stat-label";
      label.textContent = stat.label;
      card.appendChild(label);

      if (Array.isArray(stat.categories) && stat.categories.length) {
        const list = document.createElement("ul");
        list.className = "category-list";
        stat.categories.forEach(function (category) {
          const item = document.createElement("li");
          item.textContent = category;
          list.appendChild(item);
        });
        card.appendChild(list);
      }

      statsGrid.appendChild(card);
    });
  }

  function renderCases() {
    const grid = document.getElementById("case-grid");
    if (!grid || !Array.isArray(content.cases)) return;

    content.cases.forEach(function (item) {
      const card = document.createElement("article");
      card.className = "case-card reveal";

      const title = document.createElement("h3");
      title.textContent = item.title || "";
      card.appendChild(title);

      const list = document.createElement("dl");
      [
        ["Problem", item.problem],
        ["What I did", item.action],
        ["Result", item.result],
      ].forEach(function (pair) {
        if (!pair[1]) return;
        const term = document.createElement("dt");
        term.textContent = pair[0];
        const detail = document.createElement("dd");
        detail.textContent = pair[1];
        list.append(term, detail);
      });

      card.appendChild(list);
      grid.appendChild(card);
    });
  }

  function renderTestimonials() {
    const section = document.getElementById("testimonials");
    const grid = document.getElementById("testimonial-grid");
    if (!section || !grid) return;

    const items = Array.isArray(content.testimonials)
      ? content.testimonials.filter(function (item) {
          return item && item.name && item.quote;
        })
      : [];

    grid.innerHTML = "";
    if (!items.length) {
      section.hidden = true;
      return;
    }

    items.forEach(function (item) {
      const card = document.createElement("article");
      card.className = "testimonial-card reveal";

      const quote = document.createElement("blockquote");
      quote.textContent = item.quote;
      card.appendChild(quote);

      const meta = document.createElement("div");
      meta.className = "testimonial-meta";

      if (item.photo) {
        const photo = document.createElement("img");
        photo.src = item.photo;
        photo.alt = "";
        meta.appendChild(photo);
      }

      const text = document.createElement("div");
      const name = document.createElement("strong");
      name.textContent = item.name;
      text.appendChild(name);
      if (item.role) {
        const role = document.createElement("span");
        role.textContent = item.role;
        text.appendChild(role);
      }
      meta.appendChild(text);
      card.appendChild(meta);
      grid.appendChild(card);
    });

    section.hidden = false;
  }

  function permalinkFrom(item) {
    return (item && item.permalink ? String(item.permalink) : "").split("?")[0];
  }

  function isSafePermalink(url) {
    return /^https:\/\/www\.instagram\.com\/(reel|p)\/[A-Za-z0-9_-]+\/?$/.test(url);
  }

  function isSafeAsset(url) {
    return /^\/assets\/[A-Za-z0-9._/-]+$/.test(url);
  }

  function hostedSrc(item) {
    return item && item.src ? String(item.src) : "";
  }

  function embedUrlFrom(permalink) {
    return permalink.replace(/\/?$/, "/") + "embed/";
  }

  function createCleanPlayer(permalink) {
    const player = document.createElement("div");
    player.className = "clean-player";

    const iframe = document.createElement("iframe");
    iframe.className = "clean-player-iframe";
    iframe.src = embedUrlFrom(permalink);
    iframe.title = "Video";
    iframe.setAttribute("allow", "autoplay; clipboard-write; encrypted-media; picture-in-picture");
    iframe.setAttribute("allowfullscreen", "");
    iframe.loading = "eager";
    player.appendChild(iframe);
    return player;
  }

  function createNativePlayer(item) {
    const player = document.createElement("div");
    player.className = "clean-player clean-player-native";

    const video = document.createElement("video");
    video.className = "clean-player-video";
    video.src = item.src;
    if (item.poster && isSafeAsset(item.poster)) video.poster = item.poster;
    video.controls = true;
    video.playsInline = true;
    video.setAttribute("playsinline", "");
    video.setAttribute("preload", "metadata");
    video.setAttribute("controlslist", "nodownload");
    player.appendChild(video);
    return player;
  }

  function renderHeroReel() {
    const card = document.getElementById("hero-reel");
    const player = document.getElementById("hero-player");
    const reel = content.heroReel;
    if (!card) return;
    if (!reel || !reel.permalink || !isSafePermalink(permalinkFrom(reel))) {
      card.hidden = true;
      return;
    }

    const permalink = permalinkFrom(reel);
    card.dataset.permalink = permalink;
    if (player) {
      player.innerHTML = "";
      player.appendChild(createCleanPlayer(permalink));
    }

    const fallbackLink = document.getElementById("hero-fallback-link");
    if (fallbackLink) fallbackLink.href = permalink;
  }

  function videosFromContent() {
    if (Array.isArray(content.videos) && content.videos.length) {
      return content.videos;
    }
    if (Array.isArray(content.featuredGroups) && content.featuredGroups.length) {
      return content.featuredGroups.reduce(function (list, group) {
        return list.concat(group.items || []);
      }, []);
    }
    if (Array.isArray(content.featured) && content.featured.length) {
      return content.featured;
    }
    return [];
  }

  function createThumb(item, index) {
    const src = hostedSrc(item);
    const permalink = permalinkFrom(item);
    const hosted = Boolean(src && isSafeAsset(src));
    if (!hosted && (!permalink || !isSafePermalink(permalink))) return null;

    const label = item.label || "Reel " + String(index + 1).padStart(2, "0");
    const link = document.createElement("a");
    link.className = "work-thumb reveal";
    link.href = hosted ? src : permalink;
    if (!hosted) {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
    link.dataset.label = label;
    if (hosted) link.dataset.src = src;
    else link.dataset.permalink = permalink;
    link.setAttribute("aria-label", "Play " + label);

    const frame = document.createElement("span");
    frame.className = "work-thumb-frame";

    if (item.poster && isSafeAsset(item.poster)) {
      const poster = document.createElement("img");
      poster.className = "work-thumb-poster";
      poster.src = item.poster;
      poster.alt = "";
      frame.appendChild(poster);
    }

    const play = document.createElement("span");
    play.className = "work-thumb-play";
    play.setAttribute("aria-hidden", "true");
    frame.appendChild(play);

    link.append(frame);
    link.addEventListener("click", function (event) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (!hosted && item.ageRestricted && permalink) {
        return;
      }
      event.preventDefault();
      openLightbox(item, label, link);
    });
    return link;
  }

  function renderWork() {
    const videos = videosFromContent();
    if (!workGrid || !videos.length) return;

    workGrid.innerHTML = "";
    videos.forEach(function (item, index) {
      const thumb = createThumb(item, index);
      if (thumb) workGrid.appendChild(thumb);
    });
  }

  function lightboxIsOpen() {
    return Boolean(lightbox && !lightbox.hidden);
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.classList.remove("lightbox-open");
    if (lightboxPlayer) {
      const playing = lightboxPlayer.querySelector("video");
      if (playing) playing.pause();
      lightboxPlayer.innerHTML = "";
    }
    if (lightboxFallback) lightboxFallback.hidden = true;
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
    lastFocus = null;
  }

  function showLightboxFallback() {
    if (lightboxFallback) lightboxFallback.hidden = false;
  }

  function openLightbox(item, label, trigger) {
    const src = hostedSrc(item);
    const permalink = permalinkFrom(item);
    const hosted = Boolean(src && isSafeAsset(src));
    if (!lightbox || !lightboxPlayer || (!hosted && !isSafePermalink(permalink))) {
      if (permalink) window.open(permalink, "_blank", "noopener,noreferrer");
      return;
    }

    lastFocus = trigger || document.activeElement;
    lightbox.hidden = false;
    document.body.classList.add("lightbox-open");
    if (lightboxTitle) lightboxTitle.textContent = label || "Video";
    if (lightboxInstagram) {
      lightboxInstagram.href = hosted ? src : permalink;
      lightboxInstagram.hidden = hosted;
      lightboxInstagram.textContent = hosted ? "Open video" : "Watch on Instagram";
    }
    if (lightboxFallback) lightboxFallback.hidden = true;
    lightboxPlayer.innerHTML = "";

    if (hosted) {
      const player = createNativePlayer(item);
      lightboxPlayer.appendChild(player);
      const video = player.querySelector("video");
      if (video) {
        video.play().catch(function () {});
      }
    } else {
      lightboxPlayer.appendChild(createCleanPlayer(permalink));
      const iframe = lightboxPlayer.querySelector("iframe");
      if (iframe) {
        iframe.addEventListener("error", function () {
          showLightboxFallback();
          if (lightboxInstagram) lightboxInstagram.hidden = false;
        });
      }
    }

    const closeButton = lightbox.querySelector(".reel-lightbox-close");
    if (closeButton) closeButton.focus();
  }

  function setupLightbox() {
    if (!lightbox) return;

    lightbox.querySelectorAll("[data-close-lightbox]").forEach(function (node) {
      node.addEventListener("click", closeLightbox);
    });

    document.addEventListener("keydown", function (event) {
      if (!lightboxIsOpen()) return;
      if (event.key === "Escape") {
        event.preventDefault();
        closeLightbox();
      }
    });
  }

  function setupReveal() {
    const nodes = document.querySelectorAll(
      ".reveal, .about, .work, .cases, .services, .testimonials, .contact"
    );
    if (!("IntersectionObserver" in window)) {
      nodes.forEach(function (node) {
        node.classList.add("is-visible");
      });
      return;
    }

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("reveal", "is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: "0px 0px -8% 0px" }
    );

    nodes.forEach(function (node) {
      node.classList.add("reveal");
      observer.observe(node);
    });
  }

  function setupMobileCta() {
    const cta = document.querySelector(".mobile-cta");
    const heroCta = document.getElementById("hero-cta");
    if (!cta || !heroCta) return;

    const contact = document.getElementById("contact");
    const sync = function () {
      const rect = heroCta.getBoundingClientRect();
      const heroCtaGone = rect.bottom < 8;
      const contactRect = contact ? contact.getBoundingClientRect() : null;
      const contactOnScreen = Boolean(
        contactRect && contactRect.top < window.innerHeight - 140 && contactRect.bottom > 80
      );
      cta.classList.toggle("is-visible", heroCtaGone && !contactOnScreen);
    };

    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
  }

  applyOffer();
  window.addEventListener("resize", applyOffer);
  renderStats();
  renderHeroReel();
  renderWork();
  renderCases();
  renderTestimonials();
  setupLightbox();
  setupReveal();
  setupMobileCta();
})();
