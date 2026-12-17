---
title: Slurm concepts
description: Terms to know before writing job scripts: node, task, CPU, partition and job states
---

**Slurm** is the scheduler that decides which jobs run on which machines, when they start, and how many resources they get.

## Key terms

| Term | Meaning | Related option |
|---|---|---|
| **Job** | One piece of work submitted to the queue, identified by a Job ID | `--job-name` |
| **Node** | One computer in the cluster | `--nodes` |
| **Task** | One running process (an ordinary program is 1 task; MPI uses many tasks) | `--ntasks` |
| **CPU (core)** | A processing core. One task can use several cores if the program is multithreaded | `--cpus-per-task` |
| **Partition** | A group of compute nodes with its own rules (such as maximum time), also called a "queue" | `--partition` |
| **GRES** | Special resources such as GPUs | `--gres=gpu:1` |
| **Wall time** | The maximum real time a job may run. A job that goes over this limit is killed | `--time` |

## How to choose ntasks / cpus-per-task

| Your program | Settings |
|---|---|
| An ordinary single process (Python, a typical R script) | `--ntasks=1 --cpus-per-task=1` |
| Several threads on one machine (NumPy/BLAS, PyTorch, OpenMP, `bwa -t 8`) | `--ntasks=1 --cpus-per-task=8`, and tell the program to use 8 threads |
| MPI with several processes | `--ntasks=8` (see [MPI](/guide/mpi)) |

Requesting more CPUs than the program can use **does not make it faster**. It only wastes resources and makes the queue longer.

## Job states

A job is submitted, waits in the queue and runs, then ends in one of five states, as shown below.

::jobstates

| State | Short | Meaning | What to do |
|---|---|---|---|
| `PENDING` | PD | Waiting in the queue; no machine yet | Check the Reason column in `squeue`, and request resources that closely fit your job so it starts sooner |
| `RUNNING` | R | Running on a compute node | Follow the output with `tail -f` on the `.out` file |
| `COMPLETED` | CD | Finished successfully (exit code 0) | Check the results |
| `FAILED` | F | The program ended with a non-zero exit code | Read the `.err` and `.out` files for the error message |
| `TIMEOUT` | TO | It ran longer than `--time`, so the system stopped it | Increase `--time` (up to the partition limit), or make the program save checkpoints |
| `OUT_OF_MEMORY` | OOM | It used more RAM than requested | Increase `--mem` |
| `CANCELLED` | CA | Cancelled with `scancel` | Submit it again if you still need it |

List jobs that have not finished with `squeue -u $USER`, and see finished jobs with `sacct`.

A `PENDING` job shows a **Reason**, such as `Resources` (waiting for free nodes) or `Priority` (other jobs are ahead of it). For all the meanings, see [Troubleshooting](/help/troubleshooting#job-stuck-in-pending).

## Queue order

Slurm is not purely "first come, first served". Small, short jobs are often squeezed in to run early (backfill). This is why **requesting resources and time that closely fit your job** makes it start sooner. The start times shown for pending jobs are only **estimates**.
