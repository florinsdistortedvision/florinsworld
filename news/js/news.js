(() => {
    const POSTS_FILE = "./news/posts.txt";
    const elements = {
        sidebarLoading: document.getElementById("newsSidebarLoading"),
        postList: document.getElementById("newsPostList"),
        mobileToggle: document.getElementById("newsMobileToggle"),
        mobileCurrent: document.getElementById("newsMobileCurrent"),
        toc: document.getElementById("newsToc"),
        tagFilters: document.getElementById("newsTagFilters"),
        postCount: document.getElementById("newsPostCount"),
        visibleCount: document.getElementById("newsVisibleCount"),
        noFilteredPosts: document.getElementById("newsNoFilteredPosts"),
        loading: document.getElementById("newsLoading"),
        empty: document.getElementById("newsEmpty"),
        filterEmpty: document.getElementById("newsFilterEmpty"),
        clearFilters: document.getElementById("newsClearFilters"),
        error: document.getElementById("newsError"),
        errorMessage: document.getElementById("newsErrorMessage"),
        article: document.getElementById("newsArticle"),
        postMeta: document.getElementById("newsPostMeta"),
        postTitle: document.getElementById("newsPostTitle"),
        postTags: document.getElementById("newsPostTags"),
        postContent: document.getElementById("newsPostContent"),
        pager: document.getElementById("newsPager"),
        prev: document.getElementById("newsPrev"),
        prevTitle: document.getElementById("newsPrevTitle"),
        next: document.getElementById("newsNext"),
        nextTitle: document.getElementById("newsNextTitle"),
    };

    let posts = [];
    let visiblePostIndices = [];
    let activePostIndex = -1;
    const selectedTags = new Set();

    function slugify(value) {
        return value
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "") || "post";
    }

    function tagKey(value) {
        return value.trim().toLocaleLowerCase("en");
    }

    function parsePosts(rawText) {
        const normalized = rawText.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
        const blocks = normalized.split(/^---POST---[ \t]*$/m);
        const parsed = [];
        const usedIds = new Map();

        blocks.forEach((block) => {
            const lines = block.split("\n");
            const contentLineIndex = lines.findIndex((line) => /^\s*CONTENT\s*=/i.test(line));
            if (contentLineIndex < 0) return;

            const fields = {};
            lines.slice(0, contentLineIndex).forEach((line) => {
                const trimmed = line.trim();
                if (!trimmed || trimmed.startsWith("#")) return;

                const separatorIndex = line.indexOf("=");
                if (separatorIndex < 0) return;

                const key = line.slice(0, separatorIndex).trim().toUpperCase();
                fields[key] = line.slice(separatorIndex + 1).trim();
            });

            const firstContentLine = lines[contentLineIndex].replace(/^\s*CONTENT\s*=/i, "");
            const content = [firstContentLine, ...lines.slice(contentLineIndex + 1)].join("\n").trim();
            const title = (fields.TITLE || "").trim();
            if (!title || !content) return;

            const tags = (fields.TAGS || "")
                .split(",")
                .map((tag) => tag.trim())
                .filter(Boolean);

            const baseId = slugify(title);
            const duplicateCount = (usedIds.get(baseId) || 0) + 1;
            usedIds.set(baseId, duplicateCount);

            parsed.push({
                id: duplicateCount === 1 ? baseId : `${baseId}-${duplicateCount}`,
                title,
                tags,
                date: (fields.DATE || "").trim(),
                content,
            });
        });

        return parsed;
    }

    function formatDate(rawDate) {
        if (!rawDate) return "";

        const isoDate = rawDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
        const date = isoDate
            ? new Date(Number(isoDate[1]), Number(isoDate[2]) - 1, Number(isoDate[3]), 12)
            : new Date(rawDate);

        if (Number.isNaN(date.getTime())) return rawDate;

        return new Intl.DateTimeFormat("en", {
            year: "numeric",
            month: "long",
            day: "numeric",
        }).format(date);
    }

    // Inline formatting is built with DOM nodes instead of innerHTML, so post text
    // remains safe even when it contains characters that look like HTML.
    function appendInlineContent(parent, text) {
        const tokenPattern = /(\*\*.+?\*\*|__.+?__|~~.+?~~|`[^`]+`|\*[^*\n]+?\*|_[^_\n]+?_)/g;
        const tokens = text.split(tokenPattern);

        tokens.forEach((token) => {
            if (!token) return;

            let tagName = "";
            let value = token;

            if ((token.startsWith("**") && token.endsWith("**")) ||
                (token.startsWith("__") && token.endsWith("__"))) {
                tagName = "strong";
                value = token.slice(2, -2);
            } else if (token.startsWith("~~") && token.endsWith("~~")) {
                tagName = "del";
                value = token.slice(2, -2);
            } else if (token.startsWith("`") && token.endsWith("`")) {
                tagName = "code";
                value = token.slice(1, -1);
            } else if ((token.startsWith("*") && token.endsWith("*")) ||
                (token.startsWith("_") && token.endsWith("_"))) {
                tagName = "em";
                value = token.slice(1, -1);
            }

            if (!tagName) {
                parent.appendChild(document.createTextNode(token));
                return;
            }

            const node = document.createElement(tagName);
            node.textContent = value;
            parent.appendChild(node);
        });
    }

    function getListMarker(line) {
        const match = line.match(/^(\s*)([-*+•]|\d+[.)])\s+(.+)$/);
        if (!match) return null;

        return {
            indent: match[1].replace(/\t/g, "    ").length,
            type: /^\d/.test(match[2]) ? "ol" : "ul",
            text: match[3].trim(),
        };
    }

    function renderPostContent(parent, content) {
        parent.replaceChildren();

        const lines = content.replace(/\r\n?/g, "\n").split("\n");
        let paragraphLines = [];
        let listStack = [];

        const flushParagraph = () => {
            if (paragraphLines.length === 0) return;
            const paragraph = document.createElement("p");
            appendInlineContent(paragraph, paragraphLines.join(" ").trim());
            parent.appendChild(paragraph);
            paragraphLines = [];
        };

        const flushLists = () => {
            listStack = [];
        };

        const addListItem = (marker) => {
            let current = listStack[listStack.length - 1];

            while (current && marker.indent < current.indent) {
                listStack.pop();
                current = listStack[listStack.length - 1];
            }

            if (!current) {
                const list = document.createElement(marker.type);
                parent.appendChild(list);
                current = { indent: marker.indent, type: marker.type, element: list, lastItem: null };
                listStack.push(current);
            } else if (marker.indent > current.indent) {
                // A deeper indentation creates a nested list inside the previous item.
                const list = document.createElement(marker.type);
                if (current.lastItem) current.lastItem.appendChild(list);
                else current.element.appendChild(list);
                current = { indent: marker.indent, type: marker.type, element: list, lastItem: null };
                listStack.push(current);
            } else if (marker.type !== current.type) {
                // Switching between ordered and unordered lists at the same depth
                // creates a sibling list without breaking the surrounding content.
                const parentList = listStack.length > 1
                    ? listStack[listStack.length - 2].lastItem
                    : parent;
                const list = document.createElement(marker.type);
                parentList.appendChild(list);
                current = { indent: marker.indent, type: marker.type, element: list, lastItem: null };
                listStack[listStack.length - 1] = current;
            }

            const item = document.createElement("li");
            appendInlineContent(item, marker.text);
            current.element.appendChild(item);
            current.lastItem = item;
        };

        for (let index = 0; index < lines.length; index += 1) {
            const line = lines[index];
            const trimmed = line.trim();

            if (!trimmed) {
                flushParagraph();

                // Blank lines between list items do not split one list into many.
                if (listStack.length > 0) {
                    let nextLine = "";
                    for (let lookahead = index + 1; lookahead < lines.length; lookahead += 1) {
                        if (lines[lookahead].trim()) {
                            nextLine = lines[lookahead];
                            break;
                        }
                    }
                    if (!getListMarker(nextLine) && !/^\s{2,}\S/.test(nextLine)) flushLists();
                }
                continue;
            }

            const headingMatch = trimmed.match(/^(#{2,4})\s+(.+?)\s*#*$/);
            if (headingMatch) {
                flushParagraph();
                flushLists();
                const level = Math.min(4, headingMatch[1].length);
                const heading = document.createElement(`h${level}`);
                appendInlineContent(heading, headingMatch[2].trim());
                parent.appendChild(heading);
                continue;
            }

            if (/^(---+|\*\*\*+)$/.test(trimmed)) {
                flushParagraph();
                flushLists();
                parent.appendChild(document.createElement("hr"));
                continue;
            }

            const marker = getListMarker(line);
            if (marker) {
                flushParagraph();
                addListItem(marker);
                continue;
            }

            const currentList = listStack[listStack.length - 1];
            if (currentList && currentList.lastItem && /^\s{2,}\S/.test(line)) {
                currentList.lastItem.appendChild(document.createTextNode(" "));
                appendInlineContent(currentList.lastItem, trimmed);
                continue;
            }

            flushLists();
            paragraphLines.push(trimmed);
        }

        flushParagraph();
    }

    function getAllTags() {
        const tags = new Map();
        posts.forEach((post) => {
            post.tags.forEach((tag) => {
                const key = tagKey(tag);
                if (!tags.has(key)) tags.set(key, { key, label: tag, count: 0 });
                tags.get(key).count += 1;
            });
        });
        return [...tags.values()].sort((a, b) => a.label.localeCompare(b.label, "en", { sensitivity: "base" }));
    }

    function createFilterButton({ label, count, key, isAll = false }) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "news-filter-pill";
        button.setAttribute("aria-pressed", String(isAll ? selectedTags.size === 0 : selectedTags.has(key)));

        const text = document.createElement("span");
        text.textContent = label;
        button.appendChild(text);

        const countLabel = document.createElement("span");
        countLabel.className = "news-filter-pill-count";
        countLabel.textContent = String(count);
        countLabel.setAttribute("aria-hidden", "true");
        button.appendChild(countLabel);

        button.addEventListener("click", () => {
            if (isAll) {
                selectedTags.clear();
            } else if (selectedTags.has(key)) {
                selectedTags.delete(key);
            } else {
                selectedTags.add(key);
            }
            applyFilters();
        });

        return button;
    }

    function renderTagFilters() {
        elements.tagFilters.replaceChildren();
        elements.tagFilters.appendChild(createFilterButton({
            label: "All posts",
            count: posts.length,
            isAll: true,
        }));

        getAllTags().forEach((tag) => {
            elements.tagFilters.appendChild(createFilterButton(tag));
        });
    }

    function getFilteredIndices() {
        return posts
            .map((post, index) => ({ post, index }))
            .filter(({ post }) => {
                if (selectedTags.size === 0) return true;
                return post.tags.some((tag) => selectedTags.has(tagKey(tag)));
            })
            .map(({ index }) => index);
    }

    function makePostListItem(post, index) {
        const item = document.createElement("li");
        const button = document.createElement("button");
        button.type = "button";
        button.className = "toc-link news-post-link";
        button.dataset.postIndex = String(index);

        const title = document.createElement("span");
        title.className = "news-post-link-title";
        title.textContent = post.title;
        button.appendChild(title);

        const meta = document.createElement("span");
        meta.className = "news-post-link-meta";
        meta.textContent = formatDate(post.date) || post.tags[0] || "News update";
        button.appendChild(meta);

        button.addEventListener("click", () => showPost(index));
        item.appendChild(button);
        return item;
    }

    function renderSidebar() {
        elements.postList.replaceChildren();
        visiblePostIndices.forEach((index) => {
            elements.postList.appendChild(makePostListItem(posts[index], index));
        });

        elements.sidebarLoading.hidden = true;
        elements.noFilteredPosts.hidden = visiblePostIndices.length > 0 || posts.length === 0;
        elements.postCount.textContent = `${posts.length} ${posts.length === 1 ? "POST" : "POSTS"}`;
        elements.visibleCount.textContent = selectedTags.size > 0
            ? `${visiblePostIndices.length} / ${posts.length}`
            : String(posts.length);
    }

    function setActiveSidebarItem(post) {
        elements.postList.querySelectorAll(".news-post-link").forEach((button) => {
            const isActive = Number(button.dataset.postIndex) === activePostIndex;
            if (isActive) button.setAttribute("aria-current", "page");
            else button.removeAttribute("aria-current");
        });

        elements.mobileCurrent.textContent = post ? post.title : "No matching posts";
        elements.toc.classList.remove("open");
        elements.mobileToggle.setAttribute("aria-expanded", "false");
    }

    function updatePager() {
        const visiblePosition = visiblePostIndices.indexOf(activePostIndex);
        const previousIndex = visiblePosition > 0 ? visiblePostIndices[visiblePosition - 1] : -1;
        const nextIndex = visiblePosition >= 0 && visiblePosition < visiblePostIndices.length - 1
            ? visiblePostIndices[visiblePosition + 1]
            : -1;

        elements.prev.disabled = previousIndex < 0;
        elements.prevTitle.textContent = previousIndex >= 0 ? posts[previousIndex].title : "You're at the first post";
        elements.next.disabled = nextIndex < 0;
        elements.nextTitle.textContent = nextIndex >= 0 ? posts[nextIndex].title : "You're at the latest post";
        elements.pager.hidden = visiblePostIndices.length < 2;
    }

    function showPost(index, updateHash = true) {
        if (!visiblePostIndices.includes(index)) return;

        const post = posts[index];
        activePostIndex = index;
        const visiblePosition = visiblePostIndices.indexOf(index);

        elements.loading.hidden = true;
        elements.empty.hidden = true;
        elements.filterEmpty.hidden = true;
        elements.error.hidden = true;
        elements.article.hidden = false;

        const position = String(visiblePosition + 1).padStart(2, "0");
        const total = String(visiblePostIndices.length).padStart(2, "0");
        elements.postMeta.textContent = `${position} / ${total}  ·  ${formatDate(post.date) || "NEWS UPDATE"}`;
        elements.postTitle.textContent = post.title;
        elements.postTags.replaceChildren();

        post.tags.forEach((tag) => {
            const chip = document.createElement("button");
            chip.type = "button";
            chip.className = "news-tag news-tag-button";
            chip.textContent = tag;
            chip.setAttribute("aria-label", `Toggle the ${tag} tag filter`);
            chip.setAttribute("aria-pressed", String(selectedTags.has(tagKey(tag))));
            chip.addEventListener("click", () => {
                const key = tagKey(tag);
                if (selectedTags.has(key)) selectedTags.delete(key);
                else selectedTags.add(key);
                applyFilters();
            });
            elements.postTags.appendChild(chip);
        });
        elements.postTags.hidden = post.tags.length === 0;
        renderPostContent(elements.postContent, post.content);

        setActiveSidebarItem(post);
        updatePager();

        if (updateHash) {
            history.replaceState(null, "", `#${encodeURIComponent(post.id)}`);
        }
    }

    function showFilterEmpty() {
        activePostIndex = -1;
        elements.loading.hidden = true;
        elements.empty.hidden = true;
        elements.article.hidden = true;
        elements.error.hidden = true;
        elements.filterEmpty.hidden = false;
        elements.pager.hidden = true;
        setActiveSidebarItem(null);
    }

    function applyFilters() {
        visiblePostIndices = getFilteredIndices();
        renderTagFilters();
        renderSidebar();

        if (visiblePostIndices.length === 0) {
            showFilterEmpty();
            return;
        }

        if (visiblePostIndices.includes(activePostIndex)) {
            showPost(activePostIndex, false);
        } else {
            showPost(visiblePostIndices[0]);
        }
    }

    function showEmptyState() {
        elements.loading.hidden = true;
        elements.empty.hidden = false;
        elements.article.hidden = true;
        elements.filterEmpty.hidden = true;
        elements.sidebarLoading.hidden = true;
        elements.mobileCurrent.textContent = "No posts yet";
        elements.postCount.textContent = "0 POSTS";
        elements.visibleCount.textContent = "0";
        renderTagFilters();
    }

    function showError(error) {
        elements.loading.hidden = true;
        elements.article.hidden = true;
        elements.empty.hidden = true;
        elements.filterEmpty.hidden = true;
        elements.error.hidden = false;
        elements.sidebarLoading.hidden = true;
        elements.errorMessage.textContent = error instanceof Error
            ? `${error.message} Make sure the site is being served over HTTP and that news/posts.txt exists.`
            : "There was a problem loading news/posts.txt.";
    }

    function findInitialPostIndex() {
        let requestedId = window.location.hash.slice(1);
        try {
            requestedId = decodeURIComponent(requestedId);
        } catch {
            return -1;
        }
        return posts.findIndex((post) => post.id === requestedId);
    }

    elements.mobileToggle.addEventListener("click", () => {
        const isOpen = elements.toc.classList.toggle("open");
        elements.mobileToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    elements.prev.addEventListener("click", () => {
        const visiblePosition = visiblePostIndices.indexOf(activePostIndex);
        if (visiblePosition > 0) showPost(visiblePostIndices[visiblePosition - 1]);
    });

    elements.next.addEventListener("click", () => {
        const visiblePosition = visiblePostIndices.indexOf(activePostIndex);
        if (visiblePosition >= 0 && visiblePosition < visiblePostIndices.length - 1) {
            showPost(visiblePostIndices[visiblePosition + 1]);
        }
    });

    elements.clearFilters.addEventListener("click", () => {
        selectedTags.clear();
        applyFilters();
    });

    window.addEventListener("hashchange", () => {
        const index = findInitialPostIndex();
        if (index >= 0 && visiblePostIndices.includes(index)) showPost(index, false);
    });

    async function initialize() {
        try {
            const response = await fetch(POSTS_FILE, { cache: "no-store" });
            if (!response.ok) throw new Error(`Could not load posts.txt (${response.status}).`);

            posts = parsePosts(await response.text());
            visiblePostIndices = posts.map((post, index) => index);
            renderTagFilters();
            renderSidebar();

            if (posts.length === 0) {
                showEmptyState();
                return;
            }

            const initialIndex = findInitialPostIndex();
            showPost(initialIndex >= 0 ? initialIndex : 0, false);
        } catch (error) {
            showError(error);
        }
    }

    initialize();
})();
