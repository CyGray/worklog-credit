# Worklog Credit

A dependency-free JavaScript library for allocating activity credit from event or task records.

## Requirements

Node.js 20 or later. No dependencies or network access are required.

## Usage

~~~js
import { allocate } from './index.mjs';
const result = allocate([
  { id: '1', actor: 'Alice', category: 'Review', date: '2026-01-01', task: 'T1' },
  { id: '2', actor: 'Bob', category: 'Build', date: '2026-01-01', task: 'T1' }
]);
console.log(result.actors); // { Alice: 0.5, Bob: 0.5 }
~~~

## API

**allocate(entries, options)** accepts records with a unique nonempty id, actor, category, ISO calendar date and optional task. Options are mode (task by default or event) and inclusive from and to dates.

Task mode gives each distinct task one unit, divided evenly across distinct contributors in the filtered records. A contributor's allocation is split over their distinct categories. Events without task identifiers are separate units. Event mode gives each event one unit. Returns total, actors, categories and fractional shares. Inputs are not mutated.

Identifiers and categories are case-sensitive. This is an attribution convention, not an objective measure of effort or productivity. Filtering may change task shares; decimals use floating-point arithmetic.

## Testing

Run npm test. Fixtures are synthetic.

## License

See [LICENSE](LICENSE). Source-available for specified noncommercial uses; not an OSI-approved open-source license.
