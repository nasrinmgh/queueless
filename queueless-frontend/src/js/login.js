import API_BASE_URL from "./config";
import {
  exitAndNavigate,
  hideFormAlert,
  setButtonLoading,
  showFormAlert,
} from "./ui/motion.js";

const customerOption = document.querySelector('[data-account-type="customer"]');

const businessOption = document.querySelector('[data-account-type="business"]');

const accountOptions = [customerOption, businessOption];

let selectedAccountType = "customer";

// Public demo credentials. The login page pre-fills the demo business account
// by default; open /login?demo=customer to pre-fill the demo customer instead.
const DEMO_ACCOUNTS = {
  business: {
    email: "business@queueless.demo",
    password: "Business@Demo123",
    accountType: "business",
  },
  customer: {
    email: "customer@queueless.demo",
    password: "Customer@Demo123",
    accountType: "customer",
  },
};

function selectAccountType(type) {
  selectedAccountType = type;

  accountOptions.forEach((option) => {
    const isSelected = option.dataset.accountType === type;

    option.setAttribute("aria-checked", isSelected);

    if (isSelected) {
      option.classList.remove(
        "border-outline-variant",
        "bg-surface",
        "text-on-surface",
        "hover:bg-surface-container",
      );

      option.classList.add(
        "border-secondary",
        "bg-secondary",
        "text-on-secondary",
      );

      const description = option.querySelector("span:last-child");
      description.classList.remove("text-on-surface-variant");
      description.classList.add("opacity-90");
    } else {
      option.classList.remove(
        "border-secondary",
        "bg-secondary",
        "text-on-secondary",
      );

      option.classList.add(
        "border-outline-variant",
        "bg-surface",
        "text-on-surface",
        "hover:bg-surface-container",
      );

      const description = option.querySelector("span:last-child");
      description.classList.remove("opacity-90");
      description.classList.add("text-on-surface-variant");
    }
  });
}

accountOptions.forEach((option) => {
  option.addEventListener("click", () => {
    selectAccountType(option.dataset.accountType);
    applyDemoCredentials(option.dataset.accountType, { onlyIfUnchanged: true });
  });
});

const passwordInput = document.querySelector("#login-password");
const passwordToggle = document.querySelector("#toggle-login-password");

passwordToggle.addEventListener("click", () => {
  const isPasswordHidden = passwordInput.type === "password";

  passwordInput.type = isPasswordHidden ? "text" : "password";

  passwordToggle.querySelector("span").textContent = isPasswordHidden
    ? "Hide"
    : "Show";

  passwordToggle.setAttribute(
    "aria-label",
    isPasswordHidden ? "Hide password" : "Show password",
  );

  passwordToggle.setAttribute("aria-pressed", isPasswordHidden);
});

const loginForm = document.querySelector("#login-form");
const emailInput = document.querySelector("#login-email");

// Pre-fill demo credentials without adding any extra controls to the page.
// The existing account-type selector can also switch between the two demo
// accounts as long as the visitor has not typed custom credentials.
function applyDemoCredentials(accountType, { onlyIfUnchanged = false } = {}) {
  const demoAccount = DEMO_ACCOUNTS[accountType];
  if (!demoAccount) return;

  if (onlyIfUnchanged) {
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    const hasCustomInput =
      (email !== "" || password !== "") &&
      !Object.values(DEMO_ACCOUNTS).some(
        (account) => email === account.email && password === account.password,
      );

    if (hasCustomInput) return;
  }

  emailInput.value = demoAccount.email;
  passwordInput.value = demoAccount.password;
}

const demoParam = new URLSearchParams(window.location.search).get("demo");
const demoAccount =
  demoParam === "customer" ? DEMO_ACCOUNTS.customer : DEMO_ACCOUNTS.business;

selectAccountType(demoAccount.accountType);
applyDemoCredentials(demoAccount.accountType);

const loginError = document.querySelector("#login-error");
const loginErrorText = document.querySelector("#login-error-text");

function showError(message) {
  loginErrorText.textContent = message;
  showFormAlert(loginError);
}

function hideError() {
  hideFormAlert(loginError);
}

function validateForm() {
  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (!email || !password) {
    showError("Please enter your email address and password.");
    return false;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showError("Please enter a valid email address.");
    return false;
  }

  hideError();
  return true;
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!validateForm()) {
    return;
  }

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  const endpoint =
    selectedAccountType === "customer"
      ? `${API_BASE_URL}/api/customers/login`
      : `${API_BASE_URL}/api/businesses/login`;

  const submitButton = document.querySelector("#login-submit-btn");

  try {
    setButtonLoading(submitButton, true, "Logging in...");

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Login failed. Please try again.");
    }
    // Save authentication data
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));

    setButtonLoading(submitButton, false);

    // Temporary redirect
    const dashboardUrl =
      selectedAccountType === "customer"
        ? "/customer-dashboard/"
        : "/business-dashboard/";

    exitAndNavigate(dashboardUrl);
  } catch (error) {
    setButtonLoading(submitButton, false);
    showError(error.message);
  }
});
