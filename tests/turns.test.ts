import test from 'node:test';
import assert from 'node:assert/strict';
import { SonioxTranscript } from '../src/voice/transcript.ts';
import { partialInterrupts, shouldClosePendingTurn, fillerDelayMs } from '../src/voice/turnTiming.ts';

test('new interim text replaces the previous guess', () => {
    const decoder = new SonioxTranscript();
    const a = decoder.consume([{ text: 'play ', is_final: true, confidence: 0.8 }, { text: 'blue', is_final: false }]);
    assert.equal(a.pending, 'play blue');
    const b = decoder.consume([{ text: 'blues', is_final: true, confidence: 1 }, { text: '<fin>', is_final: true }]);
    assert.deepEqual(b.utterances, [{ text: 'play blues', confidence: 0.9 }]);
    assert.equal(b.pending, '');
});

test('a final endpoint resets confidence and ignores empty boundaries', () => {
    const decoder = new SonioxTranscript();
    const end = { text: '<end>', is_final: true };
    const result = decoder.consume([{ text: 'one', confidence: 1, is_final: true }, end, end,
        { text: 'two', is_final: true }, end]);
    assert.deepEqual(result.utterances.map(x => x.confidence), [1, 0.5]);
});

test('thinking pause expires at 1200ms but never closes during processing', () => {
    const state = { lastSpeechAt: 100, processing: false, hasFinal: true, ended: true,
        interimPending: false, transcript: 'אני רוצה', now: 1300 };
    assert.equal(shouldClosePendingTurn({ ...state, now: 1299 }), false);
    assert.equal(shouldClosePendingTurn(state), true);
    assert.equal(shouldClosePendingTurn({ ...state, processing: true }), false);
    assert.equal(shouldClosePendingTurn({ ...state, ended: false, interimPending: true }), false);
});

test('ignore speaker echo and short acknowledgments', () => {
    assert.equal(partialInterrupts('one two three', 'One, two three!'), false);
    assert.equal(partialInterrupts('כן כן', 'שלום'), false);
    assert.equal(partialInterrupts('רגע יש שאלה', 'שלום'), true);
    assert.equal(fillerDelayMs(250, 100), 250);
    assert.equal(fillerDelayMs(800, 100), 0);
});
