export type SonioxToken = { text: string; is_final: boolean; confidence?: number };
export type SonioxUtterance = { text: string; confidence: number };

/** Soniox finals are deltas; interim tokens replace the previous interim suffix. */
export class SonioxTranscript {
    private text = "";
    private scores: number[] = [];
    consume(tokens: SonioxToken[]) {
        const utterances: SonioxUtterance[] = [];
        let interim = "";
        for (const token of tokens) {
            if (token.text === "<end>" || token.text === "<fin>") {
                if (token.is_final && this.text.trim()) {
                    utterances.push({ text: this.text.trim(), confidence: this.scores.length
                        ? this.scores.reduce((a, b) => a + b, 0) / this.scores.length : 0.5 });
                    this.text = ""; this.scores = [];
                }
                continue;
            }
            if (token.text.startsWith("<")) continue;
            if (token.is_final) {
                this.text += token.text;
                if (token.text.trim() && typeof token.confidence === "number") this.scores.push(token.confidence);
            } else interim += token.text;
        }
        return { utterances, pending: this.text + interim };
    }
}

