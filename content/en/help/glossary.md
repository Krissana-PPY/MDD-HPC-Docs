---
title: Glossary
description: Meanings of the special terms found in this guide and on the system
---

| Term | Meaning |
|---|---|
| **Array job** | One job that is split into many sub-jobs with `--array` |
| **Backfill** | When Slurm lets a small job run ahead of others if doing so does not delay the jobs that are waiting before it |
| **Batch job** | A job submitted with `sbatch` that runs in the background; you do not have to wait at the screen |
| **Checkpoint** | Saving the state of a long job so that it can resume if the job is cut off |
| **Cluster** | A group of computers working together |
| **Compute node** | A machine that runs the actual work |
| **Container** | Software that packages a program and its libraries into a single file (`.sif`) |
| **Core / CPU** | One processing core |
| **Environment (conda)** | Your own separate set of Python and packages |
| **GRES** | A special resource requested separately, such as a GPU |
| **Home (`/home`)** | Your personal space; permanent, with a quota |
| **Job ID** | The job's number, returned by `sbatch` |
| **Login node** | The machine you log in to; not a place for heavy work |
| **Module** | A system for turning software on or off with `module load` |
| **MPI** | A standard that lets many processes communicate with each other across machines |
| **Partition** | A group of compute machines with its own rules; each partition has its own queue |
| **Quota** | The storage limit for each person |
| **Scratch (`/scratch`)** | Temporary SSD space on a compute node |
| **Slurm** | The scheduler that queues jobs and allocates resources |
| **Task** | One process in Slurm |
| **Wall time** | The maximum real (clock) time a job may run (`--time`) |
