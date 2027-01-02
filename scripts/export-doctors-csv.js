const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const doctorDir = path.join(root, "doctor");
const listingHtml = fs.readFileSync(path.join(root, "doctors.html"), "utf8");

function decode(value) {
  return String(value || "")
    .replace(/&amp;/g, "&").replace(/&bull;/g, "•").replace(/&mdash;/g, "—")
    .replace(/&ndash;/g, "–").replace(/&nbsp;/g, " ").replace(/&#39;/g, "'")
    .replace(/&#039;/g, "'").replace(/&rsquo;/g, "’").replace(/&lsquo;/g, "‘")
    .replace(/&rdquo;/g, "”").replace(/&ldquo;/g, "“").replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/\s+/g, " ").trim();
}

function strip(value) {
  return decode(String(value || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
}

function extract(pattern, text, group) {
  const match = text.match(pattern);
  return match ? decode(match[group || 1]) : "";
}

function extractList(pattern, text) {
  const match = text.match(pattern);
  if (!match) return [];
  return regexMatches(/<li[^>]*>([\s\S]*?)<\/li>/gi, match[1]).map((item) => strip(item[1]));
}

function regexMatches(pattern, text) {
  const flags = (pattern.ignoreCase ? "i" : "") + (pattern.multiline ? "m" : "") + "g";
  const regex = pattern.global ? pattern : new RegExp(pattern.source, flags);
  const result = [];
  let match;
  while ((match = regex.exec(text)) !== null) result.push(match);
  return result;
}

function csv(value) {
  const text = value == null ? "" : String(value);
  return /[",\r\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
}

const listingOrder = [];
const listingCards = regexMatches(/<a class="wc-doc-card" href="\.\/doctor\/([^"]+)">([\s\S]*?)<\/a>/gi, listingHtml);
listingCards.forEach((card, index) => {
  listingOrder.push({ slug: card[1], order: index + 1 });
});
const listingMap = new Map(listingOrder.map((item) => [item.slug, item.order]));

const headers = [
  "active","display_order","listing_active","slug","name","qualification","role","location",
  "photo_url","photo_alt","profile_url","lede","specialties","experience","experience_label",
  "founding_team","consultation_mode","phone","linkedin_url","bio","honours","expertise",
  "stats_json","cta_text","cta_phone"
];

const rows = fs.readdirSync(doctorDir).filter((file) => file.endsWith(".html")).map((file) => {
  const slug = file.replace(/\.html$/, "");
  const html = fs.readFileSync(path.join(doctorDir, file), "utf8");
  const name = extract(/<h1>([\s\S]*?)<\/h1>/i, html, 1);
  const role = extract(/<p class="wc-role">([\s\S]*?)<\/p>/i, html, 1);
  const qualification = extract(/<span class="pill"><i[^>]*><\/i>\s*([\s\S]*?)<\/span>/i, html, 1);
  const photoUrl = extract(/<div class="wc-photo">[\s\S]*?<img src="([^"]+)"/i, html, 1).replace(/^..\//, "./");
  const lede = extract(/<p class="wc-lede">([\s\S]*?)<\/p>/i, html, 1);
  const specialties = extractList(/<ul class="wc-tags">([\s\S]*?)<\/ul>/i, html);
  const experience = extract(/<span class="exp">[\s\S]*?<b>([\s\S]*?)<\/b>/i, html, 1).replace("+", "").trim();
  const bioHtml = extract(/<div class="wc-bio">([\s\S]*?)<\/div>/i, html, 1);
  const bio = decode(bioHtml
    .replace(/<h3[^>]*>/gi, "||").replace(/<\/h3>/gi, "||")
    .replace(/<p[^>]*>/gi, "||").replace(/<\/p>/gi, "||")
    .replace(/<li[^>]*>/gi, "||").replace(/<\/li>/gi, "||")
    .replace(/<br[^>]*>/gi, "||").replace(/<[^>]+>/g, " ")
    .replace(/\|\|\s*\|\|/g, "||")).replace(/^\|\|+|\|\|+$/g, "").trim();
  const honoursMatch = bioHtml.match(/<h3[^>]*>\s*International Honours\s*<\/h3>\s*<ul[^>]*>([\s\S]*?)<\/ul>/i);
  const honours = honoursMatch ? regexMatches(/<li[^>]*>([\s\S]*?)<\/li>/gi, honoursMatch[1]).map((item) => strip(item[1])) : [];
  const expertise = extractList(/<div class="wc-exp-grid">([\s\S]*?)<\/div>\s*<\/div>/i, html).length
    ? extractList(/<div class="wc-exp-grid">([\s\S]*?)<\/div>\s*<\/div>/i, html)
    : regexMatches(/<div class="wc-exp-card">[\s\S]*?<h3>([\s\S]*?)<\/h3>/gi, html).map((item) => strip(item[1]));
  const stats = regexMatches(/<div class="stat"><b>([\s\S]*?)<\/b><span>([\s\S]*?)<\/span><\/div>/gi, html)
    .map((item) => ({ value: strip(item[1]), label: strip(item[2]) }));
  const foundingTeam = stats.find((stat) => /Founding Team/i.test(stat.label));
  const consultationMode = stats.find((stat) => /In-Clinic/i.test(stat.label));
  const phone = extract(/<a class="wc-btn wc-btn-ghost" href="tel:([^"]+)"/i, html, 1);
  const linkedin = extract(/<a class="wc-linkedin" href="([^"]+)"/i, html, 1);
  const listingOrder = listingMap.get(slug);
  return {
    active: "TRUE",
    display_order: listingOrder || 999,
    listing_active: listingOrder ? "TRUE" : "FALSE",
    slug,
    name,
    qualification,
    role,
    location: "Kanpur",
    photo_url: photoUrl,
    photo_alt: name,
    profile_url: "./doctor-profile.html?slug=" + slug,
    lede,
    specialties: specialties.join("|"),
    experience,
    experience_label: experience ? "Years Experience" : "",
    founding_team: foundingTeam ? foundingTeam.value : "",
    consultation_mode: consultationMode ? consultationMode.value : "",
    phone,
    linkedin_url: linkedin,
    bio,
    honours: honours.join("|"),
    expertise: expertise.join("|"),
    stats_json: JSON.stringify(stats),
    cta_text: "Book a confidential online consultation or visit our Kanpur clinic. Safe, natural & personalised homeopathic care for you and your family.",
    cta_phone: phone
  };
});

const csvText = headers.join(",") + "\n" + rows.map((row) => headers.map((header) => csv(row[header])).join(",")).join("\n") + "\n";
fs.writeFileSync(path.join(root, "doctors-sheet.csv"), csvText, "utf8");
console.log("Exported " + rows.length + " doctors to doctors-sheet.csv");
