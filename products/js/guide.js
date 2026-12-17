document.addEventListener("DOMContentLoaded", () => {
    const tocButtons = Array.from(document.querySelectorAll(".toc-link"));
    const articles = Array.from(document.querySelectorAll(".guide-category"));
    const pager = document.getElementById("guidePager");
    const pagerPrev = document.getElementById("pagerPrev");
    const pagerNext = document.getElementById("pagerNext");
    const pagerPrevTitle = document.getElementById("pagerPrevTitle");
    const pagerNextTitle = document.getElementById("pagerNextTitle");

    const tocMobileToggle = document.getElementById("tocMobileToggle");
    const tocMobileCurrent = document.getElementById("tocMobileCurrent");
    const guideToc = document.getElementById("guideToc");

    const searchInput = document.getElementById("guideSearchInput");
    const searchClear = document.getElementById("guideSearchClear");
    const searchResultsPanel = document.getElementById("guideSearchResults");
    const searchResultsHeading = document.getElementById("searchResultsHeading");
    const searchResultsList = document.getElementById("searchResultsList");
    const exitSearchBtn = document.getElementById("exitSearchBtn");

    const lightbox = document.getElementById("guideLightbox");
    const lightboxImg = document.getElementById("lightboxImg");
    const lightboxCaption = document.getElementById("lightboxCaption");
    const lightboxClose = document.getElementById("lightboxClose");

    const categories = tocButtons.map((btn) => ({
        id: btn.dataset.cat,
        label: btn.textContent.trim(),
    }));

    let activeCategoryId = categories[0]?.id || "welcome";

    function showCategory(categoryId, updateHash = true) {
        const index = categories.findIndex((c) => c.id === categoryId);
        const targetIndex = index >= 0 ? index : 0;
        const target = categories[targetIndex];
        activeCategoryId = target.id;

        // Clear search view if open
        searchResultsPanel.hidden = true;
        pager.hidden = false;

        // Toggle active article
        articles.forEach((article) => {
            article.hidden = article.dataset.category !== target.id;
        });

        // Highlight active TOC item
        tocButtons.forEach((btn) => {
            if (btn.dataset.cat === target.id) {
                btn.setAttribute("aria-current", "page");
            } else {
                btn.removeAttribute("aria-current");
            }
        });

        if (tocMobileCurrent) {
            tocMobileCurrent.textContent = target.label;
        }

        // Collapse mobile TOC after selection
        guideToc.classList.remove("open");
        tocMobileToggle.setAttribute("aria-expanded", "false");

        // Update Previous / Next buttons
        const prevCat = categories[targetIndex - 1];
        const nextCat = categories[targetIndex + 1];

        if (prevCat) {
            pagerPrev.disabled = false;
            pagerPrevTitle.textContent = prevCat.label;
            pagerPrev.dataset.target = prevCat.id;
        } else {
            pagerPrev.disabled = true;
            pagerPrevTitle.textContent = "Beginning of guide";
            delete pagerPrev.dataset.target;
        }

        if (nextCat) {
            pagerNext.disabled = false;
            pagerNextTitle.textContent = nextCat.label;
            pagerNext.dataset.target = nextCat.id;
        } else {
            pagerNext.disabled = true;
            pagerNextTitle.textContent = "End of guide";
            delete pagerNext.dataset.target;
        }

        if (updateHash) {
            history.replaceState(null, "", `#${target.id}`);
        }

        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    // TOC click handlers
    tocButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            searchInput.value = "";
            searchClear.hidden = true;
            showCategory(btn.dataset.cat);
        });
    });

    // Previous / Next pager handlers
    pagerPrev.addEventListener("click", () => {
        if (pagerPrev.dataset.target) {
            showCategory(pagerPrev.dataset.target);
        }
    });

    pagerNext.addEventListener("click", () => {
        if (pagerNext.dataset.target) {
            showCategory(pagerNext.dataset.target);
        }
    });

    // Mobile TOC accordion
    tocMobileToggle.addEventListener("click", () => {
        const isOpen = guideToc.classList.toggle("open");
        tocMobileToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    // Search across all guide categories
    function runSearch(rawQuery) {
        const query = rawQuery.trim().toLowerCase();
        searchClear.hidden = query.length === 0;

        if (!query) {
            showCategory(activeCategoryId, false);
            return;
        }

        articles.forEach((a) => (a.hidden = true));
        pager.hidden = true;
        searchResultsPanel.hidden = false;
        searchResultsList.innerHTML = "";

        const matches = [];

        articles.forEach((article) => {
            const catId = article.dataset.category;
            const catMeta = categories.find((c) => c.id === catId);
            const title = catMeta ? catMeta.label : catId;
            const fullText = article.textContent.replace(/\s+/g, " ").trim();
            const lowerText = fullText.toLowerCase();
            const matchIdx = lowerText.indexOf(query);

            if (matchIdx !== -1) {
                const start = Math.max(0, matchIdx - 70);
                const end = Math.min(fullText.length, matchIdx + query.length + 110);
                const prefix = start > 0 ? "…" : "";
                const suffix = end < fullText.length ? "…" : "";
                matches.push({
                    catId,
                    title,
                    snippet: prefix + fullText.slice(start, end) + suffix,
                });
            }
        });

        searchResultsHeading.textContent =
            matches.length === 1
                ? `1 section matching "${rawQuery.trim()}"`
                : `${matches.length} sections matching "${rawQuery.trim()}"`;

        if (matches.length === 0) {
            const empty = document.createElement("p");
            empty.textContent = "No matching topics found. Try another keyword such as FLAC, Doina, equalizer, or .hp.";
            searchResultsList.appendChild(empty);
            return;
        }

        matches.forEach((item) => {
            const card = document.createElement("button");
            card.type = "button";
            card.className = "search-result-card";
            card.innerHTML = `<strong>${item.title}</strong><p>${item.snippet}</p>`;
            card.addEventListener("click", () => {
                searchInput.value = "";
                searchClear.hidden = true;
                showCategory(item.catId);
            });
            searchResultsList.appendChild(card);
        });
    }

    searchInput.addEventListener("input", (e) => runSearch(e.target.value));

    searchClear.addEventListener("click", () => {
        searchInput.value = "";
        searchClear.hidden = true;
        showCategory(activeCategoryId, false);
        searchInput.focus();
    });

    exitSearchBtn.addEventListener("click", () => {
        searchInput.value = "";
        searchClear.hidden = true;
        showCategory(activeCategoryId, false);
    });

    // Click-to-enlarge screenshot lightbox (automatically respects light/dark mode active source)
    document.querySelectorAll(".guide-figure[data-zoomable]").forEach((figure) => {
        figure.addEventListener("click", () => {
            const img = figure.querySelector("img");
            const caption = figure.querySelector("figcaption");
            if (!img) return;

            lightboxImg.src = img.currentSrc || img.src;
            lightboxImg.alt = img.alt;
            lightboxCaption.textContent = caption ? caption.textContent : "";
            lightbox.showModal();
        });
    });

    lightboxClose.addEventListener("click", () => lightbox.close());
    lightbox.addEventListener("click", (e) => {
        if (e.target === lightbox) {
            lightbox.close();
        }
    });

    // Support direct hash links (e.g., hora-guide.html#doina)
    const initialHash = window.location.hash.replace("#", "");
    if (initialHash && categories.some((c) => c.id === initialHash)) {
        showCategory(initialHash, false);
    } else {
        showCategory(activeCategoryId, false);
    }
});
