import { Before } from '@badeball/cypress-cucumber-preprocessor';
import { uniqueSuffix } from '../../data/unique';
import { World } from '../../world';

export interface M6World extends World {
  nameTag?: string;
  missingPlantId: number;
  purchaseId: number;
}

Before(function (this: M6World) {
  delete this.nameTag;
});

export function nameTag(world: M6World): string {
  world.nameTag ??= uniqueSuffix(5);
  return world.nameTag;
}

export function plantName(world: M6World, alias: string): string {
  return world.plants[alias].name;
}
