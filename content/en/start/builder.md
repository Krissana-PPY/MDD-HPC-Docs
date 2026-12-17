---
title: Job script builder
description: Fill in the resources you need, then copy a ready-to-submit job script, with warnings when a value breaks the rules
---

Choose the values below and the script updates instantly. If a value breaks the rules (for example, asking for more time than the partition allows, or a GPU in the `cpu` partition), an orange warning appears.

::builder

## How to use the script you get

1. Click **Copy script**
2. In your SSH session, type `nano my_job.sh`, paste the text, press `Ctrl+O`, then Enter, then `Ctrl+X`
   (or create the file from the **Files** page in the portal)
3. `sbatch my_job.sh`

Not sure how much to request? Start with `short` + 1 CPU + 2 GB, test with a small dataset, then check `sacct` to see what was actually used, and scale up to the `cpu` / `gpu` partitions.
