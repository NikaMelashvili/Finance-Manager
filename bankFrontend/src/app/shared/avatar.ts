import { Component, computed, input } from '@angular/core';
import { User } from '../core/models';

@Component({
  selector: 'app-avatar',
  template: `
    <img
      [src]="src()"
      [width]="size()"
      [height]="size()"
      alt=""
      class="rounded-circle border border-2 border-white object-fit-cover bg-white"
    />
  `,
})
export class Avatar {
  readonly user = input.required<User>();
  readonly size = input(40);

  protected readonly src = computed(() =>
    this.user().hasProfilePicture ? '/api/users/me/avatar' : 'assets/avatar.jpg',
  );
}
