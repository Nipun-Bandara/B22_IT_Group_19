import { Before } from '@badeball/cypress-cucumber-preprocessor';
import { uniqueSuffix } from '../../data/unique';
import { World } from '../../world';

export interface M6World extends World {
  nameTag?: string;
  missingPlantId: number;
  purchaseId: number;
}

export const COLOURS: Record<string, string> = {
  red: 'rgb(220, 53, 69)',
  orange: 'rgb(253, 126, 20)',
  green: 'rgb(25, 135, 84)',
  yellow: 'rgb(255, 243, 205)',
};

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
