import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Analysis, FinancialRecord, FinancialRecordInput } from './models';

@Injectable({ providedIn: 'root' })
export class FinanceService {
  private readonly http = inject(HttpClient);

  /** The user's records, newest month first. */
  list(): Observable<FinancialRecord[]> {
    return this.http.get<FinancialRecord[]>('/api/finance');
  }

  create(record: FinancialRecordInput): Observable<FinancialRecord> {
    return this.http.post<FinancialRecord>('/api/finance', record);
  }

  update(id: number, record: FinancialRecordInput): Observable<FinancialRecord> {
    return this.http.put<FinancialRecord>(`/api/finance/${id}`, record);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`/api/finance/${id}`);
  }

  /** The most recent analysis, or null if none has been run yet. */
  latestAnalysis(): Observable<Analysis | null> {
    return this.http.get<Analysis | null>('/api/analysis/latest');
  }

  runAnalysis(): Observable<Analysis> {
    return this.http.post<Analysis>('/api/analysis', null);
  }
}
