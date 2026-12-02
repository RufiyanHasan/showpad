import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';

@Service()
export class HttpService {
  private http = inject(HttpClient);

  search(q: string): Observable<any[]> {
    // CHANGED: HttpParams encodes q; the old '/api/docs?q=' + query did not
    return this.http.get<any[]>('/api/docs', { params: new HttpParams().set('q', q) });
  }
}
