// apiHelper.js
// Purpose: API helper utilities for network validation and inspection
// Layer: Utility

async function checkStatusCode(request, url) {
  const response = await request.get(url);
  return response.status();
}

async function measureResponseTime(request, url) {
  const start = Date.now();
  await request.get(url);
  return Date.now() - start;
}

async function interceptSearchResponse(page) {
  const promise = new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Search response timeout')), 15000);
    page.route('**/search/**', async (route) => {
      const response = await page.request.fetch(route.request());
      const body = await response.json().catch(() => ({}));
      clearTimeout(timeout);
      resolve(body);
      await route.continue();
    });
  });
  return promise;
}

async function validateResponseHasFields(response, fields) {
  return fields.every((field) => Object.prototype.hasOwnProperty.call(response, field));
}

async function getResponseHeaders(request, url) {
  const response = await request.get(url);
  return response.headers();
}

async function checkContentType(request, url, expectedType) {
  const response = await request.get(url);
  const contentType = response.headers()['content-type'] || '';
  return contentType.includes(expectedType);
}

module.exports = {
  checkStatusCode,
  measureResponseTime,
  interceptSearchResponse,
  validateResponseHasFields,
  getResponseHeaders,
  checkContentType
};
