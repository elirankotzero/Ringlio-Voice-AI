/** Speaks a reply sentence by sentence while the model is still writing it, instead of after the
 *  whole response arrived. A sentence counts once its end mark is followed by more text, so
 *  "2." inside "2.5" is never cut. Stops for good once the round turns out to call a tool. */
export function createSentenceStreamer(speak: (sentence: string) => Promise<unknown>, shouldStop: () => boolean = () => false) {
    let buffer = '', spoken = '', stopped = false;
    let chain: Promise<unknown> = Promise.resolve();
    return {
        push(delta: string) {
            if (stopped || shouldStop()) return;
            buffer += delta;
            let match: RegExpMatchArray | null;
            while ((match = buffer.match(/^[\s\S]*?[.!?](?=\s)/))) {
                const sentence = match[0];
                buffer = buffer.slice(sentence.length);
                if (!sentence.trim()) continue;
                spoken += sentence;
                chain = chain.then(() => shouldStop() ? undefined : speak(sentence.trim()));
            }
        },
        /** A tool call follows: nothing more of this round is spoken early. */
        stop() { stopped = true; },
        /** Waits for what was already queued, then returns what the full reply still needs. */
        async remainder(fullText: string) {
            await chain;
            const full = fullText.trimStart(), early = spoken.trimStart();
            if (!early) return fullText;
            return full.startsWith(early) ? full.slice(early.length) : fullText;
        },
        spokenEarly: () => spoken.trim(),
    };
}
