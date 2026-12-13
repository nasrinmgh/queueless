// 1. Check authentication
const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user"));

if (!token || !user || user.role !== "customer") {
  window.location.href = "/login/";
}

// 2. Display customer information
const profileName = document.getElementById("profile-name");
const mobileProfileName = document.getElementById("mobile-profile-name");
const profileInitials = document.getElementById("profile-initials");
const welcomeHeading = document.getElementById("welcome-heading");

if (user) {
  const name = user.name || "Customer";
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  if (profileName) profileName.textContent = name;
  if (mobileProfileName) mobileProfileName.textContent = name;
  if (profileInitials) profileInitials.textContent = initials;
  if (welcomeHeading) welcomeHeading.textContent = `Welcome back, ${name}`;
}

// 3. Profile dropdown
const profileMenuBtn = document.getElementById("profile-menu-btn");
const profileDropdown = document.getElementById("profile-dropdown");

profileMenuBtn?.addEventListener("click", () => {
  profileDropdown?.classList.toggle("hidden");
});

// Close dropdown when clicking outside
document.addEventListener("click", (event) => {
  if (
    profileMenuBtn &&
    profileDropdown &&
    !profileMenuBtn.contains(event.target) &&
    !profileDropdown.contains(event.target)
  ) {
    profileDropdown.classList.add("hidden");
  }
});

// 4. Mobile navigation
const mobileNavToggle = document.getElementById("mobile-nav-toggle");
const mobileNav = document.getElementById("mobile-nav");

mobileNavToggle?.addEventListener("click", () => {
  mobileNav?.classList.toggle("hidden");
});

// 5. Logout
const logoutBtn = document.getElementById("logout-btn");

logoutBtn?.addEventListener("click", () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");

  window.location.href = "/login/";
});
