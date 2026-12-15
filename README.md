# On the Spatiotemporal Dynamics of Generalization in Neural Networks

Zichao Wei (Saarland University) · [arXiv:2602.01651v2](https://arxiv.org/abs/2602.01651v2)

**[Paper Page](https://sead-nca.github.io/paper-spatiotemporal-dynamics/)** · [Markdown source](article/index.md) · [Discussion](https://github.com/sead-nca/paper-spatiotemporal-dynamics/discussions/1)

## Summary

Length generalization failure in neural networks is reframed as a violation of physical postulates. We propose three physics-inspired constraints — **Locality** (finite-speed information propagation), **Symmetry** (translation-invariant update rules), and **Stability** (dissipative attractor dynamics) — and derive the **SEAD** (Spatiotemporal Evolution with Attractor Dynamics) architecture: a neural cellular automaton that respects all three by construction.

Validated on:
- **Parity**: perfect length generalization via light-cone propagation
- **Addition**: L=16 training → L=1,000,000 testing at 100% accuracy
- **Rule 110**: learning a Turing-complete cellular automaton without divergence

## Repository structure

```
paper-spatiotemporal-dynamics/
├── article/                 Quarto source, references, figures and local format
└── docs/                    GitHub Pages
    ├── index.html           Standalone HTML edition
    └── …                    Earlier assets retained for existing links
```

## Web edition

The English text and figures follow the linked arXiv revision. The date on the page identifies that revision. The web edition uses [Quarto SEAD 0.1.0](https://github.com/sead-nca/quarto-sead/releases/tag/v0.1.0). The bundled format adds a discussion link and loads giscus near the end of the online article. Translations and revisions share the GitHub thread specified by `sead-discussion` in the manuscript. Opening the downloaded HTML locally skips the comment embed.

To rebuild the page with Quarto 1.11.9, run these commands from the repository root.

```sh
quarto render article/index.md
cp article/index.html docs/index.html
```

## License

Article: [arXiv.org perpetual, non-exclusive license](https://arxiv.org/licenses/nonexclusive-distrib/1.0/).

## Citation

```bibtex
@misc{wei2026spatiotemporal,
  author        = {Zichao Wei},
  title         = {On the Spatiotemporal Dynamics of Generalization in Neural Networks},
  year          = {2026},
  eprint        = {2602.01651},
  archiveprefix = {arXiv},
  primaryclass  = {cs.LG}
}
```
