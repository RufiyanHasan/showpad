import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth-service/auth-service';
import {
  BehaviorSubject,
  catchError,
  combineLatest,
  debounceTime,
  distinctUntilChanged,
  interval,
  map,
  Observable,
  of,
  startWith,
  Subject,
  switchMap,
  takeUntil,
} from 'rxjs';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpService } from '../../../core/services/http-service/http';
import { AsyncPipe } from '@angular/common';
import { FileSizePipe } from '../../pipes/file-size/file-size-pipe';
import { ScrollingModule } from '@angular/cdk/scrolling';

@Component({
  imports: [ReactiveFormsModule, AsyncPipe, ScrollingModule, RouterLink, FileSizePipe],
  selector: 'app-search',
  styleUrl: './search.scss',
  templateUrl: './search.html',
  changeDetection: ChangeDetectionStrategy.OnPush, // CHANGED
})
export class Search implements OnInit {
  private docsService = inject(HttpService); // CHANGED: no HttpClient in the component
  private auth = inject(AuthService);
  private destroy$ = new Subject<void>();
  private retry$ = new BehaviorSubject<void>(undefined);

  query = new FormControl('', { nonNullable: true }); // CHANGED: was ngModel + keyup

  // CHANGED: replaces the manual subscribe (leak) and the null crash on u.name
  userName$ = this.auth.user$.pipe(map((u) => u?.name ?? ''));

  // CHANGED: replaces results/loading fields and onKey()
  state$: Observable<any> = combineLatest([
    this.query.valueChanges.pipe(
      startWith(this.query.value),
      debounceTime(300), // no request per key
      map((q) => q.trim()),
      distinctUntilChanged(),
    ),
    this.retry$,
  ]).pipe(
    switchMap(([q]) =>
      // cancels the older request
      this.docsService.search(q).pipe(
        map((docs): any => ({ status: 'ready', docs })),
        catchError(() => of<any>({ status: 'error', docs: [] })), // spinner can't hang
        startWith<any>({ status: 'loading', docs: [] }),
      ),
    ),
  );

  ngOnInit() {
    // CHANGED: timer stops on destroy (refreshBadge is not in A1, so I assume it exists elsewhere)
    interval(30000)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => this.refreshBadge());
  }
  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  } // CHANGED

  retry() {
    this.retry$.next();
  }
  trackById = (_: number, d: any) => d.id; // CHANGED
  save() {
    /* unchanged: saves this.query.value */
  }
  // REMOVED: formatSize() (now the fileSize pipe) and open() (now routerLink)

  // CHANGED: stubbed placeholder for periodic badge count updates (triggered every 30s)
  refreshBadge() {
    console.log('Refreshed');
  }
}
