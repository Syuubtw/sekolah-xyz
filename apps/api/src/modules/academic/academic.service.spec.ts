import assert from 'node:assert/strict';
import { hasTimeOverlap } from './academic.service';

assert.equal(hasTimeOverlap('07:30', '09:00', '08:00', '09:30'), true);
assert.equal(hasTimeOverlap('07:30', '09:00', '09:00', '10:30'), false);
assert.equal(hasTimeOverlap('09:15', '10:45', '07:30', '09:00'), false);

console.log('hasTimeOverlap self-check passed (3/3)');
