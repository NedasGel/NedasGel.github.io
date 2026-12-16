document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("contactForm");
  if (!form) return;

  const fields = {
    vardas: document.getElementById("vardas"),
    pavarde: document.getElementById("pavarde"),
    elPastas: document.getElementById("elPastas"),
    telefonas: document.getElementById("telefonas"),
    adresas: document.getElementById("adresas"),
    klausimas1: document.getElementById("klausimas1"),
    klausimas2: document.getElementById("klausimas2"),
    klausimas3: document.getElementById("klausimas3"),
  };

  const submitBtn = document.getElementById("submitBtn");
  const resetBtn = document.getElementById("resetBtn");
  const resultBox = document.getElementById("formResult");

  const lettersOnlyRegex = /^[A-Za-zĄČĘĖĮŠŲŪŽąčęėįšųūž\s-]+$/;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRegex = /^\+370 6\d{2} \d{5}$/;

  function setFieldStatus(input, errorMessage) {
    const errorEl = input.parentElement.querySelector(".error-msg");
    if (errorMessage) {
      input.classList.add("is-invalid-custom");
      input.classList.remove("is-valid-custom");
      errorEl.textContent = errorMessage;
      return false;
    } else {
      input.classList.remove("is-invalid-custom");
      input.classList.add("is-valid-custom");
      errorEl.textContent = "";
      return true;
    }
  }

  function validateField(name, showErrors = true) {
    const input = fields[name];
    const val = input.value.trim();
    let error = "";

    if (!val) {
      error = "Šis laukas yra privalomas.";
    } else if (name === "vardas" || name === "pavarde") {
      if (!lettersOnlyRegex.test(val)) {
        error = "Galima įvesti tik raides.";
      }
    } else if (name === "elPastas") {
      if (!emailRegex.test(val)) {
        error = "Neteisingas el. pašto formatas.";
      }
    } else if (name === "telefonas") {
      if (!phoneRegex.test(val)) {
        error = "Formatas turi būti +370 6xx xxxxx.";
      }
    } else if (name.startsWith("klausimas")) {
      const num = Number(val);
      if (isNaN(num) || num < 1 || num > 10) {
        error = "Įveskite skaičių nuo 1 iki 10.";
      }
    }

    if (showErrors) {
      return setFieldStatus(input, error);
    }
    return error === "";
  }

  function checkFormValidity() {
    const allValid = Object.keys(fields).every((key) => validateField(key, false));
    submitBtn.disabled = !allValid;
  }

  // Telefono numerio formatavimas realiu laiku (+370 6xx xxxxx)
  fields.telefonas.addEventListener("input", (e) => {
    let digits = e.target.value.replace(/\D/g, "");

    // Jei pradeda vesti nuo 86... arba 6..., automatiškai paverčia į 3706...
    if (digits.startsWith("86")) {
      digits = "370" + digits.slice(1);
    } else if (digits.startsWith("6")) {
      digits = "370" + digits;
    }

    // Ribojame iki 11 skaitmenų (370 + 6xx + xxxxx)
    digits = digits.slice(0, 11);

    let formatted = "";
    if (digits.length > 0) {
      formatted = "+" + digits.slice(0, 3);
    }
    if (digits.length > 3) {
      formatted += " " + digits.slice(3, 6);
    }
    if (digits.length > 6) {
      formatted += " " + digits.slice(6, 11);
    }

    e.target.value = formatted;
    validateField("telefonas", true);
    checkFormValidity();
  });

  // Realaus laiko validacija kitiems laukams
  Object.keys(fields).forEach((key) => {
    if (key === "telefonas") return;
    fields[key].addEventListener("input", () => {
      validateField(key, true);
      checkFormValidity();
    });
  });

  // Formos pateikimas (be puslapio perkrovimo)
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const isFormValid = Object.keys(fields).every((key) => validateField(key, true));
    if (!isFormValid) {
      submitBtn.disabled = true;
      return;
    }

    const formData = {
      vardas: fields.vardas.value.trim(),
      pavarde: fields.pavarde.value.trim(),
      elPastas: fields.elPastas.value.trim(),
      telefonas: fields.telefonas.value.trim(),
      adresas: fields.adresas.value.trim(),
      klausimas1: Number(fields.klausimas1.value),
      klausimas2: Number(fields.klausimas2.value),
      klausimas3: Number(fields.klausimas3.value),
    };

    // 4c. Išvedimas į naršyklės konsolę
    console.log("Formos duomenys:", formData);

    // 5. Vidurkio skaičiavimas
    const vidurkis = ((formData.klausimas1 + formData.klausimas2 + formData.klausimas3) / 3).toFixed(2);

    // 4d ir 5. Atvaizdavimas puslapyje po forma
    resultBox.innerHTML = `
      <h4>Pateikti duomenys:</h4>
      <p><strong>Vardas:</strong> ${formData.vardas}</p>
      <p><strong>Pavardė:</strong> ${formData.pavarde}</p>
      <p><strong>El. paštas:</strong> ${formData.elPastas}</p>
      <p><strong>Tel. Numeris:</strong> ${formData.telefonas}</p>
      <p><strong>Adresas:</strong> ${formData.adresas}</p>
      <p><strong>Vertinimai:</strong> ${formData.klausimas1}, ${formData.klausimas2}, ${formData.klausimas3}</p>
      <hr>
      <p class="mb-0"><strong>${formData.vardas} ${formData.pavarde}: ${vidurkis}</strong></p>
    `;
    resultBox.style.display = "block";
  });

  // Papildoma 3. Mygtukas „Išvalyti“
  resetBtn.addEventListener("click", () => {
    form.reset();
    Object.values(fields).forEach((input) => {
      input.classList.remove("is-invalid-custom", "is-valid-custom");
      const errorEl = input.parentElement.querySelector(".error-msg");
      if (errorEl) errorEl.textContent = "";
    });
    resultBox.innerHTML = "";
    resultBox.style.display = "none";
    submitBtn.disabled = true;
  });
});