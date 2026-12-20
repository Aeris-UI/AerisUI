import { NgTemplateOutlet } from '@angular/common';
import { Component, signal } from '@angular/core';
import { AerisButton } from '@aeris-ui/core/button';
import { AerisCheckbox } from '@aeris-ui/core/checkbox';
import { AerisDialogModule } from '@aeris-ui/core/dialog';
import { AerisDrawerModule } from '@aeris-ui/core/drawer';
import { AerisFileUploadModule } from '@aeris-ui/core/file-upload';
import { AerisRadioButton } from '@aeris-ui/core/radio-button';
import { AerisToggleSwitch } from '@aeris-ui/core/toggle-switch';

@Component({
  selector: 'app-choice-cards-fixture',
  imports: [
    NgTemplateOutlet,
    AerisButton,
    AerisCheckbox,
    AerisDialogModule,
    AerisDrawerModule,
    AerisFileUploadModule,
    AerisRadioButton,
    AerisToggleSwitch,
  ],
  template: `
    <section data-fixture="choice-cards" aria-labelledby="choice-cards-title">
      <h2 id="choice-cards-title">Selectable cards</h2>
      <fieldset>
        <legend>Report preferences</legend>
        <aeris-checkbox
          appearance="card"
          label="Weekly summary"
          description="Workspace activity and completed work, delivered every Monday."
          [(checked)]="reports"
          (changed)="changes.update(increment)"
        />
        <aeris-checkbox
          appearance="card"
          label="Managed reports"
          description="Only your administrator can change this setting."
          disabled
        />
        <output aria-label="Card changes">{{ changes() }}</output>
      </fieldset>
      <fieldset>
        <legend>Card delivery</legend>
        <aeris-radio-button
          appearance="card"
          name="card-delivery"
          value="standard"
          label="Regular shipping"
          description="Tracking included. Delivery within three to five working days."
          [(selected)]="delivery"
        />
        <aeris-radio-button
          appearance="card"
          name="card-delivery"
          value="express"
          label="Next day shipping"
          description="Order by noon for delivery on the next working day."
          [(selected)]="delivery"
          labelPosition="start"
        />
        <aeris-radio-button
          appearance="card"
          name="card-delivery"
          value="collection"
          label="Local pickup"
          description="Not currently available."
          [(selected)]="delivery"
          disabled
        />
      </fieldset>
      <button aerisButton type="button" (click)="dialog.show($event)">Dialog choices</button>
      <button aerisButton type="button" (click)="drawerOpen.set(true)">Drawer choices</button>
    </section>
    <ng-template #choices>
      <form class="scroll-choices">
        <aeris-checkbox label="Daily digest" name="digest" />
        <aeris-checkbox label="Weekly digest" appearance="card" labelPosition="start" invalid />
        <aeris-radio-button label="Email" name="channel" value="email" />
        <aeris-radio-button label="Text" name="channel" value="text" appearance="card" />
        <aeris-toggle-switch label="Notify me" />
        <aeris-file-upload mode="basic" />
      </form>
    </ng-template>
    <aeris-dialog #dialog header="Dialog choices">
      <ng-container [ngTemplateOutlet]="choices" />
    </aeris-dialog>
    <aeris-drawer header="Drawer choices" [(visible)]="drawerOpen">
      <ng-container [ngTemplateOutlet]="choices" />
    </aeris-drawer>
  `,
  styles: `
    .scroll-choices {
      display: grid;
      gap: 1rem;
      padding-block: 120vh;
    }
    fieldset {
      display: grid;
      gap: 0.75rem;
      min-inline-size: 0;
      margin-block: 1rem;
      padding: 0;
      border: 0;
    }
    legend {
      margin-block-end: 0.5rem;
    }
  `,
})
export class ChoiceCardsFixture {
  protected readonly drawerOpen = signal(false);
  protected readonly reports = signal(false);
  protected readonly delivery = signal<string | null>('standard');
  protected readonly changes = signal(0);
  protected readonly increment = (value: number) => value + 1;
}
