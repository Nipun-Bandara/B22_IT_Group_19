import { Before } from '@badeball/cypress-cucumber-preprocessor';
import { DashboardSummary, Purchase } from '../../api';
import { COLOURS as SHARED_COLOURS, M6World } from '../M6/context';

export { nameTag, plantName } from '../M6/context';

export interface M2World extends M6World {
  purchases: Record<string, Purchase>;
  figures: Record<string, number>;
  summary: DashboardSummary;
}

export const COLOURS: Record<string, string> = { ...SHARED_COLOURS, grey: 'rgb(108, 117, 125)' };

Before(function (this: M2World) {
  this.purchases = {};
  this.figures = {};
});
