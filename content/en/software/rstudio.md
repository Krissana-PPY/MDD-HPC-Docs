---
title: RStudio on the portal
description: Open RStudio Server from the web portal, and when to use sbatch instead
---

Open RStudio from **Portal → RStudio**. The portal creates a Slurm job for you and opens RStudio in your browser, so you do not need to install anything on your own computer.

1. Choose the resources (CPU, RAM, time, and a GPU if you need one) on the "Open RStudio Server" page, shown below.
2. Click start. The status changes from waiting in the queue to running, like any other job, and the session appears on the **Job history** page.
3. Click open when the session is ready. When you are done, **close the session** to release the resources.

Your files in `/home` are the same ones you see over SSH.

## The resource request page

![The page where you set and request resources before opening RStudio](/img/portal-launch-v3.png)

| Part of the page | Meaning |
|---|---|
| Steps at the top | 1 Set up, 2 Wait for resources, 3 Ready |
| Resource type | **CPU** for general processing, or **GPU** for work that needs a GPU |
| CPU (core) | The number of cores you want. The maximum is shown under the box. |
| Memory (GB) | The amount of RAM you want |
| Time needed (hours) | How long you will use it. Ask only for what you need so it can start sooner. The session is closed when the time ends. |
| Request summary (right) | The partition, resources, GPU and time that will be sent to Slurm, based on what you entered |
| Start RStudio button | Sends the request and moves on to the waiting step |

:::tryit Lab 13: Test in RStudio

Type this in the RStudio Console:

```r
x <- c(2, 4, 6, 8)
cat("mean =", mean(x), "\n")
sessionInfo()$R.version$version.string
Sys.getenv("SLURM_JOB_ID")      # not empty = your RStudio is running as a Slurm job
```

The mean should be `5`.

:::

**Installing R packages:** `install.packages("ggplot2")` installs into your own home (it counts toward your quota).

:::caution When not to use RStudio
For work that takes many hours, or that you repeat on many datasets, turn it into a script and submit it with `sbatch` (for example `Rscript my_analysis.R`). An RStudio session ends when the requested time runs out, and anything you have not saved is lost.
:::

Example job script for running an R script with `sbatch`:

```bash
#!/bin/bash
#SBATCH --job-name=r-analysis  # job name
#SBATCH --partition=cpu  # submit to the cpu queue (partition)
#SBATCH --cpus-per-task=4  # request 4 CPU cores
#SBATCH --mem=16G  # request 16 GB of memory
#SBATCH --time=02:00:00  # maximum run time 2 hours
#SBATCH --output=%x_%j.out  # output file: jobname_jobid.out

Rscript my_analysis.R  # run the R script without opening RStudio
```
