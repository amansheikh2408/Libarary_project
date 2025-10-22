import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="dashboard-container">
      <h1>Library Admin Dashboard</h1>
      <div class="dashboard-content">
        <section class="quick-actions">
          <h2>Administrative Actions</h2>
          <div class="action-buttons">
            <button class="action-btn">Manage Books</button>
            <button class="action-btn">User Management</button>
            <button class="action-btn">Reservations</button>
            <button class="action-btn">Reports</button>
          </div>
        </section>
        
        <section class="statistics">
          <h2>System Statistics</h2>
          <div class="stats-grid">
            <div class="stat-card">
              <h3>Total Books</h3>
              <p class="stat-number">0</p>
            </div>
            <div class="stat-card">
              <h3>Active Users</h3>
              <p class="stat-number">0</p>
            </div>
            <div class="stat-card">
              <h3>Current Reservations</h3>
              <p class="stat-number">0</p>
            </div>
            <div class="stat-card">
              <h3>Overdue Returns</h3>
              <p class="stat-number">0</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container {
      padding: 2rem;
      max-width: 1400px;
      margin: 0 auto;
    }

    h1 {
      color: #333;
      margin-bottom: 2rem;
    }

    .dashboard-content {
      display: grid;
      gap: 2rem;
      grid-template-columns: 1fr;
    }

    @media (min-width: 768px) {
      .dashboard-content {
        grid-template-columns: repeat(2, 1fr);
      }
    }

    section {
      background: white;
      padding: 1.5rem;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    h2 {
      color: #444;
      margin-bottom: 1.5rem;
      font-size: 1.25rem;
    }

    .action-buttons {
      display: grid;
      gap: 1rem;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    }

    .action-btn {
      padding: 1rem 1.5rem;
      background-color: #2c3e50;
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      transition: background-color 0.2s;
      font-size: 1rem;
    }

    .action-btn:hover {
      background-color: #34495e;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 1rem;
    }

    .stat-card {
      background: #f8f9fa;
      padding: 1rem;
      border-radius: 6px;
      text-align: center;
    }

    .stat-card h3 {
      font-size: 1rem;
      color: #666;
      margin-bottom: 0.5rem;
    }

    .stat-number {
      font-size: 1.5rem;
      font-weight: bold;
      color: #2c3e50;
      margin: 0;
    }
  `]
})
export class AdminDashboardComponent {
  // Statistics will be implemented when we add the admin service
}