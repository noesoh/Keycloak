
const express = require("express");
const session = require("express-session");
const Keycloak = require("keycloak-connect");
const path = require("path");

const PORT = 9001;
const CLIENT_NAME = "Client 2";

require("dotenv").config({
  path: path.join(__dirname, ".env.b")
});

const CLIENT_ID = process.env.CLIENT_ID;
const CLIENT_SECRET = process.env.CLIENT_SECRET;
const SESSION_SECRET = process.env.SESSION_SECRET;

for (const [name, value] of Object.entries({
  KEYCLOAK_URL: process.env.KEYCLOAK_URL,
  KEYCLOAK_REALM: process.env.KEYCLOAK_REALM,
  CLIENT_ID,
  CLIENT_SECRET,
  SESSION_SECRET
})) {
  if (!value || value.startsWith("PASTE_") || value.startsWith("CHANGE_")) {
    throw new Error(`Missing environment variable: ${name}`);
  }
}

const app = express();
const memoryStore = new session.MemoryStore();

app.use(session({
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store: memoryStore,
  cookie: {
    httpOnly: true,
    sameSite: "lax",
    secure: false
  }
}));

const keycloak = new Keycloak({
  store: memoryStore,
  idpHint: "google"
}, {
  clientId: CLIENT_ID,
  serverUrl: process.env.KEYCLOAK_URL,
  realm: process.env.KEYCLOAK_REALM,
  credentials: { secret: CLIENT_SECRET }
});

app.use(keycloak.middleware());

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, ch => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[ch]));
}

// 로그인 전 화면
app.get("/", (req, res) => {
  res.send(`
<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Client 2</title>
  <style>
    * { box-sizing: border-box; }

    body {
      margin: 0;
      min-height: 100vh;
      display: flex;
      justify-content: center;
      align-items: center;
      background: #F3F0FF;
      font-family: Arial, sans-serif;
    }

    .container {
      width: 360px;
      padding: 40px 32px;
      background: white;
      border-radius: 12px;
      text-align: center;
    }

    h1 {
      margin: 0 0 12px;
      color: #6035B5;
      font-size: 30px;
    }

    p {
      margin-bottom: 28px;
      color: #777;
      font-size: 14px;
    }

    button {
      width: 100%;
      padding: 13px;
      border: none;
      border-radius: 6px;
      background: #7045C5;
      color: white;
      font-size: 14px;
      cursor: pointer;
    }

    button:hover { background: #6035B5; }
  </style>
</head>
<body>
  <div class="container">
    <h1>Welcome.</h1>
    <p>Google 계정으로 로그인하세요.</p>
    <button onclick="location.href='/secure'">
      Google 로그인
    </button>
  </div>
</body>
</html>
  `);
});

// 로그인 성공 화면
app.get("/secure", keycloak.protect(), (req, res) => {
  const token = req.kauth.grant.access_token.content;
  const username = token.preferred_username || token.name || token.sub;
  const email = token.email || "";

  res.send(`
    <!DOCTYPE html>
    <html lang="ko">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <title>Client 2 - Success</title>
      <style>
        body {
          margin: 0;
          min-height: 100vh;
          display: flex;
          justify-content: center;
          align-items: center;
          background: #f5f3ff;
          font-family: Arial, sans-serif;
        }

        .card {
          width: 380px;
          padding: 45px;
          text-align: center;
          background: white;
          border: 1px solid #ddd6fe;
          border-radius: 24px;
          box-shadow: 0 10px 35px rgba(109, 40, 217, 0.10);
        }

        .success {
          color: #7c3aed;
          font-size: 42px;
        }

        h1 { color: #5b21b6; }
        p { color: #57534e; }

        button {
          margin-top: 25px;
          padding: 13px 30px;
          border: none;
          border-radius: 12px;
          background: #7c3aed;
          color: white;
          cursor: pointer;
        }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="success">✓</div>
        <h1>Welcome!</h1>
        <p>Client 2 로그인에 성공했습니다.</p>
        <p>사용자: ${escapeHtml(username)}</p>
        <p>이메일: ${escapeHtml(email)}</p>
        <button onclick="location.href='/logout'">로그아웃</button>
      </div>
    </body>
    </html>
  `);
});

app.get("/logout", (req, res) => {
  const redirectUri = `http://localhost:${PORT}/`;

  req.session.destroy(() => {
    res.redirect(keycloak.logoutUrl(redirectUri));
  });
});

app.get("/health", (req, res) => {
  res.json({ ok: true, client: CLIENT_NAME, port: PORT });
});

app.listen(PORT, () => {
  console.log(`${CLIENT_NAME} running at http://localhost:${PORT}`);
  console.log(`Realm: ${process.env.KEYCLOAK_REALM}`);
  console.log(`Client ID: ${CLIENT_ID}`);
});
