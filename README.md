# On the Spatiotemporal Dynamics of Generalization in Neural Networks

Companion repository for the paper by Zichao Wei (Saarland University).

**[Paper Page](https://sead-nca.github.io/paper-spatiotemporal-dynamics/)** — Distill-style article.

## Summary

Length generalization failure in neural networks is reframed as a violation of physical postulates. We propose three physics-inspired constraints — **Locality** (finite-speed information propagation), **Symmetry** (translation-invariant update rules), and **Stability** (dissipative attractor dynamics) — and derive the **SEAD** (Spatiotemporal Evolution with Attractor Dynamics) architecture: a neural cellular automaton that respects all three by construction.

Validated on:
- **Parity**: perfect length generalization via light-cone propagation
- **Addition**: L=16 training → L=1,000,000 testing at 100% accuracy
- **Rule 110**: learning a Turing-complete cellular automaton without divergence

## Repository structure

```
paper-spatiotemporal-dynamics/
└── docs/                          GitHub Pages site
    ├── index.html                 Paper page (Distill-style)
    ├── figures/                   Paper figures
    └── shared/                    CSS + JS framework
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
