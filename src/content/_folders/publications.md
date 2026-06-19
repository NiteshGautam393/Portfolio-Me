## Multi-Horizon Spatiotemporal Soil Moisture Forecasting for Drought Detection Across Nepal's Physiographic Zones Using an Encoder-Decoder ConvLSTM Architecture

-   Designed and trained an **Encoder-Decoder ConvLSTM** on seven
    ERA5-Land variables to simultaneously forecast soil moisture at
    **1-, 3-, 7-, and 14-day horizons** across Nepal's five
    physiographic zones, representing the most topographically diverse
    domain reported in the published ConvLSTM soil moisture literature.
-   Proposed **zone-specific drought threshold calibration**, replacing
    the conventional single-threshold approach that performs poorly
    across heterogeneous terrain, supported by **five-member ensemble
    inference** and **spatially adaptive bias correction**.
-   Benchmarked rigorously against persistence baselines, confirming
    calibration integrity at the 1-day horizon and demonstrating
    substantial learned spatiotemporal skill at longer lead times, with
    **mean ΔNSE improvements of +0.21 (7-day)** and **+0.44 (14-day)**.
-   Achieved **NSE above 0.97** at the 1-day horizon and **drought
    detection F1 scores above 0.88** across all physiographic zones.

**Status:** First Author · Manuscript Finalized · Will send to Preprint
· Planning Journal Submission

------------------------------------------------------------------------

## Beyond Point Estimates: Ordinal Uncertainty-Aware Age Estimation via Bayesian ConvNeXt and Progressive Domain Alignment

-   Developed a facial age estimation framework that produces
    **calibrated per-sample uncertainty** alongside every prediction,
    enabling deployment-time deferral on low-confidence inputs.
-   Combined **ConvNeXt-Tiny** with **Bayesian Monte Carlo Dropout**
    under a **four-phase progressive curriculum** across five
    heterogeneous benchmarks.
-   Contributed the first systematic **multi-metric calibration
    evaluation** and **three-way uncertainty quantification comparison**
    (MC Dropout, temperature scaling, deep ensembles) in this domain.
-   Found that **temperature scaling's optimal value monotonically
    tracks dataset noise**, offering a new interpretable diagnostic.
-   Achieved **MAE 2.76 on Morph-II** with a **4.13× error gap between
    confidence quartiles** on UTKFace.

**Status:** First Author · Sent to Preprint · Targeted for IEEE T-BIOM
