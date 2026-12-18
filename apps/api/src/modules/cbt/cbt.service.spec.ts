import assert from 'node:assert/strict';
import { calculateExamScore } from './cbt.service';

const questions = [
  {
    id: 'q1',
    points: 50,
    options: [
      { id: 'o1', isCorrect: true },
      { id: 'o2', isCorrect: false },
    ],
  },
  {
    id: 'q2',
    points: 50,
    options: [
      { id: 'o3', isCorrect: false },
      { id: 'o4', isCorrect: true },
    ],
  },
];

assert.equal(
  calculateExamScore(questions, [
    { questionId: 'q1', selectedOptionId: 'o1' },
    { questionId: 'q2', selectedOptionId: 'o4' },
  ]),
  100,
);
assert.equal(
  calculateExamScore(questions, [
    { questionId: 'q1', selectedOptionId: 'o1' },
    { questionId: 'q2', selectedOptionId: 'o3' },
  ]),
  50,
);

console.log('CbtService scoring self-check passed (2/2)');
