---
title: All hands-on tests
description: Every lab and test on the site in one place: what each one practises and which page to open
---

This site has small hands-on tests (labs) that are safe to try. Each one sits in a yellow box on its page and tells you "what you should see" so you can check your result. This page lists all of them in one place.

:::tip Where to start
If you are new, follow this order:
1. [Submit your first job](/start/first-job): practise submitting a job and reading the result
2. [Basic Linux commands](/basics/terminal): practise the commands you will use most
3. [Writing a job script](/slurm/job-script) and [Basic Slurm commands](/slurm/commands)
4. Then pick only the topics you need from the tables below
:::

Most tests create files in the folder `~/hpc-lab`. When you have finished, you can delete it with `rm -r ~/hpc-lab`.

## Getting started

| Test | What it practises | Page |
|---|---|---|
| Lab 1: Submit a job that prints a message and does a calculation | Create a script with nano, submit it with `sbatch`, check the queue with `squeue`, and read the result | [Submit your first job](/start/first-job) |
| Lab 2: A job that reads a data file | Make a job read a data file and process it with an awk program kept in its own file | [Submit your first job](/start/first-job) |
| Challenges 1 to 3 | Edit the scripts yourself: make a job run out of time, add the minimum score, and cancel a running job | [Submit your first job](/start/first-job) |

## Basics

| Test | What it practises | Page |
|---|---|---|
| Lab 2: Try the basic commands | `echo` `cat` `grep` `wc` `cp` `ls` | [Basic Linux commands](/basics/terminal) |
| Lab 3: Find what is using the space | Check disk usage with `du` and `sort` | [Storage and quota](/basics/storage) |

## Running jobs with Slurm

| Test | What it practises | Page |
|---|---|---|
| Lab 4: See what Slurm provides | The `SLURM_*` variables available in a job script | [Writing a job script](/slurm/job-script) |
| Lab 5: Submit, view, cancel | `sbatch` `squeue` `scancel` | [Basic Slurm commands](/slurm/commands) |
| Lab 6: Check which machine you are on | An interactive job with `srun` | [Interactive jobs](/slurm/interactive) |
| Lab 7: Process 5 files with an array | Submit many datasets with `--array` | [Job arrays](/slurm/arrays) |
| Lab 8: Test the GPU | Request a GPU and check it with `nvidia-smi` | [GPU jobs](/slurm/gpu) |

## Software

| Test | What it practises | Page |
|---|---|---|
| Lab 10: Explore modules | `module avail` `load` `list` `purge`, and making your own module | [Use software with modules](/software/modules) |
| Lab 13: Test in RStudio | Using R through the portal | [RStudio on the portal](/software/rstudio) |
| Lab 11: Create your first environment | Create and use a conda environment | [Python with conda](/guide/conda) |
| Lab 12: Run Python from a container | Run a program in a container with Apptainer | [Containers with Apptainer](/guide/apptainer) |
| Lab 9: Hello from several MPI processes | Compile and run an MPI program | [MPI](/guide/mpi) |

## Software guides

| Test | What it practises | Page |
|---|---|---|
| Compare Python 3.9 with 3.14 and create a virtual environment | Using Python and `venv` | [Python](/guide/python) |
| Run an R script and submit it as a job | Using `Rscript` in a Slurm job | [R](/guide/r) |
| Run a Julia script and submit it as a job | Using Julia in a Slurm job | [Julia](/guide/julia) |
| Compile and run a Java program | `javac` and `java` | [Java](/guide/java) |
| Compile and run a C program | `gcc` and the `-O2` and `-o` options | [GCC](/guide/gcc) |
| Create a repository, commit, and exchange changes | `git init` `add` `commit` `push` `pull` | [Git](/guide/git) |
| Run the hello pipeline through Slurm | Using Nextflow with Slurm | [Nextflow](/guide/nextflow) |
| Run your first program on a GPU | Compile with `nvcc` and run on a GPU | [NVIDIA CUDA](/guide/cuda) |
| Check that Dorado is installed | Checking the version and the help | [Dorado](/guide/dorado) |

## Moving data

| Test | What it practises | Page |
|---|---|---|
| Lab 16: Send a file there and back, and verify it | `scp` and `sha256sum` (done on your own computer) | [Moving data in and out of the cluster](/data/transfer) |

If you get stuck during a test, see [Troubleshooting](/help/troubleshooting) or [contact the administrators](/help/contact).
