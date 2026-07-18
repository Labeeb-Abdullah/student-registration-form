const form = document.getElementById("registration-form");
const successMessage = document.getElementById("success-message");
const successSummary = document.getElementById("success-summary");
const registerAnotherBtn = document.getElementById("register-another");

const validators = {
  firstName: (value) => {
    if (!value.trim()) return "First name is required.";
    if (value.trim().length < 2) return "First name must be at least 2 characters.";
    return "";
  },

  lastName: (value) => {
    if (!value.trim()) return "Last name is required.";
    if (value.trim().length < 2) return "Last name must be at least 2 characters.";
    return "";
  },

  dateOfBirth: (value) => {
    if (!value) return "Date of birth is required.";
    const birthDate = new Date(value);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    if (age < 16) return "Student must be at least 16 years old.";
    if (age > 100) return "Please enter a valid date of birth.";
    return "";
  },

  gender: () => {
    const selected = form.querySelector('input[name="gender"]:checked');
    return selected ? "" : "Please select a gender.";
  },

  email: (value) => {
    if (!value.trim()) return "Email is required.";
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(value)) return "Please enter a valid email address.";
    return "";
  },

  phone: (value) => {
    if (!value.trim()) return "Phone number is required.";
    const phonePattern = /^[\d\s\-+().]{10,}$/;
    if (!phonePattern.test(value)) return "Please enter a valid phone number.";
    return "";
  },

  street: (value) => {
    if (!value.trim()) return "Street address is required.";
    return "";
  },

  city: (value) => {
    if (!value.trim()) return "City is required.";
    return "";
  },

  state: (value) => {
    if (!value.trim()) return "State / Province is required.";
    return "";
  },

  zip: (value) => {
    if (!value.trim()) return "ZIP / Postal code is required.";
    if (value.trim().length < 4) return "Please enter a valid postal code.";
    return "";
  },

  studentId: (value) => {
    if (!value.trim()) return "Student ID is required.";
    const idPattern = /^[A-Za-z0-9\-]{5,}$/;
    if (!idPattern.test(value.trim())) return "Student ID must be at least 5 alphanumeric characters.";
    return "";
  },

  program: (value) => {
    if (!value) return "Please select a program.";
    return "";
  },

  year: (value) => {
    if (!value) return "Please select an academic year.";
    return "";
  },

  enrollmentDate: (value) => {
    if (!value) return "Enrollment date is required.";
    const enrollment = new Date(value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (enrollment < today) return "Enrollment date cannot be in the past.";
    return "";
  },

  emergencyName: (value) => {
    if (!value.trim()) return "Emergency contact name is required.";
    return "";
  },

  emergencyPhone: (value) => {
    if (!value.trim()) return "Emergency contact phone is required.";
    const phonePattern = /^[\d\s\-+().]{10,}$/;
    if (!phonePattern.test(value)) return "Please enter a valid phone number.";
    return "";
  },

  relationship: (value) => {
    if (!value) return "Please select a relationship.";
    return "";
  },

  terms: () => {
    const checkbox = document.getElementById("terms");
    return checkbox.checked ? "" : "You must agree to the terms before submitting.";
  },
};

function showError(fieldName, message) {
  const input = document.getElementById(fieldName) || form.querySelector(`[name="${fieldName}"]`);
  const errorEl = document.getElementById(`${fieldName}-error`);

  if (input && input.type !== "radio" && input.type !== "checkbox") {
    input.classList.add("invalid");
  }

  if (errorEl) {
    errorEl.textContent = message;
  }
}

function clearError(fieldName) {
  const input = document.getElementById(fieldName);
  const errorEl = document.getElementById(`${fieldName}-error`);

  if (input) {
    input.classList.remove("invalid");
  }

  if (errorEl) {
    errorEl.textContent = "";
  }
}

function validateField(fieldName) {
  const validator = validators[fieldName];
  if (!validator) return true;

  let value = "";
  if (fieldName === "gender" || fieldName === "terms") {
    const message = validator();
    if (message) {
      showError(fieldName, message);
      return false;
    }
    clearError(fieldName);
    return true;
  }

  const input = document.getElementById(fieldName);
  value = input ? input.value : "";
  const message = validator(value);

  if (message) {
    showError(fieldName, message);
    return false;
  }

  clearError(fieldName);
  return true;
}

function validateForm() {
  let isValid = true;
  Object.keys(validators).forEach((fieldName) => {
    if (!validateField(fieldName)) {
      isValid = false;
    }
  });
  return isValid;
}

function getFormData() {
  const formData = new FormData(form);
  const data = Object.fromEntries(formData.entries());
  data.gender = form.querySelector('input[name="gender"]:checked')?.value || "";
  data.terms = document.getElementById("terms").checked;
  return data;
}

function formatProgram(value) {
  return value
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function showSuccess(data) {
  form.hidden = true;
  successMessage.hidden = false;

  const yearLabels = {
    1: "1st Year",
    2: "2nd Year",
    3: "3rd Year",
    4: "4th Year",
    graduate: "Graduate",
  };

  successSummary.textContent = `${data.firstName} ${data.lastName} has been registered for ${formatProgram(data.program)} (${yearLabels[data.year] || data.year}). A confirmation will be sent to ${data.email}.`;

  console.log("Registration submitted:", data);
}

function resetFormView() {
  form.reset();
  form.hidden = false;
  successMessage.hidden = true;
  Object.keys(validators).forEach(clearError);
}

Object.keys(validators).forEach((fieldName) => {
  const input = document.getElementById(fieldName);
  if (input) {
    input.addEventListener("blur", () => validateField(fieldName));
    input.addEventListener("input", () => {
      if (input.classList.contains("invalid")) {
        validateField(fieldName);
      }
    });
  }
});

form.querySelectorAll('input[name="gender"]').forEach((radio) => {
  radio.addEventListener("change", () => validateField("gender"));
});

document.getElementById("terms").addEventListener("change", () => validateField("terms"));

form.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!validateForm()) {
    const firstInvalid = form.querySelector(".invalid") || form.querySelector(".error-message:not(:empty)");
    if (firstInvalid) {
      firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    return;
  }

  showSuccess(getFormData());
});

form.addEventListener("reset", () => {
  setTimeout(() => {
    Object.keys(validators).forEach(clearError);
  }, 0);
});

registerAnotherBtn.addEventListener("click", resetFormView);
