const signupForm = document.querySelector("#signup-form");

const accountTypeButtons = document.querySelectorAll(".account-type-btn");

const nameLabel = document.querySelector("#name-field-label");
const nameInput = document.querySelector("#signup-name");

const submitLabel = document.querySelector("#signup-submit-label");

const errorBox = document.querySelector("#signup-error");
const errorText = document.querySelector("#signup-error-text");

let accountType = "customer";

// 1. Account type selection

accountTypeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    accountType = button.dataset.accountType;

    accountTypeButtons.forEach((btn) => {
      const isSelected = btn === button;

      btn.setAttribute("aria-checked", String(isSelected));

      btn.classList.toggle("border-secondary", isSelected);
      btn.classList.toggle("bg-secondary", isSelected);
      btn.classList.toggle("text-on-secondary", isSelected);

      btn.classList.toggle("border-outline-variant", !isSelected);
      btn.classList.toggle("bg-surface", !isSelected);
      btn.classList.toggle("text-on-surface", !isSelected);
    });

    if (accountType === "business") {
      nameLabel.textContent = "Business name";
      nameInput.placeholder = "Northside Repair Studio";
      submitLabel.textContent = "Create business account";
    } else {
      nameLabel.textContent = "Full name";
      nameInput.placeholder = "Clara Lindqvist";
      submitLabel.textContent = "Create customer account";
    }

    hideError();
  });
});

// 2. Show / Hide password

const passwordToggles = document.querySelectorAll(".password-toggle");

passwordToggles.forEach((button) => {
  button.addEventListener("click", () => {
    const inputId = button.dataset.toggleTarget;
    const passwordInput = document.getElementById(inputId);

    const isPassword = passwordInput.type === "password";

    passwordInput.type = isPassword ? "text" : "password";

    button.querySelector("span").textContent = isPassword ? "Hide" : "Show";

    button.setAttribute("aria-pressed", String(isPassword));

    button.setAttribute(
      "aria-label",
      isPassword ? "Hide password" : "Show password",
    );
  });
});

// 3. Error handling

function showError(message) {
  errorText.textContent = message;
  errorBox.classList.remove("hidden");
  errorBox.classList.add("flex");
}

function hideError() {
  errorBox.classList.add("hidden");
  errorBox.classList.remove("flex");
}

// 4. Form validation

signupForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = nameInput.value.trim();
  const email = document.querySelector("#signup-email").value.trim();
  const password = document.querySelector("#signup-password").value;
  const confirmPassword = document.querySelector(
    "#signup-confirm-password",
  ).value;

  hideError();

  if (!name || !email || !password || !confirmPassword) {
    showError("Please complete all required fields.");
    return;
  }

  if (!document.querySelector("#signup-email").validity.valid) {
    showError("Please enter a valid email address.");
    return;
  }

  if (password.length < 8) {
    showError("Password must contain at least 8 characters.");
    return;
  }

  if (password !== confirmPassword) {
    showError("Passwords do not match.");
    return;
  }

  // Temporary: Backend connection will be added later.
  console.log({
    accountType,
    name,
    email,
  });

  console.log("Frontend validation passed.");
});

// Clear form inputs
signupForm.reset();

// Clear error message
hideError();
