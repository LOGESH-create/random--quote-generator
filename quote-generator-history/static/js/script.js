/**
 * Quote Generator with History - Frontend Interactions
 * Communicates strictly with the Flask backend (/generate, /history, /clear-history).
 */

(() => {
    "use strict";

    // DOM references
    const generateBtn = document.getElementById("generate-btn");
    const generateBtnText = document.getElementById("generate-btn-text");
    const refreshIcon = generateBtn ? generateBtn.querySelector(".icon-refresh") : null;
    const copyBtn = document.getElementById("copy-btn");
    const copyBtnText = document.getElementById("copy-btn-text");
    const copyIcon = copyBtn ? copyBtn.querySelector(".icon-copy") : null;
    const checkIcon = copyBtn ? copyBtn.querySelector(".icon-check") : null;

    const quoteTextEl = document.getElementById("quote-text");
    const quoteAuthorEl = document.getElementById("quote-author");
    const quoteTimestampEl = document.getElementById("quote-timestamp");
    const quoteTimestampTextEl = document.getElementById("quote-timestamp-text");
    const statusPillEl = document.getElementById("quote-status-pill");
    const loadingOverlay = document.getElementById("loading-overlay");

    const errorBanner = document.getElementById("error-banner");
    const errorMessageEl = document.getElementById("error-message");
    const dismissErrorBtn = document.getElementById("dismiss-error");

    const historyList = document.getElementById("history-list");
    const historyCountEl = document.getElementById("history-count");
    const emptyHistoryEl = document.getElementById("empty-history");
    const clearHistoryBtn = document.getElementById("clear-history-btn");

    const confirmModal = document.getElementById("confirm-modal");
    const cancelClearBtn = document.getElementById("cancel-clear-btn");
    const confirmClearBtn = document.getElementById("confirm-clear-btn");

    const navToggle = document.getElementById("nav-toggle");
    const primaryNav = document.getElementById("primary-nav");
    const toastEl = document.getElementById("toast");
    const toastMessageEl = document.getElementById("toast-message");

    const historyLimit = Number(historyList?.dataset.limit || 10);

    let isLoading = false;
    let toastTimer = null;
    let copyResetTimer = null;

    // Track the currently displayed quote for copying
    let currentQuote = {
        text: quoteTextEl?.textContent.trim().replace(/^[\u201C"]|[\u201D"]$/g, "") || "",
        author: quoteAuthorEl?.textContent.trim().replace(/^[\u2014-]\s*/, "") || "",
    };

    if (copyBtn && copyBtn.disabled) {
        currentQuote = { text: "", author: "" };
    }

    /**
     * Show a brief toast notification.
     */
    function showToast(message, duration = 2600) {
        if (!toastEl || !toastMessageEl) return;
        toastMessageEl.textContent = message;
        toastEl.classList.remove("is-hidden");

        if (toastTimer) {
            clearTimeout(toastTimer);
        }
        toastTimer = setTimeout(() => {
            toastEl.classList.add("is-hidden");
        }, duration);
    }

    /**
     * Display a friendly alert banner (error or warning).
     */
    function showBanner(message, type = "error") {
        if (!errorBanner || !errorMessageEl) return;
        errorMessageEl.textContent = message;
        errorBanner.classList.toggle("is-warning", type === "warning");
        errorBanner.classList.remove("is-hidden");
    }

    /**
     * Hide the alert banner.
     */
    function hideBanner() {
        if (!errorBanner) return;
        errorBanner.classList.add("is-hidden");
    }

    /**
     * Toggle loading indicator and button state during an API request.
     */
    function setLoadingState(loading) {
        isLoading = loading;
        if (generateBtn) {
            generateBtn.disabled = loading;
            generateBtn.setAttribute("aria-busy", String(loading));
        }
        if (generateBtnText) {
            generateBtnText.textContent = loading ? "Generating..." : "Generate New Quote";
        }
        if (refreshIcon) {
            refreshIcon.classList.toggle("is-spinning", loading);
        }
        if (loadingOverlay) {
            loadingOverlay.classList.toggle("is-hidden", !loading);
            loadingOverlay.setAttribute("aria-hidden", String(!loading));
        }
    }

    /**
     * Update the main featured quote card with new data.
     */
    function updateFeaturedQuote(quote, author, fetchedAt, status = null) {
        currentQuote = { text: quote, author };

        if (quoteTextEl) {
            quoteTextEl.textContent = `\u201C${quote}\u201D`;
        }
        if (quoteAuthorEl) {
            quoteAuthorEl.textContent = `\u2014 ${author}`;
        }
        if (quoteTimestampEl && quoteTimestampTextEl) {
            if (fetchedAt) {
                quoteTimestampTextEl.textContent = fetchedAt;
                quoteTimestampEl.classList.remove("is-hidden");
            } else {
                quoteTimestampEl.classList.add("is-hidden");
            }
        }
        if (copyBtn) {
            copyBtn.disabled = false;
        }
        if (statusPillEl) {
            statusPillEl.classList.remove("is-saved", "is-duplicate", "is-hidden");
            if (status === "saved") {
                statusPillEl.textContent = "Saved to history";
                statusPillEl.classList.add("is-saved");
            } else if (status === "duplicate") {
                statusPillEl.textContent = "Already in history";
                statusPillEl.classList.add("is-duplicate");
            } else if (status === "unsaved") {
                statusPillEl.textContent = "Not saved";
                statusPillEl.classList.add("is-duplicate");
            } else {
                statusPillEl.classList.add("is-hidden");
            }
        }
    }

    /**
     * Build a single SVG element for history cards safely using DOM APIs.
     */
    function createIconSvg(type) {
        const ns = "http://www.w3.org/2000/svg";
        const svg = document.createElementNS(ns, "svg");
        svg.setAttribute("viewBox", "0 0 24 24");
        svg.setAttribute("fill", "none");
        svg.setAttribute("stroke", "currentColor");
        svg.setAttribute("stroke-width", "2");
        svg.setAttribute("stroke-linecap", "round");
        svg.setAttribute("stroke-linejoin", "round");
        svg.setAttribute("aria-hidden", "true");

        if (type === "clock") {
            svg.setAttribute("width", "13");
            svg.setAttribute("height", "13");
            const circle = document.createElementNS(ns, "circle");
            circle.setAttribute("cx", "12");
            circle.setAttribute("cy", "12");
            circle.setAttribute("r", "10");
            const poly = document.createElementNS(ns, "polyline");
            poly.setAttribute("points", "12 6 12 12 16 14");
            svg.append(circle, poly);
        } else {
            svg.setAttribute("width", "15");
            svg.setAttribute("height", "15");
            const rect = document.createElementNS(ns, "rect");
            rect.setAttribute("width", "14");
            rect.setAttribute("height", "14");
            rect.setAttribute("x", "8");
            rect.setAttribute("y", "8");
            rect.setAttribute("rx", "2");
            rect.setAttribute("ry", "2");
            const path = document.createElementNS(ns, "path");
            path.setAttribute("d", "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2");
            svg.append(rect, path);
        }

        return svg;
    }

    /**
     * Render the recent quotes list safely using textContent (no raw HTML injection).
     */
    function renderHistory(quotes) {
        if (!historyList || !historyCountEl || !emptyHistoryEl) return;

        const safeQuotes = Array.isArray(quotes) ? quotes.slice(0, historyLimit) : [];
        historyCountEl.textContent = `${safeQuotes.length} / ${historyLimit}`;

        historyList.innerHTML = "";

        if (safeQuotes.length === 0) {
            historyList.classList.add("is-hidden");
            emptyHistoryEl.classList.remove("is-hidden");
            if (clearHistoryBtn) clearHistoryBtn.classList.add("is-hidden");
            return;
        }

        emptyHistoryEl.classList.add("is-hidden");
        historyList.classList.remove("is-hidden");
        if (clearHistoryBtn) clearHistoryBtn.classList.remove("is-hidden");

        const fragment = document.createDocumentFragment();

        safeQuotes.forEach((item, index) => {
            const li = document.createElement("li");
            li.className = "history-card";

            const header = document.createElement("div");
            header.className = "history-card-header";

            const rank = document.createElement("span");
            rank.className = "history-rank";
            rank.textContent = `#${index + 1}`;

            const time = document.createElement("span");
            time.className = "history-time";
            time.appendChild(createIconSvg("clock"));
            time.appendChild(document.createTextNode(item.fetched_at || ""));

            const copyItemBtn = document.createElement("button");
            copyItemBtn.type = "button";
            copyItemBtn.className = "history-copy-btn";
            copyItemBtn.dataset.quote = item.quote_text || "";
            copyItemBtn.dataset.author = item.author || "";
            copyItemBtn.setAttribute("aria-label", `Copy quote by ${item.author || "author"}`);
            copyItemBtn.title = "Copy quote";
            copyItemBtn.appendChild(createIconSvg("copy"));

            header.append(rank, time, copyItemBtn);

            const quoteP = document.createElement("p");
            quoteP.className = "history-quote";
            quoteP.textContent = `\u201C${item.quote_text || ""}\u201D`;

            const authorP = document.createElement("p");
            authorP.className = "history-author";
            authorP.textContent = `\u2014 ${item.author || ""}`;

            li.append(header, quoteP, authorP);
            fragment.appendChild(li);
        });

        historyList.appendChild(fragment);
    }

    /**
     * Fetch a new quote from the Flask /generate endpoint and refresh history.
     */
    async function generateQuote() {
        if (isLoading) {
            return;
        }

        hideBanner();
        setLoadingState(true);

        try {
            const response = await fetch("/generate", {
                method: "GET",
                headers: { Accept: "application/json" },
            });

            let payload = null;
            try {
                payload = await response.json();
            } catch (_jsonErr) {
                throw new Error(
                    "Received an unexpected response from the server. Please try again."
                );
            }

            if (!response.ok || !payload || !payload.success) {
                const friendlyMessage =
                    payload && typeof payload.error === "string"
                        ? payload.error
                        : "Unable to fetch a new quote right now. Please try again.";
                showBanner(friendlyMessage, "error");
                return;
            }

            const status = payload.warning
                ? "unsaved"
                : payload.is_duplicate
                    ? "duplicate"
                    : "saved";

            updateFeaturedQuote(payload.quote, payload.author, payload.fetched_at, status);

            if (Array.isArray(payload.history)) {
                renderHistory(payload.history);
            } else {
                await refreshHistory();
            }

            if (payload.warning) {
                showBanner(payload.warning, "warning");
            } else if (payload.is_duplicate) {
                showToast("This quote was already saved — history unchanged.");
            }
        } catch (error) {
            const message =
                error instanceof TypeError
                    ? "Could not connect to the Flask server. Make sure it is running and try again."
                    : "Unable to generate a quote right now. Your saved history is still safe.";
            showBanner(message, "error");
        } finally {
            setLoadingState(false);
        }
    }

    /**
     * Fetch the latest 10 saved quotes from /history.
     */
    async function refreshHistory() {
        try {
            const response = await fetch("/history", {
                method: "GET",
                headers: { Accept: "application/json" },
            });
            if (!response.ok) return;

            const payload = await response.json();
            if (payload && payload.success && Array.isArray(payload.quotes)) {
                renderHistory(payload.quotes);
            }
        } catch (_err) {
            // Keep existing DOM history intact if refresh fails.
        }
    }

    /**
     * Copy quote text and author to the clipboard with a fallback for older browsers.
     */
    async function copyTextToClipboard(quote, author) {
        if (!quote) return false;
        const formatted = `\u201C${quote}\u201D \u2014 ${author}`;

        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(formatted);
                return true;
            }
        } catch (_err) {
            // Fall through to legacy textarea copy fallback.
        }

        try {
            const textarea = document.createElement("textarea");
            textarea.value = formatted;
            textarea.style.position = "fixed";
            textarea.style.opacity = "0";
            textarea.setAttribute("readonly", "");
            document.body.appendChild(textarea);
            textarea.select();
            const succeeded = document.execCommand("copy");
            document.body.removeChild(textarea);
            return succeeded;
        } catch (_fallbackErr) {
            return false;
        }
    }

    /**
     * Handle clicking the main Copy Quote button.
     */
    async function handleMainCopy() {
        if (!currentQuote.text) return;
        const copied = await copyTextToClipboard(currentQuote.text, currentQuote.author);
        if (!copied) {
            showToast("Could not copy automatically. Please select and copy manually.");
            return;
        }

        if (copyBtn && copyBtnText && copyIcon && checkIcon) {
            copyBtn.classList.add("is-copied");
            copyBtnText.textContent = "Copied!";
            copyIcon.classList.add("is-hidden");
            checkIcon.classList.remove("is-hidden");

            if (copyResetTimer) {
                clearTimeout(copyResetTimer);
            }
            copyResetTimer = setTimeout(() => {
                copyBtn.classList.remove("is-copied");
                copyBtnText.textContent = "Copy Quote";
                copyIcon.classList.remove("is-hidden");
                checkIcon.classList.add("is-hidden");
            }, 2000);
        }

        showToast("Quote copied to clipboard!");
    }

    /**
     * Open the confirmation modal before clearing history.
     */
    function openClearModal() {
        if (!confirmModal) return;
        confirmModal.classList.remove("is-hidden");
        if (cancelClearBtn) {
            cancelClearBtn.focus();
        }
    }

    /**
     * Close the confirmation modal.
     */
    function closeClearModal() {
        if (!confirmModal) return;
        confirmModal.classList.add("is-hidden");
        if (clearHistoryBtn && !clearHistoryBtn.classList.contains("is-hidden")) {
            clearHistoryBtn.focus();
        }
    }

    /**
     * Clear saved history via POST /clear-history after confirmation.
     */
    async function confirmClearHistory() {
        if (confirmClearBtn) {
            confirmClearBtn.disabled = true;
            confirmClearBtn.textContent = "Clearing...";
        }

        try {
            const response = await fetch("/clear-history", {
                method: "POST",
                headers: { Accept: "application/json" },
            });
            const payload = await response.json();

            if (!response.ok || !payload.success) {
                showBanner(
                    payload?.error || "Unable to clear history right now. Please try again.",
                    "error"
                );
                return;
            }

            renderHistory([]);
            if (statusPillEl) {
                statusPillEl.classList.add("is-hidden");
            }
            showToast("Quote history cleared.");
        } catch (_err) {
            showBanner("Could not reach the server to clear history. Please try again.", "error");
        } finally {
            if (confirmClearBtn) {
                confirmClearBtn.disabled = false;
                confirmClearBtn.textContent = "Yes, Clear History";
            }
            closeClearModal();
        }
    }

    // Event Listeners
    if (generateBtn) {
        generateBtn.addEventListener("click", generateQuote);
    }

    if (copyBtn) {
        copyBtn.addEventListener("click", handleMainCopy);
    }

    if (dismissErrorBtn) {
        dismissErrorBtn.addEventListener("click", hideBanner);
    }

    if (historyList) {
        historyList.addEventListener("click", async (event) => {
            const button = event.target.closest(".history-copy-btn");
            if (!button) return;
            const copied = await copyTextToClipboard(
                button.dataset.quote || "",
                button.dataset.author || ""
            );
            showToast(copied ? "Quote copied to clipboard!" : "Could not copy quote.");
        });
    }

    if (clearHistoryBtn) {
        clearHistoryBtn.addEventListener("click", openClearModal);
    }

    if (cancelClearBtn) {
        cancelClearBtn.addEventListener("click", closeClearModal);
    }

    if (confirmClearBtn) {
        confirmClearBtn.addEventListener("click", confirmClearHistory);
    }

    if (confirmModal) {
        confirmModal.addEventListener("click", (event) => {
            if (event.target === confirmModal) {
                closeClearModal();
            }
        });
    }

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && confirmModal && !confirmModal.classList.contains("is-hidden")) {
            closeClearModal();
        }
    });

    // Mobile navigation toggle
    if (navToggle && primaryNav) {
        navToggle.addEventListener("click", () => {
            const isOpen = navToggle.getAttribute("aria-expanded") === "true";
            navToggle.setAttribute("aria-expanded", String(!isOpen));
            primaryNav.classList.toggle("is-open", !isOpen);
        });

        primaryNav.addEventListener("click", (event) => {
            if (event.target.matches(".nav-link")) {
                navToggle.setAttribute("aria-expanded", "false");
                primaryNav.classList.remove("is-open");
            }
        });
    }

    // Expose generateQuote globally for clarity and manual debugging if needed
    window.generateQuote = generateQuote;
})();
