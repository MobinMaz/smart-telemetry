
const http = require("node:http");

const PORT = 3000;

const server = http.createServer((req, res) => {

  res.setHeader("Content-Type", "application/json");

  if (req.url === "/" && req.method === "GET") {
    res.writeHead(200);
    res.end(JSON.stringify({
      message: "Smart Telemetry Backend is running!"
    }));
  }

  else if (req.url === "/health" && req.method === "GET") {
    res.writeHead(200);
    res.end(JSON.stringify({
      status: "OK",
      server: "online"
    }));
  }

  else {
    res.writeHead(404);
    res.end(JSON.stringify({
      message: "Route not found"
    }));
  }

});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
