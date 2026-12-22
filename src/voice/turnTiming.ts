/** A conservative fallback for finalized text without an end-of-utterance event.
 * This is inactivity since the latest speech/transcript event, not proof of silence.
 * Do not apply while an interim segment is still unresolved or processing is active.
 */
export function shouldClosePendingTurn(input: { now: number; lastSpeechAt: number; hasFinal: boolean;
    ended: boolean; interimPending: boolean; processing: boolean; transcript?: string }) {
    if (input.processing || !input.hasFinal) return false;
    // An endpoint after a bare ordering prefix is usually a thinking pause, not
    // a complete request. Bound the extra wait so abandoned phrases still recover.
    if (/^(?:אני רוצה|אני ארצה|אפשר לקבל|תוסיף לי)[\s.!?]*$/.test(input.transcript?.trim() || "")
        && input.now - input.lastSpeechAt < 1200) return false;
    return input.ended || (!input.interimPending && input.lastSpeechAt > 0 && input.now - input.lastSpeechAt >= 1200);
}
export function fillerDelayMs(now: number, speechEndAt: number) {
    return Math.max(0, 400 - Math.max(0, now - speechEndAt));
}
/** Stop the agent on a partial transcript, before the caller's sentence ends: three words
 *  that are not a copy of what the agent is saying. Fewer is a backchannel ("כן כן") or noise. */
export function partialInterrupts(partial: string, spoken: string) {
    const clean = (value: string) => value.replace(/[^֐-׿\w\s]/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
    const heard = clean(partial);
    if (heard.split(" ").filter(Boolean).length < 3) return false;
    return !clean(spoken).includes(heard);
}
