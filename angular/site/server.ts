import { APP_BASE_HREF } from '@angular/common';
import { CommonEngine } from '@angular/ssr';
import express from 'express';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import bootstrap from './src/main.server';
import { makeStateKey, TransferState } from '@angular/core';
import axios from 'axios';

// The Express app is exported so that it can be used by serverless Functions.
export function app(): express.Express {
  const server = express();
  const serverDistFolder = dirname(fileURLToPath(import.meta.url));
  const browserDistFolder = resolve(serverDistFolder, '../browser');
  const indexHtml = join(browserDistFolder, 'index.html');

  const commonEngine = new CommonEngine();

  server.set('view engine', 'html');
  server.set('views', browserDistFolder);

  // Example Express Rest API endpoints
  // server.get('/api/**', (req, res) => { });
  // Serve static files from /browser
  server.get('/robots.txt', (req, res) => {
  res.sendFile(join(browserDistFolder, 'robots.txt'));
});
  server.get('*.*', express.static(browserDistFolder, {
    maxAge: '1y'
  }));
  server.get('/.well-known/*', (req, res) => {
  res.status(404).send('Not found');
});



const BACKEND_API_URL = 'https://app.cashipe.com';
// const BACKEND_API_URL = 'https://cashipe.quickiz.com';

server.get('/sitemap.xml', async (req, res) => {
  try {
    const response = await axios.get(`${BACKEND_API_URL}/sitemap.xml`, {
      responseType: 'text',
      headers: {
        'Accept': 'application/xml',
      },
    });

    res.header('Content-Type', 'application/xml');
    res.send(response.data);
  } catch (error:any) {
    console.error('Failed to fetch sitemap.xml:', error.message);
    res.status(500).send('Failed to load sitemap');
  }
});






  // All regular routes use the Angular engine
  server.get('*', (req, res, next) => {
  const { protocol, originalUrl, headers, cookies } = req;

  // Read user data from cookies (or sessions, if you have that implemented)
  let user = null;
  let tempUser = null;

  if (cookies?.['app_user']) {
    try {
      user = JSON.parse(cookies['app_user']);
    } catch {}
  }

  if (cookies?.['temp_user']) {
    try {
      tempUser = JSON.parse(cookies['temp_user']);
    } catch {}
  }
 
  const extraProviders = [
    { provide: APP_BASE_HREF, useValue: req.baseUrl },
    {
      provide: TransferState,
      useFactory: () => {
        const transferState = new TransferState();
        const USER_KEY = makeStateKey<any>('app_user');
        const TEMP_USER_KEY = makeStateKey<any>('temp_user');
        if (user) transferState.set(USER_KEY, user);
        if (tempUser) transferState.set(TEMP_USER_KEY, tempUser);
        return transferState;
      },
    },
  ];

  commonEngine
    .render({
      bootstrap,
      documentFilePath: indexHtml,
      url: `${protocol}://${headers.host}${originalUrl}`,
      publicPath: browserDistFolder,
      providers: extraProviders,
    })
    .then((html) => res.send(html))
    .catch((err) => {
      console.error('[SSR Rendered error]', err);
      next(err);
    });
});


  return server;
}

function run(): void {
  const port =  9102;

  // Start up the Node server
  const server = app();
  server.listen(port, () => {
    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

run();
