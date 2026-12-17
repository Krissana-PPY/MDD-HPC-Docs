---
title: MPI: running a program as many processes
description: What MPI is, how it works, and how to run an MPI program with OpenMPI on the cluster
---

## What MPI is

MPI (Message Passing Interface) is a standard for writing programs that split their work into several **processes** running at the same time. Each process has **its own memory** and **sends messages** to the others when it needs to exchange data. This is why an MPI program can spread across several machines at once, which suits large calculations such as physics and chemistry simulations.

::mpiflow

## When to use MPI

| Kind of work | Best approach |
|---|---|
| One program that uses several threads on one machine (NumPy, OpenMP) | `--ntasks=1 --cpus-per-task=N`; no MPI needed |
| The same program run again on many separate datasets | A [job array](/slurm/arrays) |
| A program already written with MPI (for example a large simulation) | Use MPI with `--ntasks=N`, as on this page |

A program can use MPI only if it was written or compiled for MPI. Requesting more `--ntasks` for a program that does not support it will not make it faster.

## Running an MPI job on our cluster

Use `--ntasks` to request the number of processes (one MPI process per task).

```bash
#!/bin/bash
#SBATCH --job-name=mpi-demo                  # job name
#SBATCH --partition=cpu                      # use the cpu partition
#SBATCH --nodes=1                            # 1 machine
#SBATCH --ntasks=8                           # 8 tasks (processes); each MPI process is one task
#SBATCH --mem=8G                             # 8 GB of RAM
#SBATCH --time=00:10:00                      # time limit of 10 minutes
#SBATCH --output=%x_%j.out                   # output file: jobname_JobID.out

module load mpi/openmpi-x86_64               # load the OpenMPI software module (gives you mpirun)
mpirun -np $SLURM_NTASKS ./my_mpi_program    # start the program; -np = number of processes, $SLURM_NTASKS = the 8 tasks requested above
```

This cluster uses OpenMPI 4.1.1. Launch with **`mpirun`** (not `srun --mpi=pmi2`), and load the module first, both when compiling (it provides `mpicc`) and when running.

:::tryit Lab 9: Hello from several MPI processes

```bash
mkdir -p ~/hpc-lab/mpi && cd ~/hpc-lab/mpi    # create the folder (-p: also parents), then go into it
module load mpi/openmpi-x86_64                # load OpenMPI (gives you mpicc and mpirun)
cat > hello.c <<'EOF'                         # write the lines below, up to the line EOF, into the file hello.c
#include <mpi.h>
#include <stdio.h>
int main(int argc, char **argv) {
  MPI_Init(&argc, &argv);
  int r, n; MPI_Comm_rank(MPI_COMM_WORLD, &r); MPI_Comm_size(MPI_COMM_WORLD, &n);
  printf("Process %d of %d\n", r, n);
  MPI_Finalize(); return 0;
}
EOF
mpicc hello.c -o hello                      # compiling on the login node is fine (lightweight); mpicc is the MPI C compiler, -o names the program hello
sbatch --wait --partition=short --ntasks=4 --time=00:02:00 --wrap='mpirun -np 4 ./hello'   # submit a 4-task job on the short queue for 2 minutes; --wrap = use the quoted command as the job script; --wait = wait here until it finishes
cat slurm-*.out   # show the output of the job (* stands for the Job ID)
```

What the lines inside `hello.c` (a small C program) mean:

| Line | Meaning |
|---|---|
| `#include <mpi.h>` / `#include <stdio.h>` | Bring in the MPI library and the printing functions |
| `int main(int argc, char **argv) {` | Where the program starts |
| `MPI_Init(&argc, &argv);` | Starts MPI |
| `int r, n; MPI_Comm_rank(...); MPI_Comm_size(...);` | `r` = the number of this process, `n` = how many processes there are in total |
| `printf("Process %d of %d\n", r, n);` | Prints "Process r of n" |
| `MPI_Finalize(); return 0;` | Shuts MPI down and ends the program |
| `}` | End of the program |

You should see 4 lines, `Process 0..3 of 4` (the order may vary).

:::
