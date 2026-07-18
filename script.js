const form = document.getElementById("registration-form");
const submitBtn = document.getElementById("submit-btn");
const successMessage = document.getElementById("success-message");
const successSummary = document.getElementById("success-summary");
const registerAnotherBtn = document.getElementById("register-another");

const FIELD_NAMES = ["fullName", "email", "phone", "studentId", "department", "semester"];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[\d\s\-+().]{10,}$/;
const STUDENT_ID_PATTERN = /^[A-Za-z0-9-]{5,}$/;
const NAME_PATTERN = /^[\p{L}\s'-]{2,}$/u;
const TEXT_FIELDS = ["fullName", "email", "phone", "studentId"];

function isRequired(value) {
  return value.trim().length > 0;
}

function isValidEmail(value) {
  return EMAIL_PATTERN.test(value.trim());
}

function isValidPhone(value) {
  const digits = value.replace(/\D/g, "");
  return digits.length >= 10 && PHONE_PATTERN.test(value);
}

const validators = {
  fullName(value) {
    const trimmed = value.trim();
    if (!trimmed) return "Full name is required.";
    if (trimmed.length < 2) return "Full name must be at least 2 characters.";
    if (!NAME_PATTERN.test(trimmed)) return "Full name can only contain letters, spaces, hyphens, and apostrophes.";
    return "";
  },

  email(value) {
    if (!isRequired(value)) return "Email is required.";
    if (!isValidEmail(value)) return "Please enter a valid email address.";
    return "";
  },

  phone(value) {
    if (!isRequired(value)) return "Phone number is required.";
    if (!isValidPhone(value)) return "Please enter a valid phone number (at least 10 digits).";
    return "";
  },

  studentId(value) {
    const trimmed = value.trim();
    if (!trimmed) return "Student ID is required.";
    if (!STUDENT_ID_PATTERN.test(trimmed)) return "Student ID must be at least 5 alphanumeric characters.";
    return "";
  },

  department(value) {
    if (!value) return "Please select a department.";
    return "";
  },

  semester(value) {
    if (!value) return "Please select a semester.";
    return "";
  },
};

function getFieldElements(fieldName) {
  const input = document.getElementById(fieldName);
  const errorEl = document.getElementById(`${fieldName}-error`);
  return { input, errorEl };
}

function showError(fieldName, message) {
  const { input, errorEl } = getFieldElements(fieldName);

  if (input) {
    input.classList.add("invalid");
    input.setAttribute("aria-invalid", "true");
  }

  if (errorEl) {
    errorEl.textContent = message;
  }
}

function clearError(fieldName) {
  const { input, errorEl } = getFieldElements(fieldName);

  if (input) {
    input.classList.remove("invalid");
    input.setAttribute("aria-invalid", "false");
  }

  if (errorEl) {
    errorEl.textContent = "";
  }
}

function validateField(fieldName, showErrors = true) {
  const validator = validators[fieldName];
  if (!validator) return true;

  const { input } = getFieldElements(fieldName);
  const value = input ? input.value : "";
  const message = validator(value);

  if (message) {
    if (showErrors) showError(fieldName, message);
    return false;
  }

  if (showErrors) clearError(fieldName);
  return true;
}

function validateForm(showErrors = true) {
  return FIELD_NAMES.every((fieldName) => validateField(fieldName, showErrors));
}

function updateSubmitButton() {
  const isValid = validateForm(false);
  submitBtn.disabled = !isValid;
}

function getFormData() {
  const data = Object.fromEntries(new FormData(form).entries());
  TEXT_FIELDS.forEach((field) => {
    if (typeof data[field] === "string") {
      data[field] = data[field].trim();
    }
  });
  return data;
}

function formatLabel(value) {
  return value
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function showSuccess(data) {
  form.hidden = true;
  successMessage.hidden = false;

  successSummary.textContent = `${data.fullName} has been registered for ${formatLabel(data.department)} (${formatLabel(data.semester)}). A confirmation will be sent to ${data.email}.`;

  successMessage.focus();
  console.log("Registration submitted:", data);
}

function resetFormView() {
  form.reset();
  form.hidden = false;
  successMessage.hidden = true;
  FIELD_NAMES.forEach(clearError);
  updateSubmitButton();
  document.getElementById("fullName").focus();
}

function scrollToFirstError() {
  const firstInvalid = form.querySelector(".invalid");
  if (!firstInvalid) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  firstInvalid.scrollIntoView({
    behavior: prefersReducedMotion ? "auto" : "smooth",
    block: "center",
  });
  firstInvalid.focus();
}

FIELD_NAMES.forEach((fieldName) => {
  const { input } = getFieldElements(fieldName);
  if (!input) return;

  input.addEventListener("blur", () => {
    validateField(fieldName);
    updateSubmitButton();
  });

  input.addEventListener("input", () => {
    if (input.classList.contains("invalid")) {
      validateField(fieldName);
    }
    updateSubmitButton();
  });

  input.addEventListener("change", () => {
    validateField(fieldName);
    updateSubmitButton();
  });
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!validateForm()) {
    scrollToFirstError();
    updateSubmitButton();
    return;
  }

  showSuccess(getFormData());
});

form.addEventListener("reset", () => {
  setTimeout(() => {
    FIELD_NAMES.forEach(clearError);
    updateSubmitButton();
  }, 0);
});

registerAnotherBtn.addEventListener("click", resetFormView);

updateSubmitButton();
