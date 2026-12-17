---
title: Nextflow
description: A workflow manager that runs multi-step pipelines and submits each step as a Slurm job for you
---

## What it is

A **workflow manager** is a program that runs a pipeline (several steps where the output of one step is the input of the next) in the right order, and runs steps that do not depend on each other at the same time. Nextflow 26.04 submits each step as a Slurm job for you. You configure it in a file called `nextflow.config`.

:::note Nextflow is installed on the compute nodes only
Nextflow is not available on the login node. To try the commands on this page, get a compute node first.

```bash
srun --partition=short --cpus-per-task=2 --mem=4G --time=00:30:00 --pty bash   # an interactive compute node: short queue, 2 CPUs, 4 GB RAM, 30 minutes; --pty bash = open a shell you type in
```

Type `exit` when you are done, to give the machine back. Jobs submitted with `sbatch` already run on a compute node, so they do not need this step.
:::

## Check the version

```bash
nextflow -version   # show the Nextflow version
```

## Basic usage

Type `nano nextflow.config` and paste this. Nextflow reads the file from the folder where you run it.

```groovy
process {              // settings applied to every step of the pipeline
  executor = 'slurm'   // submit each step as a Slurm job
  queue    = 'cpu'     // the partition to use
  cpus     = 4         // CPUs per step
  memory   = '16 GB'   // memory per step
  time     = '4h'      // maximum time per step
}
```

Then run a small example pipeline.

```bash
nextflow run hello           # run the example pipeline called hello
nextflow run hello -resume   # run again, skipping steps that already succeeded
```

## Run it as a Slurm job

The Nextflow "controller" has to stay alive until the pipeline ends, so run it inside a light `sbatch` job and let it submit the sub-jobs itself. Type `nano nf-main.sh` and paste this.

```bash
#!/bin/bash
#SBATCH --job-name=nf-main   # name of the controller job
#SBATCH --partition=cpu      # the cpu partition (up to 7 days)
#SBATCH --cpus-per-task=1    # the controller needs only 1 CPU core
#SBATCH --mem=2G             # ask for 2 GB of RAM
#SBATCH --time=02:00:00      # must be longer than the whole pipeline takes
#SBATCH --output=nf_%j.out   # output file (%j is the Job ID)

nextflow run hello   # run the pipeline; sub-jobs go to Slurm as set in nextflow.config
```

```bash
sbatch nf-main.sh   # submit the controller job to the queue
```

:::tryit Lab: run the hello pipeline through Slurm

Make the values in `nextflow.config` small for a test, then submit `nf-main.sh`.

1. Use `nano nextflow.config` and change it to small values.

   ```groovy
   process {              // settings for a test
     executor = 'slurm'   // submit each step as a Slurm job
     queue    = 'short'   // use the short queue
     cpus     = 1         // 1 CPU per step
     memory   = '1 GB'    // 1 GB per step
     time     = '10m'     // 10 minutes per step
   }
   ```

2. Submit the controller job, then look at the queue and the output.

   ```bash
   sbatch nf-main.sh   # submit the controller job
   squeue -u $USER     # list your jobs; the Nextflow sub-jobs will appear
   cat nf_*.out        # show the controller's output when the job has finished
   ```

What you should see: `squeue` lists the controller job `nf-main` and the sub-jobs that Nextflow added. The file `nf_*.out` contains the pipeline's messages (for example, greetings in several languages) and a message that the pipeline finished.

:::

:::caution Pitfalls
- Never leave `nextflow run` running on the login node. Always run it inside an `sbatch` job.
- Set the controller's `--time` longer than the whole pipeline, otherwise the controller is stopped half way.
:::

See all software on [Software we provide](/software/installed).
