import { SonioxTranscript } from './src/voice/transcript.ts';
import { partialInterrupts, shouldClosePendingTurn } from './src/voice/turnTiming.ts';
import { createSentenceStreamer } from './src/voice/sentenceStream.ts';

const decoder = new SonioxTranscript();
const state = { lastSpeechAt: 100, processing: false, hasFinal: true, interimPending: false };
const prefix = decoder.consume([{ text: 'אני רוצה', is_final: true, confidence: 0.9 }]);
console.log('01 | Wait after an unfinished phrase:', !shouldClosePendingTurn({
    ...state, now: 300, transcript: prefix.pending, ended: true,
}));
const [turn] = decoder.consume([
    { text: ' לשמוע מוזיקה', is_final: true, confidence: 0.8 },
    { text: '<end>', is_final: true },
]).utterances;
console.log('02 | Final transcript:', turn.text, '| confidence:', turn.confidence.toFixed(2));

const reply = ['יש לי שתי', ' הצעות. ', 'איזה סגנון תרצו?'];
let interrupted = false;
const stream = createSentenceStreamer(async line => {
    console.log('03 | Early speech:', line);
}, () => interrupted);
for (const delta of reply) stream.push(delta);
const tail = await stream.remainder(reply.join(''));
interrupted = partialInterrupts('רגע יש לי שאלה', stream.spokenEarly());
console.log('04 | Caller interrupted:', interrupted);
console.log('05 |', interrupted ? 'Suppressed:' : 'Speak:', tail.trim());
