import API_BASE_URL from "./config";
import {
  exitAndNavigate,
  openModal,
  setMenuOpen,
  swapViews,
} from "./ui/motion.js";

const params = new URLSearchParams(window.location.search);
const businessId = params.get("businessId");

const businessName = document.getElementById("biz-name");
const businessCategory = document.getElementById("biz-category");
const businessAddress = document.getElementById("biz-address");
const businessDescription = document.getElementById("biz-desc");
const businessHours = document.getElementById("biz-hours");

const form = document.getElementById("new-request-form");
const errorBox = document.getElementById("request-error");
const errorText = document.getElementById("request-error-text");

const formCard = document.getElementById("request-form-card");
const confirmationCard = document.getElementById("request-confirmation-card");
const requestContent = document.getElementById("new-request-content");
const requestLoading = document.getElementById("new-request-loading");
const requestLoadingSpinner = document.getElementById(
  "new-request-loading-spinner",
);
const requestLoadingTitle = document.getElementById(
  "new-request-loading-title",
);
const requestLoadingText = document.getElementById("new-request-loading-text");

const submitAnotherBtn = document.getElementById("submit-another-request-btn");

function showRequestContent() {
  requestLoading?.classList.add("hidden");
  requestContent?.classList.remove("hidden");
}

function showRequestLoadError() {
  requestLoadingSpinner?.classList.add("hidden");

  if (requestLoadingTitle) {
    requestLoadingTitle.textContent = "Unable to load business details";
  }

  if (requestLoadingText) {
    requestLoadingText.textContent = "Please go back and try again.";
  }
}

function handleSessionExpired() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");

  openModal(document.getElementById("session-expired-modal"));
}

function loadCustomerInfo() {
  const user = JSON.parse(localStorage.getItem("user"));

  if (!user) {
    exitAndNavigate("/login/");
    return;
  }

  if (user && user.role !== "customer") {
    window.location.replace("/");
  }

  const customerName = document.getElementById("customer-name");
  const customerInitials = document.getElementById("customer-initials");

  customerName.textContent = user.name;

  const nameParts = user.name.trim().split(/\s+/);

  const initials =
    nameParts.length > 1
      ? nameParts[0][0] + nameParts[nameParts.length - 1][0]
      : nameParts[0].slice(0, 2);

  customerInitials.textContent = initials.toUpperCase();
}

loadCustomerInfo();

// Prevent selecting past dates
function getTodayDate() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

const startDateInput = document.getElementById("req-start-date");
const endDateInput = document.getElementById("req-end-date");

const today = getTodayDate();

startDateInput.min = today;
endDateInput.min = today;

startDateInput.addEventListener("change", () => {
  endDateInput.min = startDateInput.value || today;

  if (endDateInput.value && endDateInput.value < endDateInput.min) {
    endDateInput.value = "";
  }
});

async function loadSelectedBusiness() {
  if (!businessId) {
    exitAndNavigate("/businesses/");
    return;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/businesses`);

    if (!response.ok) {
      throw new Error("Failed to load businesses");
    }

    const businesses = await response.json();

    const business = businesses.find((item) => String(item.id) === businessId);

    if (!business) {
      exitAndNavigate("/businesses/");
      return;
    }

    businessName.textContent = business.name;
    businessCategory.textContent =
      business.service_category || "General Services";
    businessAddress.textContent = business.address || "Address not provided";
    businessHours.textContent =
      business.working_hours || "Working hours not provided";
    businessDescription.textContent =
      business.description || "No additional information available.";

    showRequestContent();
  } catch (error) {
    console.error("Error loading business:", error);
    showRequestLoadError();
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const token = localStorage.getItem("token");

  if (!token) {
    exitAndNavigate("/login/");
    return;
  }

  const serviceType = document.getElementById("req-service-type").value.trim();

  const description = document.getElementById("req-description").value.trim();

  const startDate = document.getElementById("req-start-date").value;
  const endDate = document.getElementById("req-end-date").value;

  if (!serviceType || !startDate || !endDate) {
    errorText.textContent = "Please complete all required fields.";
    errorBox.classList.remove("hidden");
    return;
  }

  if (startDate < getTodayDate()) {
    errorText.textContent = "Preferred start date cannot be in the past.";
    errorBox.classList.remove("hidden");
    return;
  }

  if (endDate < startDate) {
    errorText.textContent =
      "Preferred end date must be on or after the start date.";
    errorBox.classList.remove("hidden");
    return;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/appointments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        business_id: Number(businessId),
        service_type: serviceType,
        description: description || null,
        preferred_date_from: startDate,
        preferred_date_to: endDate,
      }),
    });

    const data = await response.json();

    if (response.status === 401) {
      handleSessionExpired();

      return;
    }

    if (!response.ok) {
      throw new Error(data.error || "Failed to submit request.");
    }

    errorBox.classList.add("hidden");

    document.getElementById("confirm-range-summary").textContent =
      `${startDate} – ${endDate}`;

    document.getElementById("confirm-service-summary").textContent =
      serviceType;

    // Clear the form after successful submission
    form.reset();

    errorBox.classList.add("hidden");
    errorText.textContent = "";

    swapViews(formCard, confirmationCard);
  } catch (error) {
    errorText.textContent = error.message;
    errorBox.classList.remove("hidden");
  }
});

submitAnotherBtn.addEventListener("click", () => {
  form.reset();

  errorBox.classList.add("hidden");
  errorText.textContent = "";

  swapViews(confirmationCard, formCard);
});

// Profile dropdown
const profileMenuBtn = document.getElementById("profile-menu-btn");
const profileDropdown = document.getElementById("profile-dropdown");

profileMenuBtn?.addEventListener("click", () => {
  setMenuOpen(profileMenuBtn, profileDropdown);
});

// Close dropdown when clicking outside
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

// Mobile navigation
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

// Close mobile menu after selecting a link
mobileNav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    setMenuOpen(mobileNavToggle, mobileNav, false);
  });
});

// Close profile dropdown after selecting an item
profileDropdown?.querySelectorAll("a, button").forEach((item) => {
  item.addEventListener("click", () => {
    setMenuOpen(profileMenuBtn, profileDropdown, false);
  });
});

// Logout
const logoutBtn = document.getElementById("logout-btn");

logoutBtn?.addEventListener("click", () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");

  exitAndNavigate("/login/");
});

loadSelectedBusiness();
