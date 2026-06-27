import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { AdminApiService, AdminUser } from '../../core/services/admin-api.service';

@Component({
  selector: 'al-admin',
  standalone: true,
  imports: [DatePipe],
  template: `
    <div class="admin-page">
      <header class="page-header">
        <h1>Compliance Admin</h1>
        <p>Manage user KYC verification status</p>
      </header>

      @if (stats(); as s) {
        <div class="stat-grid" style="margin-bottom: 1.5rem;">
          <div class="stat-card">
            <div class="label">Pending KYC</div>
            <div class="value">{{ s.kyc.pending }}</div>
          </div>
          <div class="stat-card">
            <div class="label">Approved</div>
            <div class="value accent">{{ s.kyc.approved }}</div>
          </div>
          <div class="stat-card">
            <div class="label">Rejected</div>
            <div class="value">{{ s.kyc.rejected }}</div>
          </div>
        </div>
      }

      <div class="card">
        <table class="data-table">
          <thead>
            <tr>
              <th>Email</th>
              <th>Role</th>
              <th>KYC</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (user of users(); track user.id) {
              <tr>
                <td>{{ user.email }}</td>
                <td><span class="badge badge-info">{{ user.role }}</span></td>
                <td><span class="badge" [class]="kycClass(user.kycStatus)">{{ user.kycStatus }}</span></td>
                <td>{{ user.createdAt | date:'mediumDate' }}</td>
                <td class="actions">
                  @if (user.kycStatus !== 'APPROVED') {
                    <button class="btn btn-primary" style="padding: 0.375rem 0.75rem; font-size: 0.8125rem;" (click)="setKyc(user, 'APPROVED')">Approve</button>
                  }
                  @if (user.kycStatus !== 'REJECTED') {
                    <button class="btn btn-secondary" style="padding: 0.375rem 0.75rem; font-size: 0.8125rem;" (click)="setKyc(user, 'REJECTED')">Reject</button>
                  }
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [
    `
      .actions { display: flex; gap: 0.5rem; }
    `,
  ],
})
export class AdminComponent implements OnInit {
  private readonly adminApi = inject(AdminApiService);

  readonly users = signal<AdminUser[]>([]);
  readonly stats = signal<{ kyc: { pending: number; approved: number; rejected: number } } | null>(null);

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.adminApi.listUsers().subscribe((u) => this.users.set(u));
    this.adminApi.stats().subscribe((s) => this.stats.set(s));
  }

  setKyc(user: AdminUser, kycStatus: string): void {
    this.adminApi.updateKyc(user.id, kycStatus).subscribe({
      next: () => this.load(),
    });
  }

  kycClass(status: string): string {
    const map: Record<string, string> = {
      APPROVED: 'badge-success',
      PENDING: 'badge-warning',
      REJECTED: 'badge-danger',
    };
    return map[status] ?? 'badge-info';
  }
}
