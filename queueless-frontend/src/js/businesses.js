import API_BASE_URL from "./config";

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

const businessesGrid = document.getElementById("businesses-grid");
const emptyState = document.getElementById("empty-state");

async function fetchBusinesses() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/businesses`);

    if (!response.ok) {
      throw new Error("Failed to fetch businesses");
    }

    const businesses = await response.json();

    if (businesses.length === 0) {
      emptyState.classList.remove("hidden");
      return;
    }

    businessesGrid.innerHTML = businesses
      .map(
        (business) => `
    <article class="bg-surface-container-low border border-outline-variant rounded p-gutter-lg flex flex-col justify-between gap-gutter-lg h-full">

        <div class="flex flex-col gap-gutter-sm">

          <span class="font-mono text-mono-sm text-status-pending">
            ${escapeHTML(business.service_category || "General Services")}
          </span>

          <h2 class="font-headline text-headline-md text-on-surface">
            ${escapeHTML(business.name)}
          </h2>

          <p class="font-body text-body-md text-on-surface-variant">
            <span class="material-symbols-outlined text-[16px]">location_on</span>
           ${escapeHTML(business.address || "Address not provided")}
          </p>

          <p class="font-body text-body-md text-on-surface-variant pt-1">
            ${escapeHTML(business.description || "")}
          </p> 

        </div>

        <div class="pt-gutter-md border-t border-outline-variant">
          <a
            href="/new-request/?businessId=${encodeURIComponent(business.id)}"
            class="w-full inline-flex items-center justify-center bg-primary text-on-primary px-gutter-lg py-2.5 rounded font-label text-label-lg transition-colors duration-state-change hover:bg-secondary">
            Select Business
          </a>
        </div>

      </article>
      `,
      )
      .join("");
  } catch (error) {
    console.error("Error loading businesses:", error);
  }
}

fetchBusinesses();

// Profile Menu (Desktop)
const profileMenuBtn = document.getElementById("profile-menu-btn");
const profileDropdown = document.getElementById("profile-dropdown");

profileMenuBtn?.addEventListener("click", (event) => {
  event.stopPropagation();

  profileDropdown?.classList.toggle("hidden");

  const isExpanded = !profileDropdown?.classList.contains("hidden");
  profileMenuBtn.setAttribute("aria-expanded", isExpanded);
});

// Mobile Menu
const mobileNavToggle = document.getElementById("mobile-nav-toggle");
const mobileNav = document.getElementById("mobile-nav");

mobileNavToggle?.addEventListener("click", (event) => {
  event.stopPropagation();

  mobileNav?.classList.toggle("hidden");

  const isExpanded = !mobileNav?.classList.contains("hidden");
  mobileNavToggle.setAttribute("aria-expanded", isExpanded);
});

// Close menus when clicking outside
document.addEventListener("click", (event) => {
  if (
    profileMenuBtn &&
    profileDropdown &&
    !profileMenuBtn.contains(event.target) &&
    !profileDropdown.contains(event.target)
  ) {
    profileDropdown.classList.add("hidden");
    profileMenuBtn.setAttribute("aria-expanded", "false");
  }

  if (
    mobileNavToggle &&
    mobileNav &&
    !mobileNavToggle.contains(event.target) &&
    !mobileNav.contains(event.target)
  ) {
    mobileNav.classList.add("hidden");
    mobileNavToggle.setAttribute("aria-expanded", "false");
  }
});

// Logout
function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");

  window.location.href = "/login/";
}

document.getElementById("logout-btn")?.addEventListener("click", logout);

document.getElementById("mobile-logout-btn")?.addEventListener("click", logout);
