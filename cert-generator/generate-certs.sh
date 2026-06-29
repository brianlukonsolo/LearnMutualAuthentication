#!/usr/bin/env bash
set -euo pipefail

CERT_DIR=/certs
mkdir -p "$CERT_DIR"

if [[ -f "$CERT_DIR/ca.crt" && -f "$CERT_DIR/service-a-client.crt" && -f "$CERT_DIR/service-b-server.crt" ]]; then
  echo "Certificates already exist in $CERT_DIR"
  exit 0
fi

rm -f "$CERT_DIR"/*

echo "Creating tutorial CA..."
openssl genrsa -out "$CERT_DIR/ca.key" 4096
openssl req -x509 -new -nodes \
  -key "$CERT_DIR/ca.key" \
  -sha256 \
  -days 3650 \
  -out "$CERT_DIR/ca.crt" \
  -subj "/C=GB/ST=Learning/L=Local/O=Learn Mutual Authentication/OU=Tutorial CA/CN=learn-mtls-root-ca"

echo "Creating Service B server certificate..."
openssl genrsa -out "$CERT_DIR/service-b-server.key" 2048
openssl req -new \
  -key "$CERT_DIR/service-b-server.key" \
  -out "$CERT_DIR/service-b-server.csr" \
  -subj "/C=GB/ST=Learning/L=Local/O=Learn Mutual Authentication/OU=Server/CN=service-b"
cat > "$CERT_DIR/service-b-server.ext" <<EOF
authorityKeyIdentifier=keyid,issuer
basicConstraints=CA:FALSE
keyUsage=digitalSignature,keyEncipherment
extendedKeyUsage=serverAuth
subjectAltName=@alt_names

[alt_names]
DNS.1=service-b
DNS.2=localhost
EOF
openssl x509 -req \
  -in "$CERT_DIR/service-b-server.csr" \
  -CA "$CERT_DIR/ca.crt" \
  -CAkey "$CERT_DIR/ca.key" \
  -CAcreateserial \
  -out "$CERT_DIR/service-b-server.crt" \
  -days 825 \
  -sha256 \
  -extfile "$CERT_DIR/service-b-server.ext"

echo "Creating Service A client certificate..."
openssl genrsa -out "$CERT_DIR/service-a-client.key" 2048
openssl req -new \
  -key "$CERT_DIR/service-a-client.key" \
  -out "$CERT_DIR/service-a-client.csr" \
  -subj "/C=GB/ST=Learning/L=Local/O=Learn Mutual Authentication/OU=Client/CN=service-a"
cat > "$CERT_DIR/service-a-client.ext" <<EOF
authorityKeyIdentifier=keyid,issuer
basicConstraints=CA:FALSE
keyUsage=digitalSignature,keyEncipherment
extendedKeyUsage=clientAuth
subjectAltName=@alt_names

[alt_names]
DNS.1=service-a
EOF
openssl x509 -req \
  -in "$CERT_DIR/service-a-client.csr" \
  -CA "$CERT_DIR/ca.crt" \
  -CAkey "$CERT_DIR/ca.key" \
  -CAcreateserial \
  -out "$CERT_DIR/service-a-client.crt" \
  -days 825 \
  -sha256 \
  -extfile "$CERT_DIR/service-a-client.ext"

chmod 644 "$CERT_DIR"/*.crt
chmod 600 "$CERT_DIR"/*.key

cat > "$CERT_DIR/README.txt" <<EOF
Generated tutorial certificates.

ca.crt                  Public root certificate trusted by both services.
ca.key                  Private root key. Keep private in real systems.
service-b-server.crt    Server identity used by Service B.
service-b-server.key    Service B private key.
service-a-client.crt    Client identity used by Service A.
service-a-client.key    Service A private key.
EOF

echo "Certificate generation complete."
