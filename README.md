# Growth Signal Loop

Turn one growth goal and a few public feeds into a short Markdown list of actions to review. The CLI ranks dated entries by title match and freshness. Each item includes a source link, the reason it matched, and a prompt you can give to your own agent.

## Run the sample

Use Node.js 20 or newer.

```sh
npm ci
node signal-loop.mjs --sample
node signal-loop.mjs --sample --out reports/sample.md
```

After installation, the sample runs offline against the bundled RSS and Atom files. All sample entries are fictional. The reference clock is fixed so the report remains reproducible.

## Set one goal

```sh
cp goal.example.json goal.local.json
node signal-loop.mjs --config goal.local.json --out "reports/$(date -u +%F).md"
```

Edit the copy with your goal, your keyword phrases and one or more public HTTPS RSS or Atom feeds. The example pairs Hacker News with an RSS endpoint for a Reddit community. Feed access depends on the publisher. If a feed fails, its name appears in the report. If every feed fails, the command exits with an error and keeps any earlier report at the output path.

Use weights from 1 to 10. Phrases match whole words in the entry title, ignoring letter case and punctuation. Each phrase counts once. Entries from the last 24 hours receive two points, entries up to 72 hours old receive one point, and older entries within your lookback window receive none. Repeated URLs collapse after removing tracking parameters and fragments.

Read the source before using its prompt. Pick one experiment and keep its result beside the report. Revisit the result before changing your keyword weights. The CLI fetches feeds and writes a local report. You decide what to test and which drafts to use.

Run `npm test` to verify the sample report and ranking behavior.

## Credit

Inspired by the public radars and daily review loop in [Kylon's Self-driving growth](https://github.com/KylonAI/self-driving-growth). This is an independent, local CLI implementation under the [MIT License](LICENSE).
