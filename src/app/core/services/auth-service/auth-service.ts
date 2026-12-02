import { Service } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface User {
  name: string;
}

@Service()
export class AuthService {
  private userSubject = new BehaviorSubject<User | null>(null);
  user$ = this.userSubject.asObservable();
  // auth.service.ts
  login(token: string) {
    localStorage.setItem('token', token);
    // CHANGED: removed console.log('logged in, token =', token) (token leaked to the console)
    // TODO before release: prefer an httpOnly cookie or a short-lived in-memory token
  }
  // CHANGED: new, so the interceptor doesn't touch localStorage directly
  getToken(): string | null {
    return localStorage.getItem('token');
  }
  logout(): void {
    // Remove the authentication token from localStorage to terminate the user's session.
    localStorage.removeItem('token');
  }
}
