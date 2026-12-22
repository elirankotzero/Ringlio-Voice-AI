import assert from 'node:assert/strict';
import { createSentenceStreamer } from '../src/voice/sentenceStream.ts';

// Sentences are spoken as soon as each one is complete; the rest of the reply follows.
{
    const spoken: string[] = [];
    const s = createSentenceStreamer(async t => { spoken.push(t); });
    for (const d of ['רשמתי לכם', ' שווארמה.', ' תרצו עוד', ' משהו?']) s.push(d);
    assert.deepEqual(spoken, []); // queued on a promise chain
    const rest = await s.remainder('רשמתי לכם שווארמה. תרצו עוד משהו?');
    assert.deepEqual(spoken, ['רשמתי לכם שווארמה.']);
    assert.equal(rest.trim(), 'תרצו עוד משהו?');
}
// A decimal point is not a sentence end.
{
    const spoken: string[] = [];
    const s = createSentenceStreamer(async t => { spoken.push(t); });
    for (const d of ['המחיר 2', '.5 שקל', ' בסך הכול.']) s.push(d);
    await s.remainder('המחיר 2.5 שקל בסך הכול.');
    assert.deepEqual(spoken, []);
}
// A tool call stops early speech; a barge-in stops what is still queued.
{
    const spoken: string[] = [];
    const s = createSentenceStreamer(async t => { spoken.push(t); });
    s.push('בודק. ');
    s.stop();
    s.push('עוד משפט. ');
    await s.remainder('');
    assert.deepEqual(spoken, ['בודק.']);
    let barged = false;
    const b = createSentenceStreamer(async t => { spoken.push(t); }, () => barged);
    b.push('ראשון. ');
    barged = true;
    await b.remainder('ראשון.');
    assert.deepEqual(spoken, ['בודק.']);
}
// Nothing streamed: the whole reply is still to be said.
{
    const s = createSentenceStreamer(async () => {});
    assert.equal(await s.remainder('שלום'), 'שלום');
}
console.log('Sentence streaming: early sentences, decimals, tool stop, barge-in, remainder: PASS');
