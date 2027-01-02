const http = require("http");
const fs = require("fs");
const path = require("path");
const https = require("https");
const url = require("url");

const root = __dirname;
const port = Number(process.env.PORT) || 5173;
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".json": "application/json; charset=utf-8"
};

http.createServer((request, response) => {
  const requestPath = request.url.split("?")[0];
  const doctorRoute = requestPath.match(/^\/doctor\/([A-Za-z0-9-]+)$/);
  if (doctorRoute) {
    response.writeHead(302, {
      "Location": "/doctor-profile.html?slug=" + encodeURIComponent(doctorRoute[1])
    });
    response.end();
    return;
  }
  if (requestPath === "/api/doctors") {
    const query = url.parse(request.url, true).query;
    const sheetId = query.sheetId || "";
    const gid = query.gid || "0";
    if (!/^[A-Za-z0-9_-]{20,}$/.test(sheetId) || !/^\d+$/.test(gid)) {
      response.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
      response.end("Invalid sheet parameters");
      return;
    }
    const csvUrl = "https://docs.google.com/spreadsheets/d/" + sheetId + "/export?format=csv&gid=" + gid;
    function proxySheet(sheetUrl, redirectsLeft) {
      https.get(sheetUrl, (sheetResponse) => {
        var redirect = sheetResponse.headers.location;
        if (redirect && redirectsLeft > 0 && [301, 302, 303, 307, 308].indexOf(sheetResponse.statusCode) !== -1) {
          sheetResponse.resume();
          proxySheet(url.resolve(sheetUrl, redirect), redirectsLeft - 1);
          return;
        }
        if (sheetResponse.statusCode !== 200) {
          response.writeHead(502, { "Content-Type": "text/plain; charset=utf-8" });
          response.end("Unable to load Google Sheet");
          sheetResponse.resume();
          return;
        }
        response.writeHead(200, {
          "Content-Type": "text/csv; charset=utf-8",
          "Access-Control-Allow-Origin": "*"
        });
        sheetResponse.pipe(response);
      }).on("error", () => {
        response.writeHead(502, { "Content-Type": "text/plain; charset=utf-8" });
        response.end("Unable to load Google Sheet");
      });
    }
    proxySheet(csvUrl, 5);
    return;
  }
  let filePath = path.join(root, requestPath === "/" ? "index.html" : requestPath);
  if (requestPath !== "/" && path.extname(filePath) === "") filePath += ".html";
  if (filePath.indexOf(root) !== 0) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }
  fs.stat(filePath, (statError, stats) => {
    if (!statError && stats.isDirectory()) filePath = path.join(filePath, "index.html");
    fs.readFile(filePath, (readError, content) => {
      if (readError) {
        response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        response.end("Not found");
        return;
      }
      response.writeHead(200, { "Content-Type": types[path.extname(filePath)] || "application/octet-stream" });
      response.end(content);
    });
  });
}).listen(port, () => {
  console.log("Server running at http://localhost:" + port);
});
