# Your data goes here

1. Copy the files from your data export (JSON, CSV or TSV) into this folder.
2. In `src/routes/+page.svelte`, write the file name, the time field and the label field:

   ```js
   let file = "data/StreamingHistory_music_0.json";
   let timeField = "endTime";
   let labelField = "artistName";
   ```

- Several files of one export can be loaded together: `let file = ["data/part1.json", "data/part2.json"];`
- The `sample-…` files are fictional and only there to try things out.
- Everything in this folder except the samples is ignored by git, so your data is not committed by accident.
  But note: `npm run build` copies this folder into the built site. Remove personal files before publishing.
