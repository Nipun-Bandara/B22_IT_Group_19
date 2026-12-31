import { Before } from '@badeball/cypress-cucumber-preprocessor';
import { resetWorld, World } from '../../world';

Before(function (this: World) {
  resetWorld(this);
});
