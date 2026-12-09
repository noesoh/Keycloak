
const path = require("path");
const express = require("express");
const session = require("express-session");
const Keycloak = require("keycloak-connect");

// Client 1 / Client 2 구분
const isClient1 = path.basename(__dirname) === "client1";

require("dotenv").config({
  path: path.join(__dirname, isClient1 ? ".env.a" : ".env.b")
});

const PORT = isClient1 ? 9000 : 9001;
const CLIENT_NAME = isClient1 ? "Client 1" : "Client 2";

const CLIENT_ID = process.env.CLIENT_ID;
const CLIENT_SECRET = process.env.CLIENT_SECRET;
const SESSION_SECRET = process.env.SESSION_SECRET;

// Google Identity Provider alias
const GOOGLE_IDP_ALIAS = "google";

// 환경변수 확인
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

// Session 설정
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

// Keycloak 설정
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

// 1. 최초 접속 화면 (로그인 전)
app.get("/", (req, res) => {
  res.send(`
<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Client 1</title>
  <style>
    * { box-sizing: border-box; }

    body {
      margin: 0;
      min-height: 100vh;
      display: flex;
      justify-content: center;
      align-items: center;
      background: #F5F5F5;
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
      color: #171717;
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
      background: #222;
      color: white;
      font-size: 14px;
      cursor: pointer;
    }

    button:hover { background: #444; }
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


// 2. 로그인 후 화면 (인증 필요)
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
      <title>Client 1 - 로그인 완료</title>
      <style>
        * { box-sizing: border-box; }

        body {
          margin: 0;
          min-height: 100vh;
          display: flex;
          justify-content: center;
          align-items: center;
          background: #F5F5F5;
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
          color: #171717;
          font-size: 28px;
        }

        p {
          color: #777;
          font-size: 14px;
          line-height: 1.6;
        }

        button {
          width: 100%;
          margin-top: 20px;
          padding: 13px;
          border: none;
          border-radius: 6px;
          background: #222;
          color: white;
          font-size: 14px;
          cursor: pointer;
        }

        button:hover { background: #444; }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>Login Successful.</h1>
        <p>Client 1</p>
        <p>사용자: ${username}</p>
        <p>이메일: ${email}</p>

        <button onclick="location.href='/logout'">
          로그아웃
        </button>
      </div>
    </body>
    </html>
  `);
});

// 3. 로그아웃
app.get("/logout", (req, res) => {
  const redirectUri = `http://localhost:${PORT}/`;

  req.session.destroy(() => {
    res.redirect(keycloak.logoutUrl(redirectUri));
  });
});

// 서버 상태 확인
app.get("/health", (req, res) => {
  res.json({
    ok: true,
    client: CLIENT_NAME,
    port: PORT
  });
});

app.listen(PORT, () => {
  console.log(`${CLIENT_NAME} running at http://localhost:${PORT}`);
  console.log(`Realm: ${process.env.KEYCLOAK_REALM}`);
  console.log(`Client ID: ${CLIENT_ID}`);
});
