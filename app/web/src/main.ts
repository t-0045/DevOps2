import { Component, OnInit } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

type Task = { id: number; title: string; description: string; status: 'open' | 'done' };

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <main class="page">
      <header>
        <div>
          <p class="eyebrow">DEVOPS CAPSTONE</p>
          <h1>ניהול משימות</h1>
          <p class="subtitle">יישום לדוגמה לתרגול פריסה בענן</p>
        </div>
        <span class="status" [class.bad]="error">{{ error || 'המערכת זמינה' }}</span>
      </header>

      <section class="panel">
        <h2>משימה חדשה</h2>
        <form (ngSubmit)="addTask()">
          <input name="title" [(ngModel)]="title" placeholder="כותרת המשימה" required maxlength="160">
          <input name="description" [(ngModel)]="description" placeholder="תיאור קצר">
          <button type="submit" [disabled]="!title.trim()">הוספת משימה</button>
        </form>
      </section>

      <section class="panel">
        <div class="section-heading">
          <h2>המשימות שלי</h2>
          <button class="secondary" (click)="loadTasks()">רענון</button>
        </div>
        <p *ngIf="loading">טוען משימות...</p>
        <p *ngIf="!loading && tasks.length === 0">אין משימות להצגה.</p>
        <article class="task" *ngFor="let task of tasks">
          <div>
            <h3 [class.completed]="task.status === 'done'">{{ task.title }}</h3>
            <p>{{ task.description }}</p>
            <small>#{{ task.id }} · {{ task.status === 'done' ? 'הושלמה' : 'פתוחה' }}</small>
          </div>
          <button class="secondary" (click)="toggle(task)">
            {{ task.status === 'done' ? 'פתיחה מחדש' : 'סימון כהושלמה' }}
          </button>
        </article>
      </section>
      <footer>Angular · Node.js · PostgreSQL</footer>
    </main>
  `
})
class AppComponent implements OnInit {
  tasks: Task[] = [];
  title = '';
  description = '';
  loading = false;
  error = '';
  // In Kubernetes, Ingress routes /api to the API service.
  private api = '/api/tasks';

  ngOnInit() { this.loadTasks(); }

  async loadTasks() {
    this.loading = true;
    this.error = '';
    try {
      const response = await fetch(this.api);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      this.tasks = await response.json();
    } catch {
      this.error = 'לא ניתן לטעון משימות';
    } finally {
      this.loading = false;
    }
  }

  async addTask() {
    if (!this.title.trim()) return;
    try {
      const response = await fetch(this.api, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: this.title, description: this.description })
      });
      if (!response.ok) throw new Error('Create failed');
      this.title = '';
      this.description = '';
      await this.loadTasks();
    } catch {
      this.error = 'לא ניתן להוסיף משימה';
    }
  }

  async toggle(task: Task) {
    const status = task.status === 'done' ? 'open' : 'done';
    try {
      const response = await fetch(`${this.api}/${task.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (!response.ok) throw new Error('Update failed');
      await this.loadTasks();
    } catch {
      this.error = 'לא ניתן לעדכן משימה';
    }
  }
}

bootstrapApplication(AppComponent).catch(err => console.error(err));
