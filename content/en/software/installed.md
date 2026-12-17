---
title: Software we provide
description: All the software on the cluster, in groups, with versions, what each is for, and a guide to using it
---

This page lists all the software provided on the cluster, in groups so it is easy to find. The "Guide" column opens a page with simple instructions and a small hands-on test for that software.

:::note Versions can change with updates
If a number in the table differs from what you see, trust the output of the program's own version command.
:::

:::catalog

### System and scheduler

| Software | Version | What it is for | Guide |
|---|---|---|---|
| Rocky Linux | 9.9 | The cluster's operating system | [Basic Linux commands](/basics/terminal) |
| Slurm | 26.05 | Queues and runs jobs on the compute nodes | [Basic Slurm commands](/slurm/commands) |
| module | – | Loads some software, such as OpenMPI | [Using modules](/software/modules) |

### Programming languages and compilers

| Software | Version | What it is for | Guide |
|---|---|---|---|
| Python | 3.14 (system 3.9) | Scripting and data analysis | [Python](/guide/python) |
| R | 4.6 | Statistics and data analysis | [R](/guide/r) |
| Julia | 1.12 | Scientific computing | [Julia](/guide/julia) |
| Java (OpenJDK) | 25 (17 and 8 also installed) | Running and building Java programs | [Java](/guide/java) |
| GCC | 11.5 | C, C++ and Fortran compilers | [GCC](/guide/gcc) |

### Parallel computing and GPU

| Software | Version | What it is for | Guide |
|---|---|---|---|
| OpenMPI | 4.1.1 | Running programs as many processes or on many machines | [MPI](/guide/mpi) |
| NVIDIA driver, CUDA | 620.70, 13.5 | Computing on NVIDIA A40 GPUs | [CUDA and GPU](/guide/cuda) |
| Nsight Compute, Nsight Systems | 2026.4, 2026.5 | Profiling the performance of GPU programs | [CUDA and GPU](/guide/cuda) |

### Environments and workflow tools

| Software | Version | What it is for | Guide |
|---|---|---|---|
| Miniconda (conda) | 26.10 | Creating environments and installing your own packages | [conda](/guide/conda) |
| Apptainer | 1.5 | Running software packaged as containers | [Apptainer](/guide/apptainer) |
| Nextflow | 26.04 | Running multi-step pipelines as Slurm jobs | [Nextflow](/guide/nextflow) |
| Git | 2.52 | Version control for your code | [Git](/guide/git) |
| RStudio Server | 2026.11 | Writing and running R in your web browser | [RStudio](/software/rstudio) |

### Bioinformatics

| Software | Version | What it is for | Guide |
|---|---|---|---|
| Dorado | 1.3.0 | Converting Oxford Nanopore signals to base sequences (uses a GPU) | [Dorado](/guide/dorado) |

:::

Need another program? Use the "Request additional software" form on the home page.
