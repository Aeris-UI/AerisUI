import { bootstrapApplication } from '@angular/platform-browser';

import { appConfig } from './app/app.config';
import { App } from './app/app';
import { PaginatorFixture } from './app/paginator.fixture';

const root =
  new URLSearchParams(location.search).get('fixture') === 'paginator' ? PaginatorFixture : App;
bootstrapApplication(root, appConfig).catch((error: unknown) => console.error(error));
