import API_BASE_URL from "./config";
import {
  closeModal as hideModal,
  exitAndNavigate,
  openModal as showModal,
  setMenuOpen,
} from "./ui/motion.js";

const user = JSON.parse(localStorage.getItem("user") || "null");
const customerName = user?.name || "Customer";

const initials =
  customerName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "--";

const profileName = document.getElementById("profile-name");
const mobileProfileName = document.getElementById("mobile-profile-name");
const profileInitials = document.getElementById("profile-initials");

if (profileName) profileName.textContent = customerName;
if (mobileProfileName) mobileProfileName.textContent = customerName;
if (profileInitials) profileInitials.textContent = initials;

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
const profileLink = document.getElementById("profile-link");
const profileModal = document.getElementById("profile-modal");
const profileModalInitials = document.getElementById("profile-modal-initials");
const customerProfileName = document.getElementById("customer-profile-name");
const customerProfileEmail = document.getElementById("customer-profile-email");

profileMenuBtn?.addEventListener("click", (event) => {
  event.stopPropagation();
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

profileDropdown?.querySelectorAll("a, button").forEach((item) => {
  item.addEventListener("click", () => {
    setMenuOpen(profileMenuBtn, profileDropdown, false);
  });
});

mobileNav?.querySelectorAll("a, button").forEach((item) => {
  item.addEventListener("click", () => {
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
