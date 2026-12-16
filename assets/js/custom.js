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

/* =========================================================
   12 LABORATORINIS DARBAS - KOMPETENCIJŲ PAŽANGOS MODULIS
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  const kanbanSection = document.getElementById("competencies");
  if (!kanbanSection) return;

  const STORAGE_KEY = "nedas_cv_skills_v1";

  // Pradinis 7 įgūdžių masyvas (XP 40-70, bendra suma = 400 XP >= 300 XP)
  const defaultSkills = [
    { id: 1, pavadinimas: "Python programavimas", busena: "Atlikta", xp: 70 },
    { id: 2, pavadinimas: "HTML ir CSS maketavimas", busena: "Atlikta", xp: 50 },
    { id: 3, pavadinimas: "Git ir GitHub", busena: "Atlikta", xp: 40 },
    { id: 4, pavadinimas: "JavaScript pagrindai", busena: "Mokomasi", xp: 60 },
    { id: 5, pavadinimas: "C / C++ ir algoritmai", busena: "Mokomasi", xp: 60 },
    { id: 6, pavadinimas: "SQL ir duomenų bazės", busena: "Planuojama", xp: 50 },
    { id: 7, pavadinimas: "Mašininis mokymasis (AI)", busena: "Planuojama", xp: 70 },
  ];

  // 1 funkcija: Duomenų užkrovimas ir išsaugojimas (Local Storage)
  function loadSkills() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return defaultSkills.map((s) => ({ ...s }));
      }
    }
    return defaultSkills.map((s) => ({ ...s }));
  }

  function saveSkills() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(skills));
  }

  let skills = loadSkills();

  // 2 funkcija: Dinaminis Kanban kortelių atvaizdavimas
  function renderKanban() {
    const colPlan = document.getElementById("col-planuojama");
    const colLearn = document.getElementById("col-mokomasi");
    const colDone = document.getElementById("col-atlikta");

    colPlan.innerHTML = "";
    colLearn.innerHTML = "";
    colDone.innerHTML = "";

    skills.forEach((skill) => {
      const card = document.createElement("div");
      card.className = "skill-card";

      card.innerHTML = `
        <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
          <h5 class="skill-card-title mb-0">${skill.pavadinimas}</h5>
          <span class="skill-xp-badge">${skill.xp} XP</span>
        </div>
        <select class="form-select form-select-sm skill-status-select" aria-label="Keisti būseną">
          <option value="Planuojama" ${skill.busena === "Planuojama" ? "selected" : ""}>Planuojama</option>
          <option value="Mokomasi" ${skill.busena === "Mokomasi" ? "selected" : ""}>Mokomasi</option>
          <option value="Atlikta" ${skill.busena === "Atlikta" ? "selected" : ""}>Atlikta</option>
        </select>
      `;

      const select = card.querySelector(".skill-status-select");
      select.addEventListener("change", (e) => {
        skill.busena = e.target.value;
        saveSkills();
        renderAll();
      });

      if (skill.busena === "Planuojama") {
        colPlan.appendChild(card);
      } else if (skill.busena === "Mokomasi") {
        colLearn.appendChild(card);
      } else {
        colDone.appendChild(card);
      }
    });
  }

  // 3 funkcija: XP, lygių, rango, progreso juostos ir statistikos skaičiavimas
  function updateProgress() {
    const completedSkills = skills.filter((s) => s.busena === "Atlikta");
    const totalXp = completedSkills.reduce((sum, s) => sum + s.xp, 0);

    let level = 1;
    let rank = "Pradedantysis";
    let progressPercent = 0;

    if (totalXp >= 300) {
      level = 4;
      rank = "Profesionalas";
      progressPercent = 100;
    } else if (totalXp >= 150) {
      level = 3;
      rank = "Specialistas";
      progressPercent = ((totalXp - 150) / 150) * 100;
    } else if (totalXp >= 50) {
      level = 2;
      rank = "Praktikantas";
      progressPercent = ((totalXp - 50) / 100) * 100;
    } else {
      level = 1;
      rank = "Pradedantysis";
      progressPercent = (totalXp / 50) * 100;
    }

    const roundedProgress = Math.min(100, Math.round(progressPercent));

    document.getElementById("totalXp").textContent = `${totalXp} XP`;
    document.getElementById("levelBadge").textContent = `${level} lygis`;
    document.getElementById("rankTitle").textContent = rank;

    document.getElementById("xpProgressBar").style.width = `${roundedProgress}%`;
    document.getElementById("xpProgressText").textContent =
      level === 4 ? "Maksimalus lygis (100%)" : `${roundedProgress}%`;

    // Statistika
    const totalCount = skills.length;
    const completedCount = completedSkills.length;
    const completedPercent = Math.round((completedCount / totalCount) * 100);

    document.getElementById("statTotal").textContent = totalCount;
    document.getElementById("statCompleted").textContent = completedCount;
    document.getElementById("statPercent").textContent = `${completedPercent}%`;

    updateAvatar(level);
    updateAchievements(completedCount, level);
  }

  // 4 funkcija: Vartotojo SVG ikonėlės keitimas pagal lygį (if / else)
  function updateAvatar(level) {
    const avatarImg = document.getElementById("userAvatar");
    if (level === 1) {
      avatarImg.src = "assets/img/avatar-lvl1.svg";
    } else if (level === 2) {
      avatarImg.src = "assets/img/avatar-lvl2.svg";
    } else if (level === 3) {
      avatarImg.src = "assets/img/avatar-lvl3.svg";
    } else {
      avatarImg.src = "assets/img/avatar-lvl4.svg";
    }
  }

  // 5 funkcija: Pasiekimų (Achievements) atnaujinimas
  function updateAchievements(completedCount, level) {
    toggleAchievement("ach-explorer", completedCount >= 1);
    toggleAchievement("ach-master", completedCount >= 4);
    toggleAchievement("ach-expert", level === 4);
  }

  function toggleAchievement(elementId, isUnlocked) {
    const card = document.getElementById(elementId);
    const statusLabel = card.querySelector(".ach-status");

    if (isUnlocked) {
      card.classList.remove("locked");
      card.classList.add("unlocked");
      statusLabel.textContent = "Atrakintas";
    } else {
      card.classList.remove("unlocked");
      card.classList.add("locked");
      statusLabel.textContent = "Neatrakintas";
    }
  }

  function renderAll() {
    renderKanban();
    updateProgress();
  }

  renderAll();
});