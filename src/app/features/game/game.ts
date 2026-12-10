import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { Card, GameService } from '../../core/services/game.service';
import { AppButton } from '../../shared/components/app-button/app-button';

@Component({
  selector: 'app-game',
  imports: [AppButton],
  templateUrl: './game.html',
  styleUrl: './game.css',
})
export class Game implements OnInit, OnDestroy {
  readonly game = inject(GameService);

  ngOnInit(): void {
    this.game.restart();
  }

  ngOnDestroy(): void {
    this.game.stopTimer();
  }

  onFlip(card: Card): void {
    this.game.flip(card.id);
  }

  restart(): void {
    this.game.restart();
  }

  isFaceUp(card: Card): boolean {
    return card.flipped || card.matched;
  }
}
