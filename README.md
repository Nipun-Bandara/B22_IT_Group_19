# QA Training App – Automated Tests (Group 19)

IS4600 IT Quality Assurance, Batch 22. Automated API and UI tests for the QA Training App, written with
Cypress and Cucumber in TypeScript. The test cases come from our Task 1 test case document (v0.2, updated
to SRS v2.2) and the failures are linked to our bug report.

## Requirements

- Node.js 22 (`node -v`)
- Docker Desktop, to run the application under test
- `qa-training-app.jar` from the Task 3 zip (not committed, it is 60 MB)

## Running the application

1. Copy `qa-training-app.jar` into the `app/` folder.
2. Start it:

   ```
   docker compose up -d
   ```

3. Check `http://localhost:8081/api/health` shows `"status":"UP"`.

To start again from an empty database: `docker compose down -v`, then `docker compose up -d`.

## Running the tests

```
npm install
npm test                  # every feature, headless
npm run cy:open           # Cypress window, pick a feature to watch
npm run test:smoke        # only @smoke
npm run test:api          # only @api
npm run test:ui           # only @ui
npm run test:regression   # everything except known bugs
npm run test:known-bugs   # only scenarios that fail because of a reported bug
npm run typecheck
```

Run one member's features: `npx cypress run --spec "cypress/e2e/M6/**/*.feature"`.
Run one test case: `npx cypress run --expose tags=@M6-API-10`.

The HTML report is written to `reports/cucumber-report.html`. Screenshots of failed UI scenarios are saved
in `cypress/screenshots/` and attached to the report.

Settings such as the base URL and the default accounts are in `cypress.config.ts`. Override them for one run
without editing the file, for example `npx cypress run --config baseUrl=http://localhost:8080`.

## Project structure

```
cypress/
  e2e/                     feature files, one folder per member (M1 ... M6)
  support/
    api/                   API client classes, one per area (AuthApi, PlantApi, SaleApi ...)
    pages/                 page objects, one class per screen
    data/                  factories and unique test data
    utils/                 session and parallel request helpers
    step_definitions/
      common/              steps shared by everyone (login, data setup, response checks, hooks)
      M1 ... M6/           each member's own steps
    world.ts               per-scenario context
cypress.config.ts          configuration
docker-compose.yml         application under test
```

Each layer only uses the one below it: features → step definitions → page objects and API clients → Cypress.

## Writing tests

- **One test case, one scenario.** Tag it with the test case ID and the type: `@M6-API-10 @api`.
- **Write steps in business language.** "When the client buys 3 of the plant", not "click the button".
  About six steps at most.
- **Every scenario creates its own data** through the factories, with unique names. Never depend on data
  from another scenario or on a fresh database. When a case needs an exact count, scope the list with a
  search term or a category that only this scenario uses.
- **Assert exact values from the SRS**: status, message, field errors and the values in the body. After a
  change, read the record again and check what was saved.
- **No fixed waits** (`cy.wait(3000)`). Wait for the element or the response.
- **Keep state in the scenario context** (`this` in step definitions), never in module variables.
- **Known bugs stay failing.** Tag the scenario with `@known-bug` and the bug ID, for example
  `@known-bug @BUG-013`. Do not invert the assertion and do not skip the scenario.
- **Reuse steps.** Search `step_definitions/common` and the other folders before adding a step. Two step
  definitions that match the same text break the whole run.
- **Data-driven cases** (boundaries, several inputs with the same steps) use a Scenario Outline.

## Page objects

Locators stay inside the page object, methods are user actions or return elements, and page objects never
assert. Locators use the `data-testid` attributes in the pages.

| Owner | Page objects |
|---|---|
| Shared | `BasePage`, `ConfirmDialog`, `AdminLoginPage`, `ClientLoginPage` |
| M1 | `RegisterPage`, `ClientHeader` |
| M2 | `UsersPage`, `DashboardPage`, `MyPurchasesPage` |
| M3 | `CategoriesPage`, `CategoryFormPage` |
| M4 | `PlantsPage`, `PlantFormPage` |
| M5 | `SalesPage`, `SellPlantPage` |
| M6 | `CatalogPage`, `PlantDetailsPage`, `BuyPlantPage` |

If you need a page owned by someone else, use theirs once it is merged, or ask them to add the method.

## Git workflow

- Never commit to `main`. Work on your own branch: `m1-test`, `m2-test` ... `m6-test`.
- Pull `main` before you start and before you push.
- Small commits with a clear message, for example `Add catalog paging scenarios`.
- Open a pull request into `main`. Another member reviews it before it is merged.
- Run `npm run typecheck` and your features before asking for a review.

## Team

| Member | Name | Area |
|---|---|---|
| M1 | P.A.D.D Dilshan | Registration, Client header, general API rules |
| M2 | B.N.V Gunathilaka | User Management, Dashboard, My Purchases |
| M3 | M.J.H Pinto | Category Management |
| M4 | O.P.N.Y.K Bandara | Plant Management (Admin) |
| M5 | M.T.N.S Perera | Sales Management |
| M6 | M.D.K.D Malidu | Catalog, Plant Details, Buy Plant |
