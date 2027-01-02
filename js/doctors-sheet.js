(function () {
  "use strict";

  var config = {
    sheetId: "1r0Vu3N0ZESjtkDc7F3CROlMk-_Zoe_lr1-xsNPTeDxM",
    gid: "0"
  };

  function parseCsv(text) {
    var rows = [];
    var row = [];
    var value = "";
    var quoted = false;
    for (var i = 0; i < text.length; i += 1) {
      var char = text[i];
      if (char === '"' && quoted && text[i + 1] === '"') {
        value += '"';
        i += 1;
      } else if (char === '"') {
        quoted = !quoted;
      } else if (char === "," && !quoted) {
        row.push(value);
        value = "";
      } else if ((char === "\n" || char === "\r") && !quoted) {
        if (char === "\r" && text[i + 1] === "\n") i += 1;
        row.push(value);
        rows.push(row);
        row = [];
        value = "";
      } else {
        value += char;
      }
    }
    if (value || row.length) {
      row.push(value);
      rows.push(row);
    }
    if (!rows.length) return [];
    var headers = rows.shift().map(function (header) { return header.trim(); });
    return rows.filter(function (cells) {
      return cells.some(function (cell) { return cell.trim(); });
    }).map(function (cells) {
      var record = {};
      headers.forEach(function (header, index) {
        record[header] = (cells[index] || "").trim();
      });
      return record;
    });
  }

  function isTrue(value) {
    return /^(true|1|yes|y)$/i.test(String(value || "").trim());
  }

  async function fetchText(url) {
    var response = await fetch(url, { cache: "no-store" });
    if (!response.ok) throw new Error("Sheet request failed: " + response.status);
    return response.text();
  }

  async function loadDoctors() {
    var apiUrl = "/api/doctors?sheetId=" + encodeURIComponent(config.sheetId) + "&gid=" + encodeURIComponent(config.gid);
    var directUrl = "https://docs.google.com/spreadsheets/d/" + config.sheetId + "/gviz/tq?tqx=out:csv&gid=" + config.gid;
    var text;
    try {
      text = await fetchText(apiUrl);
    } catch (apiError) {
      text = await fetchText(directUrl);
    }
    return parseCsv(text).filter(function (doctor) {
      return isTrue(doctor.active);
    }).sort(function (a, b) {
      return Number(a.display_order || 9999) - Number(b.display_order || 9999);
    });
  }

  window.HomoeoKureDoctors = {
    loadDoctors: loadDoctors,
    isTrue: isTrue,
    parseCsv: parseCsv
  };
})();
