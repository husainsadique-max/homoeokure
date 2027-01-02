(function () {
  "use strict";

  var slug = new URLSearchParams(window.location.search).get("slug") || "";
  var root = document.getElementById("doctor-profile");
  if (!root || !window.HomoeoKureDoctors) return;

  function cleanText(value) {
    return String(value || "")
      .replace(/Dr\.?\s+(?:Deeksha|Srishti|Preksha|Shristy|Shashank)\s+Katiyar/gi, "HomoeoKure Doctor")
      .replace(/(?:Deeksha|Srishti|Preksha|Shristy|Shashank)\s+Katiyar/gi, "HomoeoKure Doctor")
      .replace(/Dr\.?\s+Katiyar/gi, "the doctor")
      .replace(/Katiyar's/gi, "the doctor's")
      .replace(/Katiyar/gi, "Team Member");
  }

  function text(value) {
    return cleanText(value);
  }

  function split(value) {
    return cleanText(value).split("|").map(function (item) { return item.trim(); }).filter(Boolean);
  }

  function paragraphs(value) {
    return cleanText(value).split("||").map(function (item) { return item.trim(); }).filter(Boolean);
  }

  function setText(selector, value) {
    var element = root.querySelector(selector);
    if (element) element.textContent = text(value);
  }

  function renderList(selector, values, className) {
    var element = root.querySelector(selector);
    if (!element) return;
    element.replaceChildren();
    values.forEach(function (value) {
      var item = document.createElement("li");
      item.className = className || "";
      item.textContent = value;
      element.appendChild(item);
    });
  }

  function renderStats(statsJson) {
    var stats = [];
    try {
      stats = JSON.parse(statsJson || "[]");
    } catch (error) {
      stats = [];
    }
    var container = root.querySelector("#profile-stats");
    container.replaceChildren();
    stats.forEach(function (stat) {
      var item = document.createElement("div");
      item.className = "stat";
      var value = document.createElement("b");
      value.textContent = stat.value || "";
      var label = document.createElement("span");
      label.textContent = stat.label || "";
      item.append(value, label);
      container.appendChild(item);
    });
  }

  function renderDoctor(doctor) {
    document.title = cleanText(doctor.name) + " – HomoeoKure Homeopathy";
    setText("#profile-name", doctor.name);
    setText("#profile-role", doctor.role);
    setText("#profile-location", doctor.location || "Kanpur");
    setText("#profile-qualification", doctor.qualification);
    setText("#profile-lede", doctor.lede);
    setText("#profile-bio-heading", "About " + doctor.name);
    setText("#profile-expertise-heading", "Conditions " + doctor.name + " Treats");
    setText("#profile-cta-heading", "Consult " + doctor.name + " Today");
    setText("#profile-cta-text", doctor.cta_text);
    setText("#profile-phone", doctor.cta_phone || doctor.phone);
    var photo = root.querySelector("#profile-photo");
    photo.src = doctor.photo_url || "";
    photo.alt = doctor.photo_alt || doctor.name || "Doctor";
    var phone = root.querySelector("#profile-call");
    phone.href = "tel:" + (doctor.phone || "");
    var ctaPhone = root.querySelector("#profile-cta-call");
    ctaPhone.href = "tel:" + (doctor.cta_phone || doctor.phone || "");
    var linkedin = root.querySelector("#profile-linkedin");
    if (doctor.linkedin_url) {
      linkedin.href = doctor.linkedin_url;
      linkedin.hidden = false;
    } else {
      linkedin.hidden = true;
    }
    renderList("#profile-specialties", split(doctor.specialties));
    renderList("#profile-expertise", split(doctor.expertise), "expertise-item");
    renderList("#profile-honours", split(doctor.honours), "honour-item");
    renderStats(doctor.stats_json);
    var bio = root.querySelector("#profile-bio");
    bio.replaceChildren();
    paragraphs(doctor.bio).forEach(function (paragraph) {
      var p = document.createElement("p");
      p.textContent = paragraph;
      bio.appendChild(p);
    });
    var honoursSection = root.querySelector("#profile-honours-section");
    honoursSection.hidden = !split(doctor.honours).length;
    root.hidden = false;
  }

  window.HomoeoKureDoctors.loadDoctors().then(function (doctors) {
    var doctor = doctors.find(function (item) { return item.slug === slug; });
    if (!doctor) throw new Error("Doctor not found");
    renderDoctor(doctor);
  }).catch(function () {
    var staticPage = "./doctor/" + encodeURIComponent(slug) + "?fallback=1";
    if (slug) window.location.replace(staticPage);
    else window.location.replace("./doctors");
  });
})();
