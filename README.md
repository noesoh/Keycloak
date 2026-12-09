# SSO 구현 및 동작 원리 분석

## 과제 목표

Keycloak을 이용하여 두 개의 웹 서비스에 SSO(Single Sign-On)를 적용하고, 실제 동작을 확인한다.

## 수행 내용

1. 웹 서비스 구현
    - 웹 서비스 A, B를 각각 구현한다.
    - Keycloak을 이용하여 두 서비스의 인증 기능을 구현한다.
2. SSO 동작 검증
    - 서비스 A에 로그인한 후 서비스 B에 접근했을 때 추가 로그인 없이 접속되는지 확인한다.
    - 로그아웃하거나 새로운 브라우저 세션에서 접근했을 때 인증이 필요한지 확인한다.
    - 테스트 결과를 화면 캡처와 함께 정리한다.
3. 동작 원리 정리
    - Keycloak을 이용하여 SSO가 동작하는 원리를 간단히 설명한다.

## 폴더 구조

```text
keycloak/
├── client1/
│   ├── server.js
│   ├── .env.a
│   └── public/style.css
├── client2/
│   ├── server.js
│   ├── .env.b
│   └── public/style.css
├── .gitignore
├── docker-compose.yml
├── package.json
└── README.md
```

## Keycloak Client 설정

두 서비스는 동일한 Realm을 사용하며, 각각 별도의 Client를 등록한다.

1. 서비스 A
    - ID: `client1`
    - Valid redirect URIs: `http://localhost:9000/*`
    - Valid post logout redirect URIs: `http://localhost:9000/`
    - Web origins: `http://localhost:9000`
2. 서비스 B
    - ID: `client2`
    - Valid redirect URIs: `http://localhost:9001/*`
    - Valid post logout redirect URIs: `http://localhost:9001/`
    - Web origins: `http://localhost:9001`

## 설치 및 실행

1. 패키지 설치
프로젝트 최상위 폴더에서 한 번 실행한다.

```bash
npm install
```

2. Keycloak 실행
프로젝트 최상위 폴더에서 Docker 컨테이너를 실행한다.

```bash
docker compose up -d
```

3. Client 서버 실행
각 Client 폴더에서 별도의 터미널을 열어 서버를 실행한다.

터미널 1:
```bash
cd client1
node server.js
```

터미널 2:
```bash
cd client2
node server.js
```

4. 접속 주소:
- client1: http://localhost:9000
- client2: http://localhost:9001
