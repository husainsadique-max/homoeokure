(function () {
  var whatsappNumber = "918840776178";

  function humanize(name) {
    return name
      .replace(/\[\]$/, "")
      .replace(/_/g, " ")
      .replace(/\b\w/g, function (letter) {
        return letter.toUpperCase();
      });
  }

  function getFieldLabel(field) {
    if (field.type === "checkbox" || field.type === "radio") {
      var group = field.closest(".hero-form-group, .form-group, .col-sm-12, .rv-sym-grid");
      if (group) {
        var groupLabel = group.querySelector("label.main_lebel, .rv-sym-label");
        if (groupLabel) return groupLabel.textContent.trim();

        var parent = group.parentElement;
        if (parent) {
          groupLabel = parent.querySelector(".rv-sym-label");
          if (groupLabel) return groupLabel.textContent.trim();
        }
      }
    }

    if (field.id) {
      var explicitLabel = document.querySelector('label[for="' + field.id + '"]');
      if (explicitLabel) return explicitLabel.textContent.trim();
    }

    var wrappingLabel = field.closest("label");
    if (wrappingLabel) return wrappingLabel.textContent.trim();

    var group = field.closest(".hero-form-group, .form-group, .col-sm-12");
    if (group) {
      var label = group.querySelector("label.main_lebel, .rv-sym-label, label");
      if (label) return label.textContent.trim();
    }

    return humanize(field.name || field.id || "Field");
  }

  function collectForm(form) {
    var values = {};
    var labels = {};
    var fields = form.querySelectorAll("input, select, textarea");

    Array.prototype.forEach.call(fields, function (field) {
      if (!field.name || field.disabled) return;
      if ((field.type === "checkbox" || field.type === "radio") && !field.checked) return;

      var key = field.name.replace(/\[\]$/, "");
      var value = field.value;
      if (field.tagName === "SELECT" && field.multiple) {
        value = Array.prototype.map.call(field.selectedOptions, function (option) {
          return option.value;
        }).join(", ");
      }

      if (values[key] === undefined) values[key] = [];
      values[key].push(value);
      labels[key] = getFieldLabel(field);
    });

    return Object.keys(values).map(function (key) {
      var label = labels[key] || humanize(key);
      var value = values[key].join(", ") || "(not provided)";
      return label + ": " + value;
    });
  }

  function buildMessage(form) {
    var lines = [
      "New consultation request",
      "Page: " + document.title,
      "URL: " + window.location.href,
      ""
    ];

    var details = collectForm(form);
    if (details.length) lines.push(details.join("\n"));
    else lines.push("(No form fields found)");

    return lines.join("\n");
  }

  document.addEventListener("click", function (event) {
    var button = event.target.closest("#button_start_treatment");
    if (!button) return;

    var form = button.form || document.getElementById("start_treatment_form");
    if (!form) return;

    event.preventDefault();
    event.stopImmediatePropagation();

    var message = buildMessage(form);
    var url = "https://wa.me/" + whatsappNumber + "?text=" + encodeURIComponent(message);
    window.open(url, "_blank", "noopener");
  }, true);
})();
