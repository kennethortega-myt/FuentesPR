import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { LoadingService } from './loading.service';

@Component({
  selector: 'app-loading',
  templateUrl: './loading.component.html',
  styleUrl: './loading.component.css',
  standalone: false,
})
export class LoadingComponent implements OnInit, OnDestroy {
  unsubscribe$: Subject<boolean> = new Subject();
  showLoading?: boolean;

  constructor(private loadingService: LoadingService) {}
  ngOnInit(): void {
    this.loadingService
      .getAccionLoading()
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (value) => {
          this.showLoading = value;
        },
      });
  }
  ngOnDestroy(): void {
    this.unsubscribe$.next(true);
    this.unsubscribe$.complete();
  }
}
