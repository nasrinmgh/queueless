import API_BASE_URL from "./config";
import { exitAndNavigate, setMenuOpen } from "./ui/motion.js";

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
        (business, index) => `
    <article class="biz-card bg-surface-container-low border border-outline-variant rounded p-gutter-lg flex flex-col justify-between gap-gutter-lg h-full" style="--i: ${index}">

        <div class="flex flex-col gap-gutter-sm">

          <div class="flex items-center gap-2">
            <span class="biz-card__icon" aria-hidden="true">
              <span class="material-symbols-outlined text-[18px]">storefront</span>
            </span>
            <span class="biz-card__category font-mono text-mono-sm text-status-pending">
              ${escapeHTML(business.service_category || "General Services")}
            </span>
          </div>

          <h2 class="font-headline text-headline-md text-on-surface">
            ${escapeHTML(business.name)}
          </h2>

          <p class="font-body text-body-md text-on-surface-variant">
            <span class="material-symbols-outlined text-[16px]" aria-hidden="true">location_on</span>
           ${escapeHTML(business.address || "Address not provided")}
          </p>

          <p class="font-body text-body-md text-on-surface-variant pt-1">
            ${escapeHTML(business.description || "")}
          </p> 

        </div>

        <div class="pt-gutter-md border-t border-outline-variant">
          <a
            href="/new-request/?businessId=${encodeURIComponent(business.id)}"
            class="btn-glow w-full inline-flex items-center justify-center gap-2 bg-primary text-on-primary px-gutter-lg py-2.5 rounded font-label text-label-lg transition-colors duration-state-change hover:bg-secondary">
            Select Business
            <span class="material-symbols-outlined text-[18px] icon-shift" aria-hidden="true">arrow_forward</span>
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

  setMenuOpen(profileMenuBtn, profileDropdown);
});

// Mobile Menu
const mobileNavToggle = document.getElementById("mobile-nav-toggle");
const mobileNav = document.getElementById("mobile-nav");

mobileNavToggle?.addEventListener("click", (event) => {
  event.stopPropagation();

  setMenuOpen(mobileNavToggle, mobileNav);
});

// Close menus when clicking outside
document.addEventListener("click", (event) => {
  if (
    profileMenuBtn &&
    profileDropdown &&
    !profileMenuBtn.contains(event.target) &&
    !profileDropdown.contains(event.target)
  ) {
    setMenuOpen(profileMenuBtn, profileDropdown, false);
  }

  if (
    mobileNavToggle &&
    mobileNav &&
    !mobileNavToggle.contains(event.target) &&
    !mobileNav.contains(event.target)
  ) {
    setMenuOpen(mobileNavToggle, mobileNav, false);
  }
});

// Close mobile menu after selecting a link
mobileNav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    setMenuOpen(mobileNavToggle, mobileNav, false);
  });
});

// Logout
function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");

  exitAndNavigate("/login/");
}

document.getElementById("logout-btn")?.addEventListener("click", logout);

document.getElementById("mobile-logout-btn")?.addEventListener("click", logout);
