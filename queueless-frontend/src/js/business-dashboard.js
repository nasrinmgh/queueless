import API_BASE_URL from "./config.js";
import {
  animateIn,
  closeModal as hideModal,
  exitAndNavigate,
  openModal as showModal,
  setMenuOpen,
  showToast,
  swapViews,
} from "./ui/motion.js";

// =====================================
// QueueLess - Business Dashboard
// Navigation
// =====================================
(() => {
  const sidebar = document.getElementById("business-sidebar");
  const sidebarBackdrop = document.getElementById("sidebar-backdrop");

  const openSidebarBtn = document.getElementById("open-sidebar-btn");
  const closeSidebarBtn = document.getElementById("close-sidebar-btn");

  const profileBtn = document.getElementById("owner-profile-btn");
  const profileMenu = document.getElementById("owner-profile-menu");

  const navButtons = document.querySelectorAll(".sidebar-nav-btn");

  // Dashboard sections
  const summarySection = document.getElementById("summary-cards-section");
  const requestsSection = document.getElementById("requests-section");
  const profilePanel = document.getElementById("profile-panel");
  const settingsPanel = document.getElementById("settings-panel");
  const viewAllBtn = document.getElementById("jump-all-btn");

  // Page headings
  const pageHeading = document.getElementById("page-heading");
  const pageSubtitle = document.getElementById("page-subtitle");

  // =====================================
  // Navigation Configuration
  // =====================================

  const pageContent = {
    overview: {
      heading: "Overview",
      subtitle: "Review your workshop activity and recent requests.",
      showSummary: true,
      showRequests: true,
      filter: "all",
    },

    incoming: {
      heading: "Incoming Requests",
      subtitle: "Review appointment requests waiting for your decision.",
      showSummary: false,
      showRequests: true,
      filter: "pending",
    },

    all: {
      heading: "All Requests",
      subtitle: "View and manage all appointment requests.",
      showSummary: false,
      showRequests: true,
      filter: "all",
    },

    profile: {
      heading: "Business Profile",
      subtitle: "Manage your business information.",
      showSummary: false,
      showRequests: false,
    },

    settings: {
      heading: "Settings",
      subtitle: "Manage your dashboard settings.",
      showSummary: false,
      showRequests: false,
    },
  };

  // =====================================
  // Handle Session Expires
  // =====================================

  function handleSessionExpired() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    showModal(document.getElementById("session-expired-modal"));
  }

  // =====================================
  // Change Active Navigation
  // =====================================

  function updateActiveNavigation(section) {
    navButtons.forEach((button) => {
      const isActive = button.dataset.nav === section;

      button.classList.toggle("is-active", isActive);
      button.classList.toggle("bg-surface-container", isActive);
      button.classList.toggle("border-outline-variant", isActive);
      button.classList.toggle("text-on-surface", isActive);

      button.classList.toggle("text-on-surface-variant", !isActive);
      button.classList.toggle("border-transparent", !isActive);

      const icon = button.querySelector(".material-symbols-outlined");

      if (icon) {
        icon.classList.toggle("text-primary", isActive);
      }
    });
  }

  // =====================================
  // Show Dashboard Section
  // =====================================

  function setSection(section) {
    const page = pageContent[section];

    if (!page) return;
    activeSection = section;
    // Update active navigation
    updateActiveNavigation(section);

    // Update heading and subtitle
    pageHeading.textContent = page.heading;
    pageSubtitle.textContent = page.subtitle;

    // Show or hide dashboard sections
    summarySection.classList.toggle("hidden", !page.showSummary);
    requestsSection.classList.toggle("hidden", !page.showRequests);
    viewAllBtn.classList.toggle(
      "hidden",
      !page.showRequests || section === "all",
    );
    profilePanel.classList.toggle("hidden", section !== "profile");
    settingsPanel.classList.toggle("hidden", section !== "settings");

    if (page.showSummary) animateIn(summarySection);
    if (page.showRequests) animateIn(requestsSection);
    if (section === "profile") animateIn(profilePanel);
    if (section === "settings") animateIn(settingsPanel);

    if (section === "profile") {
      fetchBusinessProfile();
    }

    // Apply request filter when navigating
    if (page.filter) {
      setRequestFilter(page.filter);
    }

    // Close profile dropdown
    closeProfileMenu();

    // Close mobile sidebar
    closeSidebar();
  }

  // =====================================
  // Sidebar Navigation Clicks
  // =====================================

  navButtons.forEach((button) => {
    button.addEventListener("click", () => {
      setSection(button.dataset.nav);
    });
  });

  // View All Requests button
  document.getElementById("jump-all-btn").addEventListener("click", () => {
    setSection("all");
  });

  // =====================================
  // Profile Dropdown
  // =====================================

  function closeProfileMenu() {
    setMenuOpen(profileBtn, profileMenu, false);
  }

  profileBtn.addEventListener("click", (event) => {
    event.stopPropagation();

    setMenuOpen(profileBtn, profileMenu);
  });

  // Profile dropdown shortcuts
  document.querySelectorAll("[data-nav-shortcut]").forEach((button) => {
    button.addEventListener("click", () => {
      setSection(button.dataset.navShortcut);
    });
  });

  // Close dropdown when clicking outside
  document.addEventListener("click", (event) => {
    if (
      !profileMenu.contains(event.target) &&
      !profileBtn.contains(event.target)
    ) {
      closeProfileMenu();
    }
  });

  // =====================================
  // Mobile Sidebar
  // =====================================

  function openSidebar() {
    sidebar.classList.add("is-open");
    sidebarBackdrop.classList.add("is-open");
    openSidebarBtn.setAttribute("aria-expanded", "true");
  }

  function closeSidebar() {
    sidebar.classList.remove("is-open");
    sidebarBackdrop.classList.remove("is-open");
    openSidebarBtn.setAttribute("aria-expanded", "false");
  }

  openSidebarBtn.addEventListener("click", openSidebar);

  closeSidebarBtn.addEventListener("click", closeSidebar);

  sidebarBackdrop.addEventListener("click", closeSidebar);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && sidebar.classList.contains("is-open")) {
      closeSidebar();
      openSidebarBtn.focus({ preventScroll: true });
    }
  });

  // =====================================
  // Request Filter Placeholder
  // =====================================

  // =====================================
  // Requests - API & Rendering
  // =====================================

  let requests = [];
  let activeFilter = "all";
  let activeSection = "overview";
  const requestsLoadingModal = document.getElementById(
    "requests-loading-modal",
  );

  // Authentication
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  if (!token || !user || user.role !== "business") {
    exitAndNavigate("/login/");
    return;
  }

  // Convert API date to local date
  function formatDate(dateValue) {
    if (!dateValue) return "—";

    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Berlin",
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(dateValue));
  }

  // Convert API date to YYYY-MM-DD for date inputs
  function toLocalDateInput(dateValue) {
    const date = new Date(dateValue);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }

  // Prevent HTML injection in customer-provided text
  function escapeHTML(value = "") {
    return String(value).replace(
      /[&<>"']/g,
      (char) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#039;",
        })[char],
    );
  }

  // Status badge

  function getBadge(status) {
    const labels = {
      pending: "pending",
      confirmed: "confirmed",
      waitlisted: "waitlisted",
      rejected: "rejected",
      cancelled: "cancelled",
    };

    const styles = {
      pending: "bg-status-pending-container text-on-status-pending-container",
      confirmed:
        "bg-status-confirmed-container text-on-status-confirmed-container",
      waitlisted:
        "bg-status-waitlisted-container text-on-status-waitlisted-container",
      rejected:
        "bg-status-rejected-container text-on-status-rejected-container",
      cancelled:
        "bg-status-cancelled-container text-on-status-cancelled-container",
    };

    const dots = {
      pending: "bg-status-pending",
      confirmed: "bg-status-confirmed",
      waitlisted: "bg-status-waitlisted",
      rejected: "bg-status-rejected",
      cancelled: "bg-status-cancelled",
    };

    return `
    <span role="status" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm ${styles[status]} border border-outline-variant font-label text-label-sm whitespace-nowrap">
      <span class="w-1.5 h-1.5 rounded-full ${dots[status]}" aria-hidden="true"></span>
      <span>${labels[status] || "Pending"}</span>
    </span>
  `;
  }

  // Fetch requests from backend
  async function fetchBusinessRequests() {
    showModal(requestsLoadingModal);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/appointments/business-requests`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response) return;

      if (response.status === 401) {
        handleSessionExpired();
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to load business requests");
      }

      requests = await response.json();

      if (requests) {
        renderRequests();
      }
    } catch (error) {
      console.error(error);
    } finally {
      hideModal(requestsLoadingModal);
    }
  }

  // Update summary cards
  function updateStats() {
    document.getElementById("stat-pending").textContent = requests.filter(
      (r) => r.status === "pending",
    ).length;

    document.getElementById("stat-confirmed").textContent = requests.filter(
      (r) => r.status === "confirmed",
    ).length;

    document.getElementById("stat-waitlisted").textContent = requests.filter(
      (r) => r.status === "waitlisted",
    ).length;

    document.getElementById("stat-rejected").textContent = requests.filter(
      (r) => r.status === "rejected",
    ).length;

    document.getElementById("sidebar-pending-badge").textContent =
      requests.filter((r) => r.status === "pending").length;
  }

  // Render desktop table and mobile cards
  function renderRequests() {
    updateStats();

    let filteredRequests = requests;

    if (activeSection === "incoming") {
      filteredRequests = requests.filter(
        (request) => request.status === "pending",
      );
    } else if (activeFilter !== "all") {
      filteredRequests = requests.filter(
        (request) => request.status === activeFilter,
      );
    }

    if (activeSection === "overview") {
      filteredRequests = filteredRequests.slice(0, 6);
    }

    document.getElementById("requests-count-pill").textContent =
      filteredRequests.length;

    const tbody = document.getElementById("biz-desktop-tbody");
    const mobileList = document.getElementById("biz-mobile-list");

    tbody.innerHTML = "";
    mobileList.innerHTML = "";

    if (filteredRequests.length === 0) {
      const emptyMessage =
        requests.length === 0
          ? "No requests yet."
          : "No requests match this filter.";

      tbody.innerHTML = `
  <tr>
    <td colspan="6" class="px-gutter-lg py-12 text-center">
      <div class="flex flex-col items-center gap-gutter-md">
        <span class="empty-state__icon material-symbols-outlined text-[28px] text-on-surface-variant" aria-hidden="true">
          event_busy
        </span>

        <h3 class="font-headline text-headline-md text-on-surface">
          ${emptyMessage}
        </h3>
      </div>
    </td>
  </tr>
`;
      mobileList.innerHTML = `
  <div class="empty-state bg-surface-container-low border border-outline-variant rounded px-gutter-lg py-12 flex flex-col items-center gap-gutter-md text-center">

    <span class="empty-state__icon material-symbols-outlined text-[28px] text-on-surface-variant" aria-hidden="true">
      event_busy
    </span>

    <h3 class="font-headline text-headline-md text-on-surface">
      ${emptyMessage}
    </h3>

  </div>
`;

      return;
    }

    filteredRequests.forEach((request, index) => {
      const id = request.id;
      const customer = escapeHTML(
        request.customer_name || `Customer #${request.customer_id}`,
      );
      const service = escapeHTML(request.service_type);
      const preferredDate = `${formatDate(request.preferred_date_from)} – ${formatDate(request.preferred_date_to)}`;
      const submitted = formatDate(request.created_at);
      const isPending = request.status === "pending";

      // Desktop row
      tbody.innerHTML += `
      <tr class="${isPending ? "bg-surface-container/60" : ""} hover:bg-surface-container transition-colors duration-state-change">
        <td class="px-gutter-lg py-4 font-title text-title-md text-on-surface whitespace-nowrap">
          ${customer}
        </td>

        <td class="px-gutter-md py-4 font-body text-body-md text-on-surface-variant max-w-[240px]">
          ${service}
        </td>

        <td class="px-gutter-md py-4 font-mono text-mono-sm text-on-surface">
          ${preferredDate}
        </td>

        <td class="px-gutter-md py-4 font-mono text-mono-sm text-on-surface-variant">
          ${submitted}
        </td>

        <td class="px-gutter-md py-4">
          ${getBadge(request.status)}
        </td>

        <td class="px-gutter-lg py-3.5 text-right whitespace-nowrap">
          ${
            isPending
              ? `
                <button type="button" data-quick-confirm="${id}"
                  class="px-2.5 py-1 rounded bg-primary text-on-primary font-label text-label-sm">
                  Confirm
                </button>
                <button type="button" data-open-request="${id}"
                  class="px-2.5 py-1 rounded border border-outline-variant bg-surface text-on-surface font-label text-label-sm">
                  Review
                </button>
              `
              : `
                <button type="button" data-open-request="${id}"
                  class="font-label text-label-sm text-on-surface underline">
                  View details
                </button>
              `
          }
        </td>
      </tr>
    `;

      // Mobile card
      mobileList.innerHTML += `
      <article class="mobile-card list-in bg-surface-container-low border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-sm" style="--i: ${index}">

        <div class="flex items-start justify-between gap-2">
          <h3 class="font-title text-title-md text-on-surface">
            ${customer}
          </h3>
          ${getBadge(request.status)}
        </div>

        <p class="font-body text-body-md text-on-surface-variant">
          ${service}
        </p>

        <div class="text-mono-sm font-mono text-on-surface-variant">
          Pref: ${preferredDate}
        </div>

        <div class="pt-gutter-sm border-t border-outline-variant">
          <button type="button" data-open-request="${id}"
            class="w-full py-2 px-3 rounded border border-outline-variant bg-surface font-label text-label-sm text-on-surface">
            View details
          </button>
        </div>

      </article>
    `;
    });
  }

  let openRequestId = null;

  // Show or hide confirmation date form
  function showConfirmScheduleBox(show) {
    const box = document.getElementById("biz-confirm-schedule-box");
    const actions = document.getElementById("biz-modal-actions");
    const error = document.getElementById("biz-confirm-error");

    error.classList.add("hidden");

    box.classList.toggle("hidden", !show);
    actions.classList.toggle("hidden", show);

    if (show) animateIn(box);
  }

  // Open request details
  function openDetailModal(id, startInConfirmMode = false) {
    const request = requests.find((r) => r.id === Number(id));

    if (!request) return;

    openRequestId = request.id;

    document.getElementById("biz-modal-id").textContent = `REQ-${request.id}`;

    document.getElementById("biz-modal-title").textContent =
      request.customer_name || `Customer #${request.customer_id}`;

    document.getElementById("biz-modal-badge").innerHTML = getBadge(
      request.status,
    );

    document.getElementById("biz-modal-service").textContent =
      request.service_type;

    document.getElementById("biz-modal-notes").textContent =
      request.description || "No additional notes.";

    document.getElementById("biz-modal-preferred").textContent =
      `${formatDate(request.preferred_date_from)} – ${formatDate(request.preferred_date_to)}`;

    document.getElementById("biz-modal-submitted").textContent = formatDate(
      request.created_at,
    );

    // Show assigned appointment if confirmed
    const confirmedBox = document.getElementById("biz-modal-confirmed-box");

    if (request.status === "confirmed" && request.appointment_at) {
      confirmedBox.classList.remove("hidden");

      document.getElementById("biz-modal-confirmed-slot").textContent =
        new Date(request.appointment_at).toLocaleString("en-GB", {
          timeZone: "Europe/Berlin",
        });
    } else {
      confirmedBox.classList.add("hidden");
    }

    // Decision buttons
    const decisionGroup = document.getElementById("biz-decision-group");
    const confirmTrigger = document.getElementById("modal-confirm-trigger");
    const waitlistTrigger = document.getElementById("modal-waitlist-trigger");
    const rejectTrigger = document.getElementById("modal-reject-trigger");

    if (request.status === "pending") {
      decisionGroup.classList.remove("hidden");
      confirmTrigger.classList.remove("hidden");
      waitlistTrigger.classList.remove("hidden");
      rejectTrigger.classList.remove("hidden");
    } else if (request.status === "waitlisted") {
      decisionGroup.classList.remove("hidden");
      confirmTrigger.classList.remove("hidden");
      waitlistTrigger.classList.add("hidden");
      rejectTrigger.classList.remove("hidden");
    } else {
      decisionGroup.classList.add("hidden");
    }

    // Set preferred date range
    const dateInput = document.getElementById("confirm-date-input");

    const startDate = toLocalDateInput(request.preferred_date_from);
    const endDate = toLocalDateInput(request.preferred_date_to);

    dateInput.min = startDate;
    dateInput.max = endDate;
    dateInput.value = startDate;

    document.getElementById("confirm-time-input").value = "10:00";

    document.getElementById("biz-confirm-range-hint").textContent =
      `${formatDate(request.preferred_date_from)} – ${formatDate(request.preferred_date_to)}`;

    const canConfirm =
      request.status === "pending" || request.status === "waitlisted";

    showConfirmScheduleBox(canConfirm && startInConfirmMode);

    showModal(document.getElementById("biz-detail-modal"), {
      onDismiss: closeDetailModal,
    });
  }

  // Close modal
  function closeDetailModal() {
    openRequestId = null;

    showConfirmScheduleBox(false);

    hideModal(document.getElementById("biz-detail-modal"));
  }

  // Update request status through API
  async function updateRequestStatus(status, appointmentAt = null) {
    if (!openRequestId) return;

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/appointments/${openRequestId}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status,
            appointment_at: appointmentAt,
          }),
        },
      );

      const result = await response.json();

      if (response.status === 401) {
        handleSessionExpired();
        return;
      }

      if (!response.ok) {
        throw new Error(result.error || "Failed to update request");
      }

      closeDetailModal();

      await fetchBusinessRequests();
    } catch (error) {
      console.error(error);
      showToast(
        "We couldn't update the request. Please refresh to check its status, then try again.",
        { type: "error", duration: 5000 },
      );
    }
  }

  // Open modal from desktop and mobile request buttons
  document.addEventListener("click", (event) => {
    const openButton = event.target.closest("[data-open-request]");
    const quickButton = event.target.closest("[data-quick-confirm]");

    if (openButton) {
      openDetailModal(openButton.dataset.openRequest);
    }

    if (quickButton) {
      openDetailModal(quickButton.dataset.quickConfirm, true);
    }
  });

  // Confirm button opens date form
  document
    .getElementById("modal-confirm-trigger")
    .addEventListener("click", () => {
      showConfirmScheduleBox(true);
    });

  // Back button
  document
    .getElementById("cancel-confirm-schedule")
    .addEventListener("click", () => {
      showConfirmScheduleBox(false);
    });

  // Submit appointment date and time
  document
    .getElementById("submit-confirm-schedule")
    .addEventListener("click", () => {
      const request = requests.find((r) => r.id === openRequestId);

      if (!request) return;

      const date = document.getElementById("confirm-date-input").value;
      const time = document.getElementById("confirm-time-input").value;

      const error = document.getElementById("biz-confirm-error");

      const startDate = toLocalDateInput(request.preferred_date_from);
      const endDate = toLocalDateInput(request.preferred_date_to);

      if (!date || date < startDate || date > endDate || !time) {
        error.classList.remove("hidden");
        return;
      }

      error.classList.add("hidden");

      const appointmentAt = new Date(`${date}T${time}`).toISOString();

      updateRequestStatus("confirmed", appointmentAt);
    });

  // Waitlist and Reject buttons
  document.querySelectorAll(".decision-btn").forEach((button) => {
    button.addEventListener("click", () => {
      updateRequestStatus(button.dataset.decision);
    });
  });

  // Close modal buttons
  document
    .getElementById("biz-close-modal")
    .addEventListener("click", closeDetailModal);

  document
    .getElementById("biz-modal-done")
    .addEventListener("click", closeDetailModal);

  // Filter buttons
  function setRequestFilter(filter) {
    activeFilter = filter;

    document.querySelectorAll(".biz-filter-tab").forEach((tab) => {
      const isActive = tab.dataset.filter === filter;

      tab.setAttribute("aria-selected", String(isActive));
      tab.classList.toggle("bg-secondary", isActive);
      tab.classList.toggle("text-on-secondary", isActive);
      tab.classList.toggle("text-on-surface-variant", !isActive);
    });

    renderRequests();
  }
  document.querySelectorAll(".biz-filter-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      setRequestFilter(tab.dataset.filter);
    });
  });
  // Load requests when dashboard opens
  fetchBusinessRequests();

  // =====================================
  // Logout
  // =====================================

  const logoutBtn = document.getElementById("logout-btn");
  const mobileLogoutBtn = document.getElementById("mobile-logout-btn");

  function logout(event) {
    event?.preventDefault();

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    exitAndNavigate("/login/");
  }

  logoutBtn?.addEventListener("click", logout);
  mobileLogoutBtn?.addEventListener("click", logout);
  // =====================================
  // Initial Page
  // =====================================

  setSection("overview");

  // =====================================
  // Business Profile - API & Form
  // =====================================

  const profileFields = {
    name: document.getElementById("input-biz-name"),
    phone: document.getElementById("input-biz-phone"),
    service_category: document.getElementById("input-biz-category"),
    working_hours: document.getElementById("input-biz-hours"),
    address: document.getElementById("input-biz-address"),
    description: document.getElementById("input-biz-description"),
  };

  const profileView = {
    name: document.getElementById("view-biz-name"),
    phone: document.getElementById("view-biz-phone"),
    service_category: document.getElementById("view-biz-category"),
    working_hours: document.getElementById("view-biz-hours"),
    address: document.getElementById("view-biz-address"),
    description: document.getElementById("view-biz-description"),
  };

  const profileReadonly = document.getElementById("profile-readonly");
  const profileForm = document.getElementById("profile-edit-form");

  const editProfileBtn = document.getElementById("edit-profile-btn");
  const cancelProfileBtn = document.getElementById("cancel-profile-btn");

  // Load business profile
  async function fetchBusinessProfile() {
    try {
      const response = await fetch(`${API_BASE_URL}/api/businesses/profile`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (response.status === 401) {
        handleSessionExpired();
        return;
      }

      if (!response.ok) {
        throw new Error(result.error || "Failed to load profile");
      }

      // Update header
      document.getElementById("header-biz-name").textContent =
        result.name || "Business Name";

      document.getElementById("header-biz-address").textContent = result.address
        ? `· ${result.address}`
        : "";

      // Update profile menu
      document.getElementById("owner-display-name").textContent =
        result.name || "Business Name";

      document.getElementById("owner-menu-name").textContent =
        result.name || "Business Name";

      document.getElementById("owner-menu-email").textContent =
        result.email || "";

      // Generate initials from business name
      const initials = (result.name || "B")
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0].toUpperCase())
        .join("");

      document.getElementById("owner-initials").textContent = initials;

      // Fill read-only view and edit form
      Object.keys(profileFields).forEach((field) => {
        const value = result[field] || "";

        profileFields[field].value = value;
        profileView[field].textContent = value || "-";
      });
    } catch (error) {
      console.error(error);
      showToast("We couldn't load your profile. Please refresh the page.", {
        type: "error",
        duration: 5000,
      });
    }
  }

  // Show edit form
  editProfileBtn.addEventListener("click", () => {
    swapViews(profileReadonly, profileForm);
  });

  // Cancel editing
  cancelProfileBtn.addEventListener("click", () => {
    swapViews(profileForm, profileReadonly);

    fetchBusinessProfile();
  });

  // Save profile changes
  profileForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const profileData = {};

    Object.keys(profileFields).forEach((field) => {
      const value = profileFields[field].value.trim();

      profileData[field] = value || null;
    });

    try {
      const response = await fetch(`${API_BASE_URL}/api/businesses/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(profileData),
      });

      const result = await response.json();

      if (response.status === 401) {
        handleSessionExpired();
        return;
      }

      if (!response.ok) {
        throw new Error(result.error || "Failed to update profile");
      }

      // Update displayed information
      Object.keys(profileFields).forEach((field) => {
        const value = result[field] || "";

        profileFields[field].value = value;
        profileView[field].textContent = value || "-";
      });

      swapViews(profileForm, profileReadonly);
    } catch (error) {
      console.error(error);
      showToast(
        "We couldn't save your profile. Please check your connection and try again.",
        { type: "error", duration: 5000 },
      );
    }
  });

  // Load business profile on dashboard initialization
  fetchBusinessProfile();
})();
