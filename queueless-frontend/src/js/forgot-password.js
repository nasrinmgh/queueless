import {
  hideFormAlert,
  setButtonLoading,
  showFormAlert,
} from "./ui/motion.js";

const accountTypeButtons = document.querySelectorAll("[data-account-type]");

let selectedAccountType = "customer";

function selectAccountType(type) {
  selectedAccountType = type;

  accountTypeButtons.forEach((button) => {
    const isSelected = button.dataset.accountType === type;

    button.setAttribute("aria-checked", isSelected);

    button.classList.toggle("border-secondary", isSelected);
    button.classList.toggle("bg-secondary", isSelected);
    button.classList.toggle("text-on-secondary", isSelected);

    button.classList.toggle("border-outline-variant", !isSelected);
    button.classList.toggle("bg-surface", !isSelected);
    button.classList.toggle("text-on-surface", !isSelected);

    const description = button.querySelector("span:last-child");

    description.classList.toggle("opacity-90", isSelected);
    description.classList.toggle("text-on-surface-variant", !isSelected);
  });
}

accountTypeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    selectAccountType(button.dataset.accountType);
  });
});

const recoveryForm = document.querySelector("#recovery-form");
const emailInput = document.querySelector("#recovery-email");

const recoveryError = document.querySelector("#recovery-error");
const recoveryErrorText = document.querySelector("#recovery-error-text");

function showError(message) {
  recoveryErrorText.textContent = message;
  showFormAlert(recoveryError);
}

function hideError() {
  hideFormAlert(recoveryError);
}

function validateForm() {
  const email = emailInput.value.trim();

  if (!email) {
    showError("Please enter your email address.");
    return false;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showError("Please enter a valid email address.");
    return false;
  }

  hideError();
  return true;
}

const requestCard = document.querySelector("#recovery-request-card");
const confirmationCard = document.querySelector("#recovery-confirmation-card");
const submitButton = document.querySelector("#recovery-submit-btn");

recoveryForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!validateForm()) return;

  console.log({
    accountType: selectedAccountType,
    email: emailInput.value.trim().toLowerCase(),
  });

  setButtonLoading(submitButton, true, "Sending...");

  window.setTimeout(() => {
    setButtonLoading(submitButton, false);

    requestCard.classList.add("hidden");

    confirmationCard.classList.remove("hidden");
    confirmationCard.classList.add("flex");
    confirmationCard.classList.remove("view-enter");
    void confirmationCard.offsetWidth;
    confirmationCard.classList.add("view-enter");
  }, 300);
});
