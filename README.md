# Keycloak SSO - 독립 Client 환경 변수 / 포트 분리

## 폴더 구조

```text
keycloak-sso/
├── client1/
│   ├── server.js
│   ├── .env.a
│   └── public/style.css
├── client2/
│   ├── server.js
│   ├── .env.b
│   └── public/style.css
├── package.json
├── .gitignore
└── README.md
```

## 환경 변수

- Client 1은 `client1/.env.a`만 읽습니다.
- Client 2는 `client2/.env.b`만 읽습니다.
- 각 파일에 해당 Client의 Secret을 입력하세요.
- `.env.a`, `.env.b` 모두 Git에 커밋하지 마세요.

## Keycloak Client 설정

Realm은 두 서비스가 동일하게 사용합니다.

- Client 1 ID: `service-a`
- Client 1 Valid redirect URIs: `http://localhost:9000/*`
- Client 1 Web origins: `http://localhost:9000`
- Client 2 ID: `service-b`
- Client 2 Valid redirect URIs: `http://localhost:9001/*`
- Client 2 Web origins: `http://localhost:9001`

두 Client 모두 OpenID Connect, Client authentication ON, Standard flow 활성화가 필요합니다. 각각의 Credentials 탭에서 Client Secret을 복사합니다.

## 설치

프로젝트 최상위 폴더에서 한 번 실행합니다.

```bash
npm install
```

## 실행

터미널 1:
```bash
npm run start:client1
```

터미널 2:
```bash
npm run start:client2
```

접속 주소:
- Client 1: http://localhost:9000
- Client 2: http://localhost:9001

## SSO 검증

1. Client 1에 로그인합니다.
2. Client 1에서 Client 2로 이동합니다.
3. Keycloak SSO 세션이 유지 중이면 추가 로그인 없이 Client 2에 접속합니다.
4. 로그아웃 후 재접속 시 로그인 여부를 확인합니다.
5. 시크릿 창에서 접속해 새 브라우저 세션에서는 인증이 필요한지 확인합니다.

## 참고

- 각 서비스는 별도 Express 프로세스와 별도 세션 저장소를 사용합니다.
- Keycloak Realm과 사용자 계정은 공유합니다.
- 애플리케이션 세션과 Keycloak SSO 세션은 별개입니다.
- `MemoryStore`는 실습용입니다. 운영 환경에서는 영속 세션 저장소와 HTTPS를 사용하세요.
- Keycloak 문서: https://www.keycloak.org/securing-apps/nodejs-adapter
