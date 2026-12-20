import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { PlanStore } from '../../core/plan-store';
import { CardComponent } from '../../shared/card/card.component';
import { DOW, MON, parseD } from '../../shared/format';

const usd = (n: number) =>
  '$' +
  n.toLocaleString('en-US', {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  });

/**
 * Bills due in the next two weeks, overdue first, read from the budget dashboard (the API's BUDGET_URL). A bill's
 * to-do appears in the plan a week before it's due; once that's checked off here the bill shows as done, until the
 * budget records the payment and the bill moves on to its next due date. Nothing here changes the budget.
 */
@Component({
  selector: 'app-bills',
  imports: [CardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-card heading="Bills" eyebrow="next 2 weeks" id="billsH">
      @for (b of rows(); track b.taskId) {
        <div class="rem bill" [class.over]="b.state === 'overdue' && !b.done" [class.done]="b.done">
          <div class="when">
            {{ dow(b.due) }}<b>{{ md(b.due) }}</b>
          </div>
          <div>
            <b>{{ b.name }}</b
            ><small>{{ b.sub }}</small>
          </div>
          <span class="amt">{{ b.amount ? usd(b.amount) : '' }}</span>
        </div>
      } @empty {
        <div class="empty">No bills due in the next two weeks.</div>
      }
      @if (left() > 0) {
        <div class="mrow total">
          <span>Still to pay</span><span>{{ usd(left()) }}</span>
        </div>
      }
    </app-card>
  `,
  styleUrl: './activity.scss',
  styles: `
    .bill .amt {
      font-family: var(--mono);
      font-size: 0.85rem;
      white-space: nowrap;
    }
    .bill.over small {
      color: var(--crit);
      font-weight: 600;
    }
    .bill.done {
      opacity: 0.55;
    }
    .bill.done b {
      text-decoration: line-through;
    }
    .total {
      margin-top: 4px;
    }
  `,
})
export class BillsComponent {
  readonly store = inject(PlanStore);
  readonly usd = usd;

  readonly rows = computed(() => {
    const tasks = new Map(this.store.tasks().map((t) => [t.id, t]));
    const today = this.store.today;
    return this.store.bills().map((b) => {
      const done = !!tasks.get(b.taskId)?.done;
      const days = Math.round((parseD(b.due).getTime() - parseD(today).getTime()) / 864e5);
      const sub = done
        ? 'Done here; the budget will catch up'
        : b.state === 'overdue'
          ? `Overdue by ${-days} day${days === -1 ? '' : 's'}`
          : b.state === 'check'
            ? 'Check that it went through'
            : days === 0
              ? 'Due today'
              : days === 1
                ? 'Due tomorrow'
                : `Due in ${days} days`;
      return { ...b, done, sub };
    });
  });
  readonly left = computed(() =>
    this.rows().reduce((a, b) => a + (b.done ? 0 : (b.amount ?? 0)), 0),
  );

  dow(d: string) {
    return DOW[parseD(d).getDay()].toUpperCase();
  }
  md(d: string) {
    const x = parseD(d);
    return `${MON[x.getMonth()]} ${x.getDate()}`;
  }
}
