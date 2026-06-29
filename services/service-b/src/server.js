import fs from 'node:fs';
import https from 'node:https';
import express from 'express';

const app = express();
const port = Number(process.env.PORT || 8443);
const certDir = '/certs';

const readCert = (filename) => fs.readFileSync(`${certDir}/${filename}`);

const serverOptions = {
  key: readCert('service-b-server.key'),
  cert: readCert('service-b-server.crt'),
  ca: readCert('ca.crt'),
  requestCert: true,
  rejectUnauthorized: true
};

app.get('/secure-data', (request, response) => {
  const peerCertificate = request.socket.getPeerCertificate();

  response.json({
    service: 'service-b',
    message: 'Private data returned only after mutual authentication.',
    authenticatedClient: {
      commonName: peerCertificate.subject?.CN,
      organization: peerCertificate.subject?.O,
      validFrom: peerCertificate.valid_from,
      validTo: peerCertificate.valid_to,
      issuer: peerCertificate.issuer?.CN
    },
    checksPassed: [
      'Service A verified Service B server certificate.',
      'Service B verified Service A client certificate.',
      'Both certificates chain back to the same trusted CA.'
    ]
  });
});

https.createServer(serverOptions, app).listen(port, '0.0.0.0', () => {
  console.log(`Service B listening with mTLS on https://0.0.0.0:${port}`);
});
