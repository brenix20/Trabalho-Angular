import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient } from '@angular/common/http';
import { AppComponent } from './app/app.component';
import { CryptoService } from './app/services/crypto.service';

bootstrapApplication(AppComponent, {
  providers: [
    provideHttpClient(),
    CryptoService
  ]
}).catch(err => console.error(err));