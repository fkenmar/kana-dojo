import React from 'react';
import { render, cleanup } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import Return from '@/shared/ui-composite/Game/ReturnFromGame';

beforeAll(() => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
});

const saveSession = vi.fn();
const setNewTotalMilliseconds = vi.fn();
const toggleStats = vi.fn();

vi.mock('@/shared/hooks/generic/useAudio', () => ({
  useClick: () => ({ playClick: vi.fn() }),
}));
vi.mock('@/core/i18n/routing', () => ({
  usePathname: () => '/kana/train',
}));
vi.mock('@/features/Progress', () => ({
  useStatsDisplay: () => ({
    saveSession,
    setNewTotalMilliseconds,
    toggleStats,
    correctAnswers: 0,
    wrongAnswers: 0,
    stars: 0,
    currentStreak: 0,
  }),
}));
vi.mock('@/features/Kana', () => ({
  useKanaSelection: () => ({ selectedGroupIndices: [] }),
}));
vi.mock('@/features/Kanji', () => ({
  useKanjiSelection: () => ({ selectedSets: [] }),
}));
vi.mock('@/features/Vocabulary', () => ({
  useVocabSelection: () => ({ selectedSets: [] }),
}));
vi.mock('@/shared/ui-composite/Menu/SelectedLevelsCard', () => ({
  SelectedLevelsCard: () => null,
}));
vi.mock('@/shared/ui-composite/Game/GameScoreBar', () => ({
  default: () => null,
}));

const pressEscape = () =>
  window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('Return escape shortcut', () => {
  it('saves the session and quits on Escape while visible', () => {
    const onQuit = vi.fn();
    render(<Return isHidden={false} gameMode='pick' onQuit={onQuit} />);

    pressEscape();

    expect(saveSession).toHaveBeenCalledTimes(1);
    expect(onQuit).toHaveBeenCalledTimes(1);
  });

  it('ignores Escape while hidden (e.g. behind the session summary)', () => {
    const onQuit = vi.fn();
    render(<Return isHidden={true} gameMode='pick' onQuit={onQuit} />);

    pressEscape();
    pressEscape();
    pressEscape();

    expect(saveSession).not.toHaveBeenCalled();
    expect(onQuit).not.toHaveBeenCalled();
  });
});
