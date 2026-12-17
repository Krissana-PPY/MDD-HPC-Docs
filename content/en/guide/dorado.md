---
title: Dorado
description: Dorado 1.3.0, the Oxford Nanopore basecaller; it needs a GPU so run it as a job on the gpu partition
---

## What it is

Dorado is the Oxford Nanopore basecaller. It turns raw signal (pod5 files) into base sequences. It is installed system-wide at **version 1.3.0**, so you do not install it yourself. It needs a GPU, so it must run as a job on the `gpu` partition with `--partition=gpu --gres=gpu:1` (the GPUs are NVIDIA A40). See [Using GPUs](/slurm/gpu).

## Check the version

```bash
dorado --version  # print the Dorado version
dorado --help  # list all subcommands and options
```

## Basic command

```bash
dorado download --model MODEL_NAME  # download a model by name (needs internet access)
dorado basecaller MODEL pod5_folder/ > calls.bam  # basecall every pod5 file in the folder and write the result to calls.bam
```

- `basecaller` is the subcommand that converts signal to bases.
- `MODEL` is a model name or the path to a model folder. Take the correct name from the official Dorado documentation, matching your flow cell and kit.
- `pod5_folder/` is the folder holding your pod5 files.
- `> calls.bam` redirects the output into a file (Dorado writes results to standard output).
- If the cluster has no internet access, download the model on your own computer and copy it in yourself, see [Data transfer](/data/transfer).

## Example job script

```bash
#!/bin/bash
#SBATCH --job-name=dorado  # job name
#SBATCH --partition=gpu  # submit to the gpu queue (partition)
#SBATCH --gres=gpu:1  # request 1 GPU
#SBATCH --cpus-per-task=8  # request 8 CPU cores
#SBATCH --mem=32G  # request 32 GB of memory
#SBATCH --time=00:30:00  # maximum run time 30 minutes (placeholder; real runs need much longer)
#SBATCH --output=%x_%j.out  # output file jobname_jobid.out

dorado basecaller MODEL pod5_folder/ > calls.bam  # replace MODEL and pod5_folder/ with your own
```

:::tryit Lab: Check that Dorado is installed

```bash
dorado --version  # print the version
dorado --help | head  # show the first 10 lines of the help
```

The first command should print `1.3.0`. The second prints the first 10 lines of the help text (listing subcommands such as `basecaller` and `download`). This check does not need a GPU.
:::

:::tip Time and quota
BAM files are large. Write results to a place with enough free space, and request enough `--time` for your real data.
:::

:::note Version
Dorado stays at 1.3.0 on purpose, so that basecalling results remain reproducible.
:::

See all software on [Software we provide](/software/installed).
