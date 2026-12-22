# Ringlio · Real-time voice turns

How do you let a voice assistant answer quickly without cutting off a caller? This offline TypeScript sample shows the timing and streaming logic I built for Ringlio. It replays synthetic Hebrew text events. No microphone, telephony account, model or API key is needed.

## Run in under a minute

With Node.js 24 or newer, run these commands from the repository root. There is no install step.

    node demo.ts
    node --test tests/*.test.ts

Watch the assistant wait after “אני רוצה” (“I want”), speak a complete sentence early and drop the follow-up when the caller interrupts. The trace prints both the spoken and suppressed text.

## From tokens to speech

| Stage | Decision | Implementation |
| --- | --- | --- |
| Recognition | Keep finalized tokens, replace interim guesses and average available confidence scores at a boundary. | [Transcript accumulator](src/voice/transcript.ts) |
| Turn timing | Give an unfinished Hebrew phrase up to 1,200 ms. Ignore short acknowledgments and echoes of the agent. | [Timing rules](src/voice/turnTiming.ts) |
| Output | Queue complete sentences in order. Hold the tail so a decimal such as 2.5 stays intact. | [Sentence streamer](src/voice/sentenceStream.ts) |

The accumulator is extracted from the speech adapter. The timing and streaming modules retain their original logic. The demo substitutes text events and console output for live providers. The tests cover transcript revisions, confidence resets, interruptions, tool calls and decimal boundaries. They do not measure real network or audio latency.
