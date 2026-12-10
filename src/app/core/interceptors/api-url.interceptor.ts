import { HttpInterceptorFn } from '@angular/common/http';
import { environment } from '@env/environment';

const ABSOLUTE_URL = /^(https?:)?\/\//i;

/** Prefixes relative request URLs with the API base URL from the environment file. */
export const apiUrlInterceptor: HttpInterceptorFn = (req, next) =>
  ABSOLUTE_URL.test(req.url)
    ? next(req)
    : next(req.clone({ url: `${environment.apiUrl}${req.url.replace(/^\//, '')}` }));
