import API_BASE_URL from "./config";

const customerOption = document.querySelector('[data-account-type="customer"]');

const businessOption = document.querySelector('[data-account-type="business"]');

const accountOptions = [customerOption, businessOption];

let selectedAccountType = "customer";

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

const loginError = document.querySelector("#login-error");
const loginErrorText = document.querySelector("#login-error-text");

function showError(message) {
  loginErrorText.textContent = message;
  loginError.classList.remove("hidden");
  loginError.classList.add("flex");
}

function hideError() {
  loginError.classList.add("hidden");
  loginError.classList.remove("flex");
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
  const submitLabel = document.querySelector("#login-submit-label");

  try {
    submitButton.disabled = true;
    submitLabel.textContent = "Logging in ...";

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

    // Temporary redirect
    if (selectedAccountType === "customer") {
      window.location.href = "/customer-dashboard/";
    } else {
      window.location.href = "/business-dashboard/";
    }
  } catch (error) {
    showError(error.message);
  } finally {
    submitButton.disabled = false;
    submitLabel.textContent = "Log in";
  }
});
