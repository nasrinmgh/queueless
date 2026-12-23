import API_BASE_URL from "./config";
import {
  closeModal as hideModal,
  exitAndNavigate,
  openModal as showModal,
  setMenuOpen,
  showToast,
} from "./ui/motion.js";

(() => {
  // 1. Authentication
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  if (!token || !user || user.role !== "customer") {
    exitAndNavigate("/login/");
    return;
  }

  function handleSessionExpired() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    showModal(document.getElementById("session-expired-modal"));
  }

  // 2. Customer information
  const profileName = document.getElementById("profile-name");
  const mobileProfileName = document.getElementById("mobile-profile-name");
  const profileInitials = document.getElementById("profile-initials");
  const welcomeHeading = document.getElementById("welcome-heading");

  const customerName = user?.name || "Customer";

  const initials = customerName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  if (profileName) profileName.textContent = customerName;
  if (mobileProfileName) mobileProfileName.textContent = customerName;
  if (profileInitials) profileInitials.textContent = initials;
  if (welcomeHeading)
    welcomeHeading.textContent = `Welcome back, ${customerName}`;

  // 3. State
  let requestsData = [];
  let activeFilter = "all";
  let isEmptyPreview = false;
  let activeModalId = null;

  // 4. DOM elements
  const tableWrapper = document.getElementById("requests-table-wrapper");
  const mobileList = document.getElementById("mobile-requests-list");
  const emptyState = document.getElementById("empty-state");
  const tbody = document.getElementById("desktop-requests-tbody");
  const requestsLoadingModal = document.getElementById(
    "requests-loading-modal",
  );

  // 5. Helpers
  function escapeHTML(value) {
    return String(value ?? "").replace(
      /[&<>"']/g,
      (char) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[char],
    );
  }

  function formatDate(value, options = {}) {
    if (!value) return "—";

    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Berlin",
      day: "2-digit",
      month: "short",
      year: "numeric",
      ...options,
    }).format(new Date(value));
  }

  function formatDateRange(from, to) {
    const start = formatDate(from);
    const end = formatDate(to);

    return start === end ? start : `${start} – ${end}`;
  }

  function formatConfirmedDate(value) {
    if (!value) return null;

    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Berlin",
      weekday: "short",
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date(value));
  }

  function normalizeStatus(status) {
    return status ? status : "pending";
  }

  // 6. Status badge
  function getBadgeHtml(status) {
    const map = {
      pending: {
        bg: "bg-status-pending-container text-on-status-pending-container",
        dot: "bg-status-pending",
      },
      confirmed: {
        bg: "bg-status-confirmed-container text-on-status-confirmed-container",
        dot: "bg-status-confirmed",
      },
      waitlisted: {
        bg: "bg-status-waitlisted-container text-on-status-waitlisted-container",
        dot: "bg-status-waitlisted",
      },
      rejected: {
        bg: "bg-status-rejected-container text-on-status-rejected-container",
        dot: "bg-status-rejected",
      },
      cancelled: {
        bg: "bg-status-cancelled-container text-on-status-cancelled-container",
        dot: "bg-status-cancelled",
      },
    };

    const cfg = map[status] || map.pending;

    return `
    <span role="status" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm ${cfg.bg} border border-outline-variant font-label text-label-sm whitespace-nowrap">
      <span class="w-1.5 h-1.5 rounded-full ${cfg.dot}" aria-hidden="true"></span>
      <span>${status}</span>
    </span>
  `;
  }

  function getCancelLabel(status) {
    if (status === "confirmed") return "Cancel appointment";
    if (status === "pending" || status === "waitlisted") {
      return "Cancel request";
    }

    return null;
  }

  // 7. Fetch customer requests
  async function fetchRequests() {
    showModal(requestsLoadingModal);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/appointments/my-requests`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.status === 401) {
        handleSessionExpired();
        return;
      }

      if (!response) return;

      if (!response.ok) {
        throw new Error("Could not load appointment requests.");
      }

      const data = await response.json();

      requestsData = data.map((item) => ({
        id: item.id,
        business: item.business_name || "Unknown business",
        location: item.business_address || "Address not provided",
        service: item.service_type,
        description: item.description,
        preferredRange: formatDateRange(
          item.preferred_date_from,
          item.preferred_date_to,
        ),
        confirmedDate:
          item.status === "confirmed"
            ? formatConfirmedDate(item.appointment_at)
            : null,
        createdDate: formatDate(item.created_at),
        status: normalizeStatus(item.status),
      }));

      render();
    } catch (error) {
      console.error("Fetch requests error:", error);

      if (emptyState) {
        emptyState.classList.remove("hidden");
        emptyState.querySelector("h3").textContent = "Unable to load requests";
        emptyState.querySelector("p").textContent =
          "Please refresh the page and try again.";
      }

      tableWrapper?.classList.add("hidden");
      mobileList?.classList.add("hidden");
    } finally {
      hideModal(requestsLoadingModal);
    }
  }

  // 8. Summary counts
  function updateCounts() {
    document.getElementById("count-pending").textContent = requestsData.filter(
      (r) => r.status === "pending",
    ).length;

    document.getElementById("count-confirmed").textContent =
      requestsData.filter((r) => r.status === "confirmed").length;

    document.getElementById("count-waitlisted").textContent =
      requestsData.filter((r) => r.status === "waitlisted").length;
  }

  // 9. Render requests
  function render() {
    updateCounts();

    const filtered = isEmptyPreview
      ? []
      : requestsData.filter(
          (r) => activeFilter === "all" || r.status === activeFilter,
        );

    if (filtered.length === 0) {
      if (tbody) tbody.innerHTML = "";
      if (mobileList) mobileList.innerHTML = "";
      tableWrapper?.classList.add("hidden");
      mobileList?.classList.add("hidden");
      emptyState?.classList.remove("hidden");
      return;
    }

    emptyState?.classList.add("hidden");
    tableWrapper?.classList.remove("hidden");
    mobileList?.classList.remove("hidden");

    // Desktop table
    if (tbody) {
      tbody.innerHTML = filtered
        .map((req) => {
          const cancelLabel = getCancelLabel(req.status);

          const dateDisplay = req.confirmedDate
            ? `
          <div class="flex flex-col">
            <span class="font-mono text-mono-sm text-status-confirmed tabular-nums">
              ${escapeHTML(req.confirmedDate)}
            </span>
            <span class="font-mono text-mono-sm text-on-surface-variant tabular-nums">
              Pref: ${escapeHTML(req.preferredRange)}
            </span>
          </div>
        `
            : `
          <span class="font-mono text-mono-sm text-on-surface-variant tabular-nums">
            ${escapeHTML(req.preferredRange)}
          </span>
        `;

          const cancelBtn = cancelLabel
            ? `
          <button type="button" data-action="cancel" data-id="${req.id}"
            class="font-label text-label-sm text-status-rejected hover:underline underline-offset-4 ml-3">
            ${cancelLabel}
          </button>
        `
            : "";

          return `
        <tr class="hover:bg-surface-container transition-colors duration-state-change">
          <td class="px-gutter-lg py-4">
            <div class="flex flex-col">
              <span class="font-title text-title-md text-on-surface">${escapeHTML(req.business)}</span>
              <span class="font-mono text-mono-sm text-on-surface-variant">${escapeHTML(req.location)}</span>
            </div>
          </td>

          <td class="px-gutter-md py-4 font-body text-body-md text-on-surface-variant max-w-[220px]">
            ${escapeHTML(req.service)}
          </td>

          <td class="px-gutter-md py-4">${dateDisplay}</td>

          <td class="px-gutter-md py-4 font-mono text-mono-sm text-on-surface-variant tabular-nums">
            ${escapeHTML(req.createdDate)}
          </td>

          <td class="px-gutter-md py-4">${getBadgeHtml(req.status)}</td>

          <td class="px-gutter-lg py-4 text-right whitespace-nowrap">
            <button type="button" data-action="details" data-id="${req.id}"
              class="font-label text-label-sm text-on-surface hover:text-primary underline decoration-outline-variant underline-offset-4">
              View details
            </button>
            ${cancelBtn}
          </td>
        </tr>
      `;
        })
        .join("");
    }

    // Mobile cards
    if (mobileList) {
      mobileList.innerHTML = filtered
        .map((req, index) => {
          const cancelLabel = getCancelLabel(req.status);

          const confirmedLine = req.confirmedDate
            ? `
          <div class="flex items-center justify-between gap-2">
            <span class="font-label text-label-sm text-on-surface-variant">Confirmed</span>
            <span class="font-mono text-mono-sm text-status-confirmed tabular-nums">
              ${escapeHTML(req.confirmedDate)}
            </span>
          </div>
        `
            : "";

          const cancelBtn = cancelLabel
            ? `
          <button type="button" data-action="cancel" data-id="${req.id}"
            class="flex-1 py-2 px-3 rounded border border-outline-variant bg-surface font-label text-label-sm text-status-rejected">
            ${cancelLabel}
          </button>
        `
            : "";

          return `
        <article class="mobile-card list-in bg-surface-container-low border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-md" style="--i: ${index}">
          <div class="flex items-start justify-between gap-gutter-sm">
            <div>
              <h3 class="font-title text-title-md text-on-surface">${escapeHTML(req.business)}</h3>
              <p class="font-mono text-mono-sm text-on-surface-variant">${escapeHTML(req.location)}</p>
            </div>
            ${getBadgeHtml(req.status)}
          </div>

          <p class="font-body text-body-md text-on-surface-variant">
            ${escapeHTML(req.service)}
          </p>

          <div class="pt-gutter-sm border-t border-outline-variant flex flex-col gap-1.5">
            ${confirmedLine}

            <div class="flex items-center justify-between gap-2">
              <span class="font-label text-label-sm text-on-surface-variant">Preferred</span>
              <span class="font-mono text-mono-sm text-on-surface tabular-nums">
                ${escapeHTML(req.preferredRange)}
              </span>
            </div>

            <div class="flex items-center justify-between gap-2">
              <span class="font-label text-label-sm text-on-surface-variant">Requested</span>
              <span class="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                ${escapeHTML(req.createdDate)}
              </span>
            </div>
          </div>

          <div class="pt-gutter-sm border-t border-outline-variant flex items-center gap-gutter-sm">
            <button type="button" data-action="details" data-id="${req.id}"
              class="flex-1 py-2 px-3 rounded border border-outline-variant bg-surface font-label text-label-sm text-on-surface">
              View details
            </button>
            ${cancelBtn}
          </div>
        </article>
      `;
        })
        .join("");
    }
  }

  // 10. Request details modal
  function openDetailsModal(id) {
    const req = requestsData.find((r) => r.id === Number(id));
    if (!req) return;

    activeModalId = req.id;

    document.getElementById("modal-business").textContent = req.business;
    document.getElementById("modal-location").textContent = req.location;
    document.getElementById("modal-status-badge").innerHTML = getBadgeHtml(
      req.status,
    );
    document.getElementById("modal-service").textContent = req.service;
    document.getElementById("modal-preferred").textContent = req.preferredRange;
    document.getElementById("modal-created").textContent = req.createdDate;

    const confirmedRow = document.getElementById("modal-confirmed-row");
    const confirmedValue = document.getElementById("modal-confirmed");

    if (req.confirmedDate) {
      confirmedRow.classList.remove("hidden");
      confirmedValue.textContent = req.confirmedDate;
    } else {
      confirmedRow.classList.add("hidden");
    }

    const cancelBtn = document.getElementById("modal-cancel-action");
    const cancelLabel = getCancelLabel(req.status);
    cancelBtn.classList.toggle("hidden", !cancelLabel);

    showModal(document.getElementById("details-modal"), {
      onDismiss: closeDetailsModal,
    });
  }

  function closeDetailsModal() {
    activeModalId = null;
    hideModal(document.getElementById("details-modal"));
  }
  // 11. Cancel request

  let pendingCancelId = null;

  const cancelModal = document.getElementById("cancel-confirm-modal");
  const keepRequestBtn = document.getElementById("keep-request-btn");
  const confirmCancelBtn = document.getElementById("confirm-cancel-btn");
  const successModal = document.getElementById("cancel-success-modal");
  const successCloseBtn = document.getElementById("cancel-success-close");

  function openSuccessModal() {
    showModal(successModal);
  }

  function closeSuccessModal() {
    hideModal(successModal);
  }

  successCloseBtn.addEventListener("click", closeSuccessModal);
  // Open confirmation modal
  function cancelRequest(requestId) {
    pendingCancelId = requestId;
    showModal(cancelModal, { onDismiss: closeCancelModal });
  }

  // Close confirmation modal
  function closeCancelModal() {
    pendingCancelId = null;
    hideModal(cancelModal);
  }

  // Keep request
  keepRequestBtn.addEventListener("click", closeCancelModal);

  // Confirm cancellation

  confirmCancelBtn.addEventListener("click", async () => {
    if (!pendingCancelId) return;

    const requestId = pendingCancelId;
    confirmCancelBtn.disabled = true;

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/appointments/${requestId}/cancel`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await response.json();

      if (response.status === 401) {
        handleSessionExpired();
        return;
      }

      if (!response.ok) {
        throw new Error(data.error || "Failed to cancel request.");
      }

      closeCancelModal();
      await fetchRequests();
      openSuccessModal();
    } catch (error) {
      console.error(error);
      showToast(
        "We couldn't cancel your appointment. Please refresh the page to check its status, then try again.",
        { type: "error", duration: 5000 },
      );
    } finally {
      confirmCancelBtn.disabled = false;
    }
  });

  // 12. Table and card actions
  document.addEventListener("click", (event) => {
    const actionBtn = event.target.closest("[data-action]");
    if (!actionBtn) return;

    const id = actionBtn.dataset.id;
    const action = actionBtn.dataset.action;

    if (action === "details") openDetailsModal(id);
    if (action === "cancel") cancelRequest(id);
  });

  // 13. Filters
  document.querySelectorAll(".req-filter-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      activeFilter = tab.dataset.filter.toLowerCase();
      isEmptyPreview = false;

      const previewLabel = document.querySelector("#toggle-empty-preview span");

      if (previewLabel) previewLabel.textContent = "Preview empty state";

      document.querySelectorAll(".req-filter-tab").forEach((item) => {
        const active = item === tab;

        item.setAttribute("aria-selected", active ? "true" : "false");

        item.classList.toggle("bg-secondary", active);
        item.classList.toggle("text-on-secondary", active);
        item.classList.toggle("text-on-surface-variant", !active);
      });

      render();
    });
  });

  // 14. Empty state preview
  const emptyToggleBtn = document.getElementById("toggle-empty-preview");

  emptyToggleBtn?.addEventListener("click", () => {
    isEmptyPreview = !isEmptyPreview;

    const label = emptyToggleBtn.querySelector("span");
    if (label) {
      label.textContent = isEmptyPreview
        ? "Show requests"
        : "Preview empty state";
    }

    render();
  });

  // 15. Profile dropdown
  const profileMenuBtn = document.getElementById("profile-menu-btn");
  const profileDropdown = document.getElementById("profile-dropdown");
  const profileLink = document.getElementById("profile-link");
  const profileModal = document.getElementById("profile-modal");
  const profileModalInitials = document.getElementById("profile-modal-initials");
  const customerProfileName = document.getElementById("customer-profile-name");
  const customerProfileEmail = document.getElementById("customer-profile-email");

  profileMenuBtn?.addEventListener("click", () => {
    setMenuOpen(profileMenuBtn, profileDropdown);
  });

  function openProfileModal() {
    if (customerProfileName) customerProfileName.textContent = customerName;
    if (customerProfileEmail) {
      customerProfileEmail.textContent = user?.email || "Not provided";
    }
    if (profileModalInitials) profileModalInitials.textContent = initials || "--";

    setMenuOpen(profileMenuBtn, profileDropdown, false);
    showModal(profileModal, { onDismiss: closeProfileModal });
  }

  function closeProfileModal() {
    hideModal(profileModal);
  }

  profileLink?.addEventListener("click", (event) => {
    event.preventDefault();
    openProfileModal();
  });

  document
    .getElementById("close-profile-modal-btn")
    ?.addEventListener("click", closeProfileModal);
  document
    .getElementById("profile-modal-done-btn")
    ?.addEventListener("click", closeProfileModal);

  document.addEventListener("click", (event) => {
    if (
      profileMenuBtn &&
      profileDropdown &&
      !profileMenuBtn.contains(event.target) &&
      !profileDropdown.contains(event.target)
    ) {
      setMenuOpen(profileMenuBtn, profileDropdown, false);
    }
  });

  // 16. Mobile navigation
  const mobileNavToggle = document.getElementById("mobile-nav-toggle");
  const mobileNav = document.getElementById("mobile-nav");

  mobileNavToggle?.addEventListener("click", () => {
    setMenuOpen(mobileNavToggle, mobileNav);
  });

  document.addEventListener("click", (event) => {
    if (
      mobileNavToggle &&
      mobileNav &&
      !mobileNavToggle.contains(event.target) &&
      !mobileNav.contains(event.target)
    ) {
      setMenuOpen(mobileNavToggle, mobileNav, false);
    }
  });

  // 17. Logout
  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    exitAndNavigate("/login/");
  }

  // Close profile dropdown before leaving when clicking logout
  profileDropdown?.querySelectorAll("a, button").forEach((item) => {
    item.addEventListener("click", () => {
      setMenuOpen(profileMenuBtn, profileDropdown, false);
    });
  });

  document.getElementById("logout-btn")?.addEventListener("click", logout);
  document
    .getElementById("mobile-logout-btn")
    ?.addEventListener("click", logout);

  // 18. Modal buttons
  document
    .getElementById("close-modal-btn")
    ?.addEventListener("click", closeDetailsModal);
  document
    .getElementById("modal-done-btn")
    ?.addEventListener("click", closeDetailsModal);

  document
    .getElementById("modal-cancel-action")
    ?.addEventListener("click", () => {
      if (activeModalId === null) return;

      cancelRequest(activeModalId);
    });

  // 19. Initial load
  fetchRequests();
})();
