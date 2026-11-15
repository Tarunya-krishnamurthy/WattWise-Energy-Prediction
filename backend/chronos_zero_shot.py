import numpy as np
import pandas as pd
import torch
from chronos import BaseChronosPipeline

from wattwise_baseline import (HORIZONS, TARGET, load_hourly, make_windows,
                               metrics, split_bounds)

MODEL = "amazon/chronos-bolt-small"
BATCH = 128


def main():
    df = load_hourly()
    series = df[TARGET].values  # raw values: Chronos scales inputs itself
    n_tr, n_va, n_te = split_bounds(len(series))

    device = "cuda" if torch.cuda.is_available() else "cpu"
    print(f"Loading {MODEL} on {device}...")
    pipeline = BaseChronosPipeline.from_pretrained(
        MODEL, device_map=device, torch_dtype=torch.float32
    )

    rows = []
    for H in HORIZONS:
        print(f"\n=== Horizon {H}h ===")
        Xte, yte, _ = make_windows(series, n_va, n_te, H)
        preds = []
        for i in range(0, len(Xte), BATCH):
            ctx = torch.tensor(Xte[i:i + BATCH], dtype=torch.float32)
            quantiles, _ = pipeline.predict_quantiles(
                ctx, prediction_length=H, quantile_levels=[0.5]
            )
            preds.append(quantiles[:, :, 0].numpy())
            if (i // BATCH) % 10 == 0:
                print(f"  {min(i + BATCH, len(Xte))}/{len(Xte)} windows")
        pred = np.vstack(preds)
        rows.append({"horizon": H, "model": "Chronos-Bolt-small (zero-shot)",
                     **metrics(yte, pred)})

    res = pd.DataFrame(rows).round(4)
    print("\n", res.to_string(index=False))
    res.to_csv("chronos_zero_shot_results.csv", index=False)


if __name__ == "__main__":
    main()