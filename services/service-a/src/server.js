import fs from 'node:fs';
import https from 'node:https';
import express from 'express';
import cors from 'cors';

const app = express();
const port = Number(process.env.PORT || 8080);
const serviceBUrl = process.env.SERVICE_B_URL || 'https://service-b:8443';
const certDir = '/certs';

const readCert = (filename) => fs.readFileSync(`${certDir}/${filename}`);

const ca = readCert('ca.crt');
const clientCert = readCert('service-a-client.crt');
const clientKey = readCert('service-a-client.key');

app.use(cors());

function callServiceB({ includeClientCertificate }) {
  return new Promise((resolve, reject) => {
    const url = new URL('/secure-data', serviceBUrl);
    const request = https.request(
      url,
      {
        method: 'GET',
        ca,
        cert: includeClientCertificate ? clientCert : undefined,
        key: includeClientCertificate ? clientKey : undefined,
        servername: 'service-b',
        timeout: 5000
      },
      (response) => {
        let body = '';
        response.setEncoding('utf8');
        response.on('data', (chunk) => {
          body += chunk;
        });
        response.on('end', () => {
          const parsedBody = body ? JSON.parse(body) : {};
          resolve({
            statusCode: response.statusCode,
            body: parsedBody
          });
        });
      }
    );

    request.on('timeout', () => {
      request.destroy(new Error('Service B request timed out'));
    });
    request.on('error', reject);
    request.end();
  });
}

app.get('/health', (_request, response) => {
  response.json({
    service: 'service-a',
    role: 'client system',
    status: 'ready'
  });
});

app.get('/api/overview', (_request, response) => {
  response.json({
    title: 'Mutual TLS between Service A and Service B',
    flow: [
      'Service A trusts the tutorial CA.',
      'Service B presents a server certificate signed by that CA.',
      'Service A presents a client certificate signed by that CA.',
      'Service B verifies the client certificate before returning private data.'
    ],
    endpoints: {
      success: '/api/demo/success',
      failure: '/api/demo/no-client-cert',
      certificates: '/api/certificates'
    }
  });
});

app.get('/api/certificates', (_request, response) => {
  response.json({
    ca: 'ca.crt signs both service identities.',
    serviceBServerCertificate: 'service-b-server.crt proves the server is Service B.',
    serviceAClientCertificate: 'service-a-client.crt proves the caller is Service A.',
    mountedAtRuntime: '/certs'
  });
});

app.get('/api/demo/success', async (_request, response) => {
  try {
    const result = await callServiceB({ includeClientCertificate: true });
    response.status(result.statusCode).json({
      scenario: 'Service A calls Service B with a trusted client certificate.',
      expected: 'success',
      result: result.body
    });
  } catch (error) {
    response.status(502).json({
      scenario: 'Service A calls Service B with a trusted client certificate.',
      expected: 'success',
      error: error.message
    });
  }
});

app.get('/api/demo/no-client-cert', async (_request, response) => {
  try {
    const result = await callServiceB({ includeClientCertificate: false });
    response.status(result.statusCode || 502).json({
      scenario: 'Service A calls Service B without a client certificate.',
      expected: 'failure',
      result: result.body
    });
  } catch (error) {
    response.status(502).json({
      scenario: 'Service A calls Service B without a client certificate.',
      expected: 'failure',
      explanation: 'The TLS handshake failed because Service B requires a valid client certificate.',
      error: error.message
    });
  }
});

app.listen(port, '0.0.0.0', () => {
  console.log(`Service A listening on http://0.0.0.0:${port}`);
});
