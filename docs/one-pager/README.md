# ALNA One Pager — approved 2026-12-08

## Canonical files

- **Approved document:** `ALNA-One-Pager-HE.pdf` (one A4 page, Hebrew RTL).
- **Editable source:** `build.py`. The text and layout are defined here. Edit this file when updating the document.
- `copy-he.txt` is generated reading text, not the build input. Editing it alone does not update the PDF.
- `fonts/` and `assets/` contain the original Heebo fonts, ALNA wordmark and founder portrait.
- `approval.json` identifies the approved PDF and its review evidence.

## Updating

1. While PR #5 is awaiting its explicit merge approval, the approved document lives on branch `docs/approved-onepager-20261208` in `blshani2208-star/alna-website`. Start document edits from that branch. After PR #5 is merged, start from latest `main`. Website changes always start from current `main`.
2. Preserve the approved PDF before changing `build.py`.
3. Install `requirements.txt` in an isolated Python environment and run `python build.py`.
4. The build writes the PDF, `copy-he.txt`, `preview.png` and `evidence/onepager-qa.json` in this folder. Inspect the rendered page; verify one page, RTL, links and matching website messages.
5. Commit the source and reviewed PDF together. A new wording or design version requires review before distribution.

The approved palette is blue #214669, cream #FAF8F2 and gold #D4A017. Burgundy, cherry and aubergine studies remain separate.
The document is approved for use, but no email or other distribution was performed by this save.
Do not use older artefact packages or the older PDF in draft PR #3 as an update source. That draft must retain this final version before any later merge.
