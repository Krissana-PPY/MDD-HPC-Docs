---
title: What is HPC, and what does our system have?
description: An overview of the cluster, the login node, compute nodes, storage and the Slurm scheduler
---

**HPC (High-Performance Computing)** means many computers connected together as a **cluster** and shared by many people. Instead of running your work on your own computer, you **submit a job**. The scheduler then finds a free machine with the CPU, RAM or GPU you asked for and runs the job there.

## Parts of the system

| Part | What it does | How you use it |
|---|---|---|
| **Login node** | The machine you log in to. Use it to prepare files, edit scripts and submit jobs. | SSH or the web portal. **Do not run heavy work here.** |
| **Compute node** | The machines that run the actual work. They have many CPUs and GPUs. | You do not log in to them directly. Use `sbatch` / `srun`. |
| **Storage (`/home`)** | Your file space. All machines see the same files. | Keep your code, data and results here (quota 300 GB per person). |
| **`/scratch`** | An SSD on each compute node. Fast, but temporary. | Use it for files while a job runs, then copy the results back to `/home` ([what it is and how to use it](/slurm/scratch)). |
| **Slurm** | The scheduler that queues jobs and allocates resources. | `sbatch`, `squeue`, `scancel`, `sinfo` |

The cluster has 2 compute nodes. Each has 64 CPU cores (128 threads), about 490 GB of RAM and an NVIDIA A40 GPU (see the current status on the Cluster page of the portal, or with the `sinfo` command).

Does a job that reads and writes many files run slowly? Using `/scratch` can make it faster. [See how to use /scratch](/slurm/scratch).

## How your job travels

::jobflow

1. You write a **job script** stating how much CPU, RAM and time you need and which commands to run.
2. `sbatch` puts the script in the queue and returns a **Job ID**.
3. When a machine is free, Slurm allocates it and runs your script on a compute node.
4. The results, and anything the program prints, are written to files in `/home`, as you specified in the script.

## Partitions (queues)

A **partition** is **a group of compute machines with its own rules**, such as the longest time a job may run and the kind of resources (CPU only, or with GPU). Think of several service counters in one shop, each handling a different kind of work. For this reason, Slurm keeps a separate queue for each partition.

- Choose the partition with `#SBATCH --partition=name` in your script. If you do not, the system uses `cpu`, the default.
- **Maximum time per job** is the ceiling for `--time`. You cannot ask for more than the partition allows. A job that runs past the time you requested is stopped by Slurm automatically.
- Not sure your job will run? Try `short` first, because jobs there start the soonest.

| Partition | Maximum time per job | Use it for |
|---|---|---|
| `short` | 2 hours | Testing scripts, short jobs, quick start |
| `cpu` (default) | 7 days | General computing |
| `gpu` | 4 days | Deep learning and anything that uses a GPU |

:::note
The numbers above are the current settings. If the administrators change them, you can always see the real values with `scontrol show partition`, and the state of each partition with `sinfo`.
:::

## Rules for sharing

- Run heavy work only through Slurm, never on the login node.
- Request only the resources you actually need. Asking for too much makes other people wait (see how to check in the [Slurm commands](/slurm/commands) page).
- Always keep important results in `/home`. `/scratch` is not permanent storage.
- Long jobs should save checkpoints, in case the job is cut off when its time limit is reached.

Next: [Requesting an account and how to access the system](/start/access)
