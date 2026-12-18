<p align="center"><img src="docs/site/logo.svg" width="90" alt="Mutual Authentication Lab project mark"></p>

<p align="center">🌐 <strong><a href="https://brianlukonsolo.github.io/LearnMutualAuthentication/">Open the live project page →</a></strong></p>

<p align="center"><img src="docs/site/preview.gif" width="800" alt="Recorded browser companion preview for Mutual Authentication Lab; no backend execution is implied"></p>

# 🔐 Learn Mutual Authentication with Docker Compose

Welcome! This project teaches **mutual authentication** from scratch and gives you a fully working local example.

You will run four containers:

| Container | Job |
| --- | --- |
| 🏭 `cert-generator` | Creates a private tutorial Certificate Authority (CA) and service certificates |
| 🧑‍💻 `service-a` | Acts as the client system that calls another service |
| 🛡️ `service-b` | Acts as the protected server that requires a valid client certificate |
| 🎨 `frontend` | Provides a React User Interface (UI) walkthrough and live demo buttons |

By the end, you will understand how two systems can prove their identities to each other before exchanging data.

---

## 🌈 What Is Mutual Authentication?

Most people know ordinary Hypertext Transfer Protocol Secure (HTTPS):

1. Your browser connects to a website.
2. The website presents a certificate.
3. Your browser checks that certificate.
4. You know you are talking to the real website.

That is **server authentication**.

**Mutual authentication** goes one step further:

1. The client checks the server certificate.
2. The server also checks the client certificate.
3. Both sides prove who they are.

This is often called **mutual Transport Layer Security (mTLS)**.

---

## 🧠 The Big Idea

In this project:

```mermaid
flowchart LR
  A[Service A<br/>Client system<br/>Client certificate]
  B[Service B<br/>Protected server<br/>Server certificate]
  CA[Certificate Authority<br/>CA]

  CA -->|signs client certificate| A
  CA -->|signs server certificate| B
  A -->|HTTPS + client certificate| B
  B -->|private data only after mTLS succeeds| A
```

The request only succeeds when:

- ✅ Service A trusts Service B's server certificate
- ✅ Service B trusts Service A's client certificate
- ✅ Both certificates were signed by the same trusted tutorial CA

If Service A does **not** send a client certificate, Service B blocks the request during the Transport Layer Security (TLS) handshake.

---

## 📦 Prerequisites

You only need:

- 🐳 Docker
- 🧩 Docker Compose

No Node.js, Open Secure Sockets Layer (OpenSSL), or React setup is required on your machine. Everything runs in containers.

---

## 🚀 Quick Start

From this folder, run:

```bash
docker compose up --build
```

Then open:

```text
http://localhost:3000
```

You can also test the backend directly:

```bash
curl http://localhost:8080/api/demo/success
curl http://localhost:8080/api/demo/no-client-cert
```

---

## 🧭 Step-by-Step Learning Path

### 1. 🏭 Create a private Certificate Authority

The `cert-generator` container creates:

- `ca.crt`
- `ca.key`

The CA is the root of trust. In real systems, protect the CA private key carefully.

### 2. 🛡️ Create the server certificate

Service B receives:

- `service-b-server.crt`
- `service-b-server.key`

Service A uses `ca.crt` to verify that Service B's certificate is trusted.

### 3. 🧑‍💻 Create the client certificate

Service A receives:

- `service-a-client.crt`
- `service-a-client.key`

Service B uses `ca.crt` to verify that Service A's certificate is trusted.

### 4. 🔒 Configure Service B to require client certificates

Service B starts an HTTPS server with:

```js
requestCert: true,
rejectUnauthorized: true
```

That means:

- `requestCert: true` asks the caller for a client certificate
- `rejectUnauthorized: true` rejects callers that do not provide a trusted certificate

### 5. ✅ Make a trusted request

Service A calls Service B with:

- the CA certificate
- its client certificate
- its client private key

The request succeeds.

### 6. ❌ Make an untrusted request

Service A calls Service B again, but without its client certificate.

The request fails because Service B cannot authenticate the client.

---

## 🔁 Request Sequence

```mermaid
sequenceDiagram
  participant A as Service A
  participant B as Service B
  participant CA as Trusted CA

  A->>B: Start TLS connection
  B->>A: Present server certificate
  A->>CA: Verify server certificate chain
  B->>A: Request client certificate
  A->>B: Present client certificate
  B->>CA: Verify client certificate chain
  B->>A: Return private data
```

---

## 🧪 Demo Endpoints

| Uniform Resource Locator (URL) | What it does |
| --- | --- |
| `http://localhost:3000` | React learning UI |
| `http://localhost:8080/health` | Service A health check |
| `http://localhost:8080/api/overview` | Explains the demo flow |
| `http://localhost:8080/api/certificates` | Lists the generated certificate roles |
| `http://localhost:8080/api/demo/success` | Calls Service B with a trusted client certificate |
| `http://localhost:8080/api/demo/no-client-cert` | Calls Service B without a client certificate |

---

## 🗂️ Project Structure

```text
.
├── cert-generator/
│   ├── Dockerfile
│   └── generate-certs.sh
├── frontend/
│   ├── Dockerfile
│   ├── package.json
│   └── src/
├── services/
│   ├── service-a/
│   │   ├── Dockerfile
│   │   ├── package.json
│   │   └── src/server.js
│   └── service-b/
│       ├── Dockerfile
│       ├── package.json
│       └── src/server.js
├── docker-compose.yml
└── README.md
```

---

## 🔍 How the Certificates Are Shared

Docker Compose creates a named volume:

```yaml
volumes:
  mtls-certs:
```

The `cert-generator` writes certificates into that volume.

Service A and Service B mount the same volume as read-only:

```yaml
volumes:
  - mtls-certs:/certs:ro
```

This keeps certificate generation separate from application code.

---

## 🧯 Troubleshooting

### Port already in use

If port `3000` or `8080` is already used, edit `docker-compose.yml` and change the left side of the port mapping:

```yaml
ports:
  - "3001:3000"
```

### Start fresh certificates

Certificates are stored in a Docker volume. To delete them and regenerate:

```bash
docker compose down -v
docker compose up --build
```

### See logs

```bash
docker compose logs service-a
docker compose logs service-b
docker compose logs cert-generator
```

---

## 🧱 Real-World Notes

This project is intentionally simple, but the concepts are real.

In production you should also think about:

- 🔁 certificate rotation
- 📅 expiration monitoring
- 🧾 certificate revocation
- 🔐 private key storage
- 🧭 service identity naming
- 🧪 automated tests for trusted and untrusted clients
- 🏛️ whether to use a private Public Key Infrastructure (PKI), service mesh, or cloud certificate manager

---

## 🎯 What You Learned

You built a working mTLS flow where:

- 🎓 a CA creates trust
- 🛡️ the server proves its identity
- 🧑‍💻 the client proves its identity
- 🔒 the server rejects unauthenticated clients
- 🎨 the React UI demonstrates success and failure paths

That is the core of mutual authentication between two systems.

## 🌐 GitHub Pages

The [live project page](https://brianlukonsolo.github.io/LearnMutualAuthentication/) publishes from **`main` → `/docs`**. Its browser companion is static; use the original application instructions for backend, model, database or compiler execution. Edit `docs/index.html` and `docs/site/` to update the site. The project logo and GIF above preview the browser page.
