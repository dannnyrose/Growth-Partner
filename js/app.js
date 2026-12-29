(function () {
  const content = window.SITE_CONTENT;
  if (!content) return;

  const statsGrid = document.getElementById("stats-grid");
  const workFilters = document.getElementById("work-filters");
  const workGroups = document.getElementById("work-groups");
  let activeFilter = "all";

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

  function permalinkFrom(item) {
    return (item && item.permalink ? String(item.permalink) : "").split("?")[0];
  }

  function createFallback(permalink, index) {
    const fallback = document.createElement("div");
    fallback.className = "fallback-card";

    const kicker = document.createElement("p");
    kicker.className = "fallback-kicker";
    kicker.textContent = "Instagram reel";

    const title = document.createElement("h3");
    title.textContent = "Featured work " + String(index + 1).padStart(2, "0");

    const copy = document.createElement("p");
    copy.textContent = "Watch this reel on Instagram.";

    const button = document.createElement("a");
    button.className = "btn";
    button.href = permalink;
    button.target = "_blank";
    button.rel = "noopener noreferrer";
    button.textContent = "Watch on Instagram";

    fallback.append(kicker, title, copy, button);
    return fallback;
  }

  function createEmbed(permalink) {
    const slot = document.createElement("div");
    slot.className = "embed-slot";

    const quote = document.createElement("blockquote");
    quote.className = "instagram-media";
    quote.setAttribute("data-instgrm-permalink", permalink);
    quote.setAttribute("data-instgrm-version", "14");
    quote.setAttribute("data-instgrm-captioned", "");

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
    if (embed) embed.hidden = true;
    if (fallback) fallback.hidden = false;
    card.dataset.embedState = "fallback";
  }

  function showEmbed(card) {
    const embed = card.querySelector(".embed-slot");
    const fallback = card.querySelector(".fallback-card");
    if (embed) embed.hidden = false;
    if (fallback) fallback.hidden = true;
    card.dataset.embedState = "embed";
  }

  function cardInViewport(card) {
    if (!cardIsVisible(card)) return false;
    const rect = card.getBoundingClientRect();
    return rect.bottom > 80 && rect.top < window.innerHeight - 40;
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

  function createWorkCard(item, index) {
    const permalink = permalinkFrom(item);
    if (!permalink) return null;

    const card = document.createElement("article");
    card.className = "work-card reveal";
    card.dataset.embedState = "pending";

    if (item.views) {
      const badge = document.createElement("span");
      badge.className = "view-badge";
      badge.textContent = item.views + " views";
      card.appendChild(badge);
    }

    const fallback = createFallback(permalink, index);
    fallback.hidden = true;
    card.appendChild(createEmbed(permalink));
    card.appendChild(fallback);

    const openLink = document.createElement("a");
    openLink.className = "work-link";
    openLink.href = permalink;
    openLink.target = "_blank";
    openLink.rel = "noopener noreferrer";
    openLink.textContent = "Open on Instagram";
    card.appendChild(openLink);

    return card;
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

    processVisibleEmbeds();
    recheckVisibleEmbeds();
    watchVisibleCards();
  }

  function cardIsVisible(card) {
    return Boolean(card && card.offsetParent !== null);
  }

  function recheckVisibleEmbeds() {
    const cards = Array.prototype.slice.call(document.querySelectorAll(".work-card"));
    cards.forEach(function (card) {
      if (!cardIsVisible(card)) return;
      if (embedLooksReady(card)) showEmbed(card);
    });
    watchVisibleCards();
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
        const card = createWorkCard(item, index);
        if (card) grid.appendChild(card);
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

  function embedLooksBlocked(card) {
    return withEmbedVisible(card, function (slot) {
      const iframe = slot && slot.querySelector("iframe");
      return Boolean(iframe && iframe.offsetHeight > 0 && iframe.offsetHeight <= 80);
    });
  }

  function settleCard(card) {
    if (embedLooksReady(card)) {
      showEmbed(card);
      return;
    }
    if (card.dataset.embedState !== "embed") showFallback(card);
  }

  function watchCard(card) {
    if (!card) return;
    if (embedLooksReady(card)) {
      showEmbed(card);
      return;
    }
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
        settleCard(card);
      }
    }, 400);
  }

  function watchVisibleCards() {
    const cards = Array.prototype.slice.call(document.querySelectorAll(".work-card"));
    cards.forEach(function (card) {
      if (cardInViewport(card) || cardIsVisible(card)) watchCard(card);
    });
  }

  function loadInstagramEmbeds() {
    const cards = Array.prototype.slice.call(document.querySelectorAll(".work-card"));
    if (!cards.length) return;

    const script = document.createElement("script");
    script.src = "https://www.instagram.com/embed.js";
    script.async = true;
    script.onload = function () {
      processVisibleEmbeds();
      cards.forEach(watchCard);
    };
    script.onerror = function () {
      cards.forEach(showFallback);
    };
    document.body.appendChild(script);

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) watchCard(entry.target);
          });
        },
        { rootMargin: "200px 0px", threshold: 0.05 }
      );
      cards.forEach(function (card) {
        observer.observe(card);
      });
    } else {
      watchVisibleCards();
    }

    window.setInterval(function () {
      document.querySelectorAll(".work-card").forEach(function (card) {
        if (embedLooksReady(card)) showEmbed(card);
      });
    }, 800);
  }

  function setupReveal() {
    const nodes = document.querySelectorAll(".reveal, .about, .work, .services, .contact");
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
    const hero = document.querySelector(".hero");
    if (!cta || !hero) return;

    const sync = function () {
      const pastHero = window.scrollY > hero.offsetHeight - 80;
      cta.classList.toggle("is-visible", pastHero);
    };

    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
  }

  renderStats();
  renderWork();
  loadInstagramEmbeds();
  setupReveal();
  setupMobileCta();
})();
