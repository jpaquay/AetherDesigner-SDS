import { cn } from './utils';

describe('cn utility function', () => {
  it('merges simple strings', () => {
    expect(cn('class1', 'class2')).toBe('class1 class2');
  });

  it('handles conditional classes', () => {
    expect(cn('class1', true && 'class2', false && 'class3')).toBe('class1 class2');
  });

  it('handles arrays of classes', () => {
    expect(cn(['class1', 'class2'])).toBe('class1 class2');
  });

  it('resolves and merges tailwind classes correctly', () => {
    // Tailwind classes: px-2 and px-4 conflict, the last one should win
    expect(cn('px-2 py-1', 'px-4')).toBe('py-1 px-4');
  });

  it('handles undefined and null values', () => {
    expect(cn('class1', undefined, null, 'class2')).toBe('class1 class2');
  });

  it('handles object syntax', () => {
    expect(cn({ 'class1': true, 'class2': false, 'class3': true })).toBe('class1 class3');
  });

  it('handles a mix of all types', () => {
    expect(cn(
      'base-class',
      { 'conditional-class': true, 'hidden': false },
      ['array-class1', 'array-class2'],
      null,
      undefined,
      'px-2',
      'px-4'
    )).toBe('base-class conditional-class array-class1 array-class2 px-4');
  });

  it('handles empty inputs', () => {
    expect(cn('', 'class1', ' ')).toBe('class1');
  });

  it('handles multiple identical tailwind classes', () => {
    expect(cn('p-4', 'p-4', 'p-8')).toBe('p-8');
  });
});
