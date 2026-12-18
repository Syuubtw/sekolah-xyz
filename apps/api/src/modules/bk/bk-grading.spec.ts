import assert from 'node:assert/strict';
import { findTruantStudentIds } from './bk.service';
import { computeWeightedFinalScore } from '../grading/grading.service';

// 1. Truancy detection excludes students who attended subject or have approved leave
assert.deepEqual(
  findTruantStudentIds(['s1', 's2', 's3'], ['s1'], ['s2']),
  ['s3'],
);

// 2. Weighted grading calculation
const grade = computeWeightedFinalScore(
  { taskScore: 80, examScore: 90, attendanceScore: 100 },
  { taskWeight: 30, examWeight: 50, attendanceWeight: 20 },
);
assert.equal(grade.finalScore, 89);
assert.equal(grade.gradeLetter, 'A');

console.log('BkService & GradingService self-check passed (2/2)');
