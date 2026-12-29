(function () {
  const content = window.SITE_CONTENT;
  if (!content) return;

  const statsGrid = document.getElementById("stats-grid");
  const workFilters = document.getElementById("work-filters");
  const workGroups = document.getElementById("work-groups");
  const lightbox = document.getElementById("reel-lightbox");
  const lightboxTitle = document.getElementById("reel-lightbox-title");
  const lightboxPlayer = document.getElementById("reel-lightbox-player");
  const lightboxFallback = document.getElementById("reel-lightbox-fallback");
  const lightboxInstagram = document.getElementById("reel-lightbox-instagram");
  let activeFilter = "all";
  let embedScriptRequested = false;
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

  function embedUrlFrom(permalink) {
    return permalink.replace(/\/?$/, "/") + "embed/";
  }

  function createEmbed(permalink, captioned) {
    const slot = document.createElement("div");
    slot.className = "embed-slot";

    const quote = document.createElement("blockquote");
    quote.className = "instagram-media";
    quote.setAttribute("data-instgrm-permalink", permalink);
    quote.setAttribute("data-instgrm-version", "14");
    if (captioned) quote.setAttribute("data-instgrm-captioned", "");

    const link = document.createElement("a");
    link.href = permalink;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "View this reel on Instagram";

    quote.appendChild(link);
    slot.appendChild(quote);
    return slot;
  }

  function showFallback(card) {
    const embed = card.querySelector(".embed-slot");
    const fallback = card.querySelector(".fallback-card");
    if (embed) {
      embed.hidden = false;
      embed.classList.add("is-waiting");
    }
    if (fallback) fallback.hidden = false;
    card.dataset.embedState = "fallback";
  }

  function showEmbed(card) {
    const embed = card.querySelector(".embed-slot");
    const fallback = card.querySelector(".fallback-card");
    if (embed) {
      embed.hidden = false;
      embed.classList.remove("is-waiting");
    }
    if (fallback) fallback.hidden = true;
    card.dataset.embedState = "embed";
  }

  function withEmbedVisible(card, fn) {
    const slot = card.querySelector(".embed-slot");
    if (!slot) return fn(null);
    const wasHidden = slot.hidden;
    if (wasHidden) slot.hidden = false;
    const result = fn(slot);
    if (wasHidden && card.dataset.embedState !== "embed") slot.hidden = true;
    return result;
  }

  function embedLooksReady(card) {
    return withEmbedVisible(card, function (slot) {
      const iframe = slot && slot.querySelector("iframe");
      return Boolean(iframe && iframe.offsetHeight > 80);
    });
  }

  function hydrateCard(card) {
    if (!card || card.dataset.hydrated === "true") return;
    const permalink = card.dataset.permalink;
    if (!permalink) return;

    const slot = card.querySelector(".embed-slot");
    if (!slot) return;

    const embed = createEmbed(permalink, false);
    if (card.dataset.embedState !== "embed") embed.classList.add("is-waiting");
    slot.replaceWith(embed);
    card.dataset.hydrated = "true";
  }

  function renderHeroReel() {
    const card = document.getElementById("hero-reel");
    const reel = content.heroReel;
    if (!card) return;
    if (!reel || !reel.permalink) {
      card.hidden = true;
      return;
    }

    const permalink = permalinkFrom(reel);
    card.dataset.permalink = permalink;
    card.classList.add("work-card");

    const fallbackLink = document.getElementById("hero-fallback-link");
    if (fallbackLink) fallbackLink.href = permalink;

    const label = card.querySelector(".hero-reel-label");
    if (label && reel.label) label.textContent = reel.label;
  }

  function groupsFromContent() {
    if (Array.isArray(content.featuredGroups) && content.featuredGroups.length) {
      return content.featuredGroups;
    }
    if (Array.isArray(content.featured) && content.featured.length) {
      return [{ id: "featured", label: "Featured", items: content.featured }];
    }
    return [];
  }

  function setFilter(nextFilter) {
    activeFilter = nextFilter;
    const buttons = workFilters ? workFilters.querySelectorAll(".work-filter") : [];
    buttons.forEach(function (button) {
      const selected = button.dataset.filter === activeFilter;
      button.classList.toggle("is-active", selected);
      button.setAttribute("aria-selected", selected ? "true" : "false");
    });

    const groups = workGroups ? workGroups.querySelectorAll(".work-group") : [];
    groups.forEach(function (group) {
      const show = activeFilter === "all" || group.dataset.group === activeFilter;
      group.hidden = !show;
    });
  }

  function renderFilters(groups) {
    if (!workFilters) return;
    workFilters.innerHTML = "";

    const options = [{ id: "all", label: "All work" }].concat(
      groups.map(function (group) {
        return { id: group.id, label: group.label };
      })
    );

    options.forEach(function (option) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "work-filter";
      button.dataset.filter = option.id;
      button.setAttribute("role", "tab");
      button.setAttribute("aria-selected", option.id === "all" ? "true" : "false");
      button.textContent = option.label;
      if (option.id === "all") button.classList.add("is-active");
      button.addEventListener("click", function () {
        setFilter(option.id);
      });
      workFilters.appendChild(button);
    });
  }

  function createThumb(item, index, groupLabel) {
    const permalink = permalinkFrom(item);
    if (!permalink || !isSafePermalink(permalink)) return null;

    const label = "Reel " + String(index + 1).padStart(2, "0");
    const link = document.createElement("a");
    link.className = "work-thumb reveal";
    link.href = permalink;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.dataset.permalink = permalink;
    link.dataset.label = label;
    link.setAttribute(
      "aria-label",
      "Play " + label + (groupLabel ? " from " + groupLabel : "")
    );

    const frame = document.createElement("span");
    frame.className = "work-thumb-frame";

    if (item.poster) {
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

    const caption = document.createElement("span");
    caption.className = "work-thumb-label";
    caption.textContent = item.views ? item.views + " views" : label;
    frame.appendChild(caption);

    if (item.views) {
      const badge = document.createElement("span");
      badge.className = "view-badge";
      badge.textContent = item.views + " views";
      frame.appendChild(badge);
    }

    link.append(frame);
    link.addEventListener("click", function (event) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openLightbox(permalink, label, link);
    });
    return link;
  }

  function renderWork() {
    const groups = groupsFromContent();
    if (!workGroups || !groups.length) return;

    renderFilters(groups);
    workGroups.innerHTML = "";

    groups.forEach(function (group) {
      const section = document.createElement("section");
      section.className = "work-group";
      section.dataset.group = group.id;

      const heading = document.createElement("h3");
      heading.className = "work-group-title";
      heading.textContent = group.label;
      section.appendChild(heading);

      const grid = document.createElement("div");
      grid.className = "work-grid";

      (group.items || []).forEach(function (item, index) {
        const thumb = createThumb(item, index, group.label);
        if (thumb) grid.appendChild(thumb);
      });

      section.appendChild(grid);
      workGroups.appendChild(section);
    });
  }

  function processVisibleEmbeds() {
    if (window.instgrm && window.instgrm.Embeds && window.instgrm.Embeds.process) {
      window.instgrm.Embeds.process();
    }
  }

  function watchHero() {
    const card = document.getElementById("hero-reel");
    if (!card || card.hidden) return;
    hydrateCard(card);
    requestEmbedScript();
    if (embedLooksReady(card)) {
      showEmbed(card);
      return;
    }
    if (card.dataset.embedState !== "embed") showFallback(card);
    if (card.dataset.watching === "true") return;
    card.dataset.watching = "true";

    const started = Date.now();
    const timer = window.setInterval(function () {
      processVisibleEmbeds();
      if (embedLooksReady(card)) {
        window.clearInterval(timer);
        showEmbed(card);
        return;
      }
      if (Date.now() - started > 12000) {
        window.clearInterval(timer);
        card.dataset.watching = "done";
        if (!embedLooksReady(card) && card.dataset.embedState !== "embed") {
          showFallback(card);
        }
      }
    }, 400);
  }

  function requestEmbedScript() {
    if (embedScriptRequested) {
      processVisibleEmbeds();
      return;
    }
    embedScriptRequested = true;

    const script = document.createElement("script");
    script.src = "https://www.instagram.com/embed.js";
    script.async = true;
    script.onload = function () {
      processVisibleEmbeds();
      watchHero();
    };
    script.onerror = function () {
      const card = document.getElementById("hero-reel");
      if (card) showFallback(card);
    };
    document.body.appendChild(script);
  }

  function lightboxIsOpen() {
    return Boolean(lightbox && !lightbox.hidden);
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.classList.remove("lightbox-open");
    if (lightboxPlayer) lightboxPlayer.innerHTML = "";
    if (lightboxFallback) lightboxFallback.hidden = true;
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
    lastFocus = null;
  }

  function showLightboxFallback() {
    if (lightboxFallback) lightboxFallback.hidden = false;
  }

  function openLightbox(permalink, label, trigger) {
    if (!lightbox || !lightboxPlayer || !isSafePermalink(permalink)) {
      window.open(permalink, "_blank", "noopener,noreferrer");
      return;
    }

    lastFocus = trigger || document.activeElement;
    lightbox.hidden = false;
    document.body.classList.add("lightbox-open");
    if (lightboxTitle) lightboxTitle.textContent = label || "Reel";
    if (lightboxInstagram) lightboxInstagram.href = permalink;
    if (lightboxFallback) lightboxFallback.hidden = true;
    lightboxPlayer.innerHTML = "";

    const iframe = document.createElement("iframe");
    iframe.className = "reel-lightbox-iframe";
    iframe.src = embedUrlFrom(permalink);
    iframe.title = (label || "Reel") + " on Instagram";
    iframe.setAttribute("allow", "autoplay; clipboard-write; encrypted-media; picture-in-picture");
    iframe.setAttribute("allowfullscreen", "");
    iframe.loading = "eager";
    lightboxPlayer.appendChild(iframe);

    iframe.addEventListener("error", showLightboxFallback);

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
  watchHero();
  setupLightbox();
  setupReveal();
  setupMobileCta();
})();
