(function () {
  "use strict";

  function createCard(doctor) {
    var profileUrl = doctor.profile_url || "";
    var card = document.createElement(profileUrl ? "a" : "article");
    card.className = "wc-doc-card";
    if (profileUrl) card.href = profileUrl;

    var photo = document.createElement("span");
    photo.className = "wc-doc-photo";
    var image = document.createElement("img");
    image.loading = "lazy";
    image.decoding = "async";
    image.src = doctor.photo_url || "";
    image.alt = doctor.photo_alt || doctor.name || "Doctor";
    image.width = 400;
    image.height = 500;
    photo.appendChild(image);

    var body = document.createElement("span");
    body.className = "wc-doc-body";
    var name = document.createElement("span");
    name.className = "wc-doc-name";
    name.textContent = doctor.name || "";
    var qualification = document.createElement("span");
    qualification.className = "wc-doc-qual";
    qualification.textContent = doctor.qualification || "";
    var link = document.createElement("span");
    link.className = "wc-doc-link";
    link.textContent = "View Profile";
    body.append(name, qualification, link);
    card.append(photo, body);
    return card;
  }

  var grid = document.getElementById("wc-docs-grid");
  if (!grid || !window.HomoeoKureDoctors) return;
  window.HomoeoKureDoctors.loadDoctors().then(function (doctors) {
    var listing = doctors.filter(function (doctor) {
      return window.HomoeoKureDoctors.isTrue(doctor.listing_active);
    });
    if (!listing.length) return;
    grid.replaceChildren.apply(grid, listing.map(createCard));
    var badge = document.querySelector(".wc-docs-badge");
    if (badge) badge.textContent = listing.length + "+ Specialist Doctors";
  }).catch(function () {
    // Existing static cards remain visible when the Sheet is temporarily unavailable.
  });
})();
