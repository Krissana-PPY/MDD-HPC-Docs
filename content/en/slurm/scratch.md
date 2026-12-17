---
title: Using /scratch for speed
description: What /scratch is, when to use it, and how to copy data in and out within a single job script
---

## What /scratch is

`/scratch` is SSD storage installed in each compute node. It offers about 6 TB per machine and is very fast to read and write, but it is **temporary** rather than permanent storage, and it is available only on the compute node where your job is running.

| | `/home` | `/scratch` |
|---|---|---|
| Speed | Normal | Very fast (SSD) |
| Permanent | Yes | **No** |
| Available on | Every machine in the cluster | Only the compute node running your job |
| Best for | Code, data and results you need to keep | Temporary files while a job runs |

## Comparison: without and with /scratch

::scratchflow

## When to use it

Use it when your program reads or writes many small files, or reads the same files repeatedly. Working on `/scratch` is clearly faster than working on `/home`. If your program reads its data only once, or produces little output, you do not need it.

## How to use it

Do everything inside a single job script, in this order:

1. **Create a folder for the job** in `/scratch`.
2. **Copy the input data in** from `/home`.
3. **Process the data** in the folder on `/scratch`.
4. **Copy the results back** to `/home`.
5. **Delete the temporary folder**, which `trap` does automatically.

## Example job script

```bash
#!/bin/bash
#SBATCH --job-name=scratch-demo        # job name
#SBATCH --partition=cpu                # use the cpu partition
#SBATCH --cpus-per-task=4              # 4 CPU cores
#SBATCH --mem=8G                       # 8 GB of RAM
#SBATCH --time=02:00:00                # time limit of 2 hours
#SBATCH --output=%x_%j.out             # output file: jobname_JobID.out

WORK=/scratch/$USER/$SLURM_JOB_ID      # a folder just for this job
mkdir -p "$WORK"                       # create that folder (-p: no error if it already exists)
trap 'rm -rf "$WORK"' EXIT             # always delete it when the script ends, even after an error

cp -r ~/data/input "$WORK"/            # 1) cp -r copies a folder with everything in it; bring the data in
cd "$WORK"                             # go into the folder on /scratch
python3 ~/code/analyze.py input        # 2) process it on the SSD
mkdir -p ~/results/$SLURM_JOB_ID       # create a results folder in /home for this job
cp -r output ~/results/$SLURM_JOB_ID/  # 3) copy the results back to /home before the job ends
```

| Part of the script | What it does |
|---|---|
| `WORK=/scratch/$USER/$SLURM_JOB_ID` | Names a folder for this job, using the job number (`$SLURM_JOB_ID`) so it never clashes with another job |
| `trap 'rm -rf "$WORK"' EXIT` | Deletes the temporary folder when the script ends, whether it succeeds or fails |
| `cp -r ~/data/input "$WORK"/` | Copies the input data from `/home` to `/scratch` |
| `python3 ~/code/analyze.py input` | Processes the data that is on `/scratch` |
| `cp -r output ~/results/$SLURM_JOB_ID/` | Copies the results back to `/home` for permanent storage |

:::caution Copy the results back before the job ends
Data on `/scratch` is deleted when the script ends. If you do not copy the results back to `/home` first, they are lost.
:::

:::tip
`trap ... EXIT` makes sure `/scratch` is always cleaned up, even if the job fails partway through, so you leave no leftover files for other users.
:::

For `/home` and the quota, see [Storage and quota](/basics/storage).
