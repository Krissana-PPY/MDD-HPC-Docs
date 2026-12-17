---
title: GCC
description: The C, C++ and Fortran compilers for building your own programs, with a small compile-and-run example
---

## What it is

GCC 11.5 is a set of compilers that turn C (`gcc`), C++ (`g++`) and Fortran (`gfortran`) code into programs you can run. Compiling small files on the login node is fine; long builds should go through Slurm. The MPI compilers are in `/guide/mpi`.

## Check the version

```bash
gcc --version        # show the C compiler version
g++ --version        # show the C++ compiler version
gfortran --version   # show the Fortran compiler version
```

## Basic usage

Create a work folder, type `nano hello.c`, paste the text below, save (Ctrl+O, Enter) and exit (Ctrl+X).

```c file=hello.c
#include <stdio.h>

int main(void)
{
    int sum = 0;
    for (int i = 1; i <= 100; i++) {
        sum += i;
    }
    printf("Hello from C, sum = %d\n", sum);
    return 0;
}
```

| Line | Meaning |
|---|---|
| `#include <stdio.h>` | Brings in the standard input/output library, needed for `printf` |
| `int main(void)` | The start of the program; the machine begins running here |
| `int sum = 0;` | Creates an integer variable `sum` with the starting value 0 |
| `for (int i = 1; i <= 100; i++)` | Repeats with `i` going from 1 to 100 |
| `sum += i;` | Adds `i` to `sum` |
| `printf("...%d\n", sum)` | Prints the text; `%d` is replaced by the value of `sum` and `\n` is a new line |
| `return 0;` | Ends the program and tells the system it succeeded |

Then compile and run it.

```bash
gcc -O2 -Wall -o hello hello.c   # compile hello.c: -O2 optimises for speed, -Wall shows warnings, -o hello names the result
./hello                          # run the program (./ means the file in the current folder)
```

C++ and Fortran work the same way; only the command and the file extension change.

```bash
g++ -O2 -o app app.cpp          # compile a C++ file called app.cpp
gfortran -O2 -o sim sim.f90     # compile a Fortran file called sim.f90
```

## Run it as a Slurm job

If the program runs for a long time, submit it as a job. Type `nano gcc-job.sh` and paste this.

```bash
#!/bin/bash
#SBATCH --job-name=gcc-hello   # job name
#SBATCH --partition=short      # the short queue (up to 2 hours)
#SBATCH --cpus-per-task=1      # ask for 1 CPU core
#SBATCH --mem=1G               # ask for 1 GB of RAM
#SBATCH --time=00:02:00        # ask for 2 minutes
#SBATCH --output=gcc_%j.out    # output file (%j is the Job ID)

gcc -O2 -o hello hello.c   # compile on the machine that runs the job
./hello                    # run the program
```

```bash
sbatch gcc-job.sh   # submit the job to the queue
```

:::tryit Lab: compile and run a C program

1. Create `hello.c` with nano as shown above (in the `~/hpc-lab` folder), then compile and run it.

   ```bash lab
   mkdir -p ~/hpc-lab && cd ~/hpc-lab   # create the work folder and go into it
   gcc -O2 -Wall -o hello hello.c       # compile hello.c into a program called hello
   ./hello                              # run the program
   ```

2. Now stop before the final step, to see that `-c` makes an object file (`.o`), not a program.

   ```bash lab
   gcc -c hello.c   # compile only, do not link; this gives hello.o
   ls hello.o       # check that hello.o exists
   ```

What you should see: step 1 prints `Hello from C, sum = 5050` (1+2+...+100) and step 2 shows the name `hello.o`.

:::

:::tip Pitfalls
- Run a compiled program with `./hello`, not just `hello`, because the system does not search the current folder.
- Do not run heavy computations on the login node. Use `sbatch` or `srun` (see [Your first job](/start/first-job)).
:::

See all software on [Software we provide](/software/installed).
