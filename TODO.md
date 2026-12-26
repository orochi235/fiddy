# TODO

- **Raise the rack's sideways output port with weasel** (2026-10-29, on weasel 1.14.0). In the
  pipeline's vertical rack the last stage's unwired output port sits on the box's right side rather
  than its bottom. Drag-to-reorder along the vertical rack is untested.
- **Escape doesn't close the preset menu** (2026-10-29, weasel 1.14.0). The kit `Select`'s listbox
  stays open, with focus on its selected option; clicking outside or picking an option closes it.
  Find whether labkit's shell or the `Select` swallows the key, and raise it in weasel.
  `scripts/serve.mjs` closes the menu by picking the current preset meanwhile.
- **Cancel a growth in progress** (left from the work budget, 2026-12-25). A design may grow for a few
  seconds before it passes `WORK_BUDGET`, and nothing can stop it sooner: `growSteps` runs on the lab's
  main thread, so no signal can reach it. Growing in a worker comes first; `Budget.spend` is then the
  place to read the signal.
