// =====================================
// QueueLess - Business Dashboard
// Navigation
// =====================================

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
// Change Active Navigation
// =====================================

function updateActiveNavigation(section) {
  navButtons.forEach((button) => {
    const isActive = button.dataset.nav === section;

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

  // Update active navigation
  updateActiveNavigation(section);

  // Update heading and subtitle
  pageHeading.textContent = page.heading;
  pageSubtitle.textContent = page.subtitle;

  // Show or hide dashboard sections
  summarySection.classList.toggle("hidden", !page.showSummary);
  requestsSection.classList.toggle("hidden", !page.showRequests);

  profilePanel.classList.toggle("hidden", section !== "profile");
  settingsPanel.classList.toggle("hidden", section !== "settings");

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

function openProfileMenu() {
  profileMenu.classList.remove("hidden");
  profileBtn.setAttribute("aria-expanded", "true");
}

function closeProfileMenu() {
  profileMenu.classList.add("hidden");
  profileBtn.setAttribute("aria-expanded", "false");
}

profileBtn.addEventListener("click", (event) => {
  event.stopPropagation();

  const isOpen = !profileMenu.classList.contains("hidden");

  if (isOpen) {
    closeProfileMenu();
  } else {
    openProfileMenu();
  }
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
  sidebar.classList.remove("hidden");
  sidebar.classList.add("flex");

  sidebarBackdrop.classList.remove("hidden");
}

function closeSidebar() {
  sidebar.classList.add("hidden");
  sidebar.classList.remove("flex");

  sidebarBackdrop.classList.add("hidden");
}

openSidebarBtn.addEventListener("click", openSidebar);

closeSidebarBtn.addEventListener("click", closeSidebar);

sidebarBackdrop.addEventListener("click", closeSidebar);

// =====================================
// Request Filter Placeholder
// =====================================

// =====================================
// Requests - API & Rendering
// =====================================

let requests = [];
let activeFilter = "all";
let activeSection = "overview";

// Get authentication token
const token = localStorage.getItem("token");

// Convert API date to local date
function formatDate(dateValue) {
  if (!dateValue) return "-";

  return new Date(dateValue).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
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
  const styles = {
    pending: "bg-status-pending-container text-on-status-pending-container",
    confirmed:
      "bg-status-confirmed-container text-on-status-confirmed-container",
    waitlisted:
      "bg-status-waitlisted-container text-on-status-waitlisted-container",
    rejected: "bg-status-rejected-container text-on-status-rejected-container",
    cancelled:
      "bg-status-cancelled-container text-on-status-cancelled-container",
  };

  const style = styles[status] || styles.pending;
  const label = status.charAt(0).toUpperCase() + status.slice(1);

  return `
    <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm ${style} border border-outline-variant font-label text-label-sm whitespace-nowrap">
      ${label}
    </span>
  `;
}

// Fetch requests from backend
async function fetchBusinessRequests() {
  try {
    const response = await fetch(
      "http://localhost:3001/api/appointments/business-requests",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    if (!response.ok) {
      throw new Error("Failed to load business requests");
    }

    requests = await response.json();

    renderRequests();
  } catch (error) {
    console.error(error);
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

  filteredRequests.forEach((request) => {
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
        <td class="px-gutter-lg py-3.5 font-title text-title-md text-on-surface whitespace-nowrap">
          ${customer}
        </td>

        <td class="px-gutter-md py-3.5 font-body text-body-md text-on-surface-variant max-w-[240px]">
          ${service}
        </td>

        <td class="px-gutter-md py-3.5 font-mono text-mono-sm text-on-surface">
          ${preferredDate}
        </td>

        <td class="px-gutter-md py-3.5 font-mono text-mono-sm text-on-surface-variant">
          ${submitted}
        </td>

        <td class="px-gutter-md py-3.5">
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
      <article class="bg-surface-container-low border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-sm">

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

// Filter buttons
function setRequestFilter(filter) {
  activeFilter = filter;
  renderRequests();
}

document.querySelectorAll(".biz-filter-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".biz-filter-tab").forEach((item) => {
      const isActive = item === tab;

      item.setAttribute("aria-selected", String(isActive));
      item.classList.toggle("bg-secondary", isActive);
      item.classList.toggle("text-on-secondary", isActive);
      item.classList.toggle("text-on-surface-variant", !isActive);
    });

    setRequestFilter(tab.dataset.filter);
  });
});

// Load requests when dashboard opens
fetchBusinessRequests();

// =====================================
// Initial Page
// =====================================

setSection("overview");
