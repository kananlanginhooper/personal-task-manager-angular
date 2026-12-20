import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BillsComponent } from './bills.component';
import { PlanStore } from '../../core/plan-store';
import { DataSource } from '../../core/data/data-source';
import { DemoDataSource } from '../../core/data/demo-data-source';
import { Task } from '../../core/models';
import { addDays } from '../../shared/format';

describe('BillsComponent', () => {
  it('says when each bill is due, and counts a bill checked off here as done', () => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        { provide: DataSource, useClass: DemoDataSource },
      ],
    });
    const store = TestBed.inject(PlanStore);
    const today = store.today;
    store.bills.set([
      { name: 'Phone', amount: 45, due: addDays(today, -2), state: 'overdue', taskId: 'b1' },
      { name: 'Rent', amount: 1250.5, due: addDays(today, 1), state: 'due', taskId: 'b2' },
      { name: 'Car', amount: 100, due: addDays(today, 4), state: 'due', taskId: 'b3' },
    ]);
    store.tasks.set([
      { id: 'b3', title: 'Pay Car', date: today, start: null, est: 5, done: true } as Task,
    ]);
    const c = TestBed.runInInjectionContext(() => new BillsComponent());
    expect(c.rows().map((r) => [r.sub, r.done])).toEqual([
      ['Overdue by 2 days', false],
      ['Due tomorrow', false],
      ['Done here; the budget will catch up', true],
    ]);
    expect(c.usd(c.left())).toBe('$1,295.50');
  });
});
